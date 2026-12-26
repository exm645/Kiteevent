// Supabase Edge Function: razorpay-checkout
// Handles:
//  1. POST /create-order  — Server-side price lookup & Razorpay order creation
//  2. POST /verify        — HMAC-SHA256 payment signature verification + atomic DB insert
//  3. POST /webhook       — Razorpay webhook verification (payment.captured)
//
// Deploy via:
//   supabase functions deploy razorpay-checkout --no-verify-jwt
//
// Required Edge Function Secrets:
//   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { serve } from 'https://deno.land/std@0.208.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-razorpay-signature',
};

const PLATFORM_FEE_RATE = 0.02;

async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const path = url.pathname;

  const RAZORPAY_KEY_ID = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
  const RAZORPAY_KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';
  const RAZORPAY_WEBHOOK_SECRET = Deno.env.get('RAZORPAY_WEBHOOK_SECRET') ?? '';
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    // 1. Create Razorpay Order using authoritative DB prices
    if (path.endsWith('/create-order') && req.method === 'POST') {
      const { selections } = (await req.json()) as {
        selections: Array<{ tierId: string; quantity: number }>;
      };

      const { data: tiers, error: tierError } = await supabase
        .from('ticket_tiers')
        .select('id, name, price_inr, max_capacity, sold_count');
      if (tierError || !tiers) {
        return new Response(JSON.stringify({ error: 'Unable to load ticket tiers' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      let subtotal = 0;
      for (const sel of selections ?? []) {
        const tier = tiers.find((t) => t.id === sel.tierId);
        if (!tier || sel.quantity <= 0) continue;
        if (tier.max_capacity - tier.sold_count < sel.quantity) {
          return new Response(JSON.stringify({ error: `Sold out: ${tier.name}` }), {
            status: 409,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
        subtotal += tier.price_inr * sel.quantity;
      }

      if (subtotal <= 0) {
        return new Response(JSON.stringify({ error: 'Invalid ticket selection' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const fee = Math.round(subtotal * PLATFORM_FEE_RATE);
      const totalPaise = (subtotal + fee) * 100;

      const authHeader = `Basic ${btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`)}`;
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: totalPaise,
          currency: 'INR',
          receipt: `skyfest_${Date.now()}`,
        }),
      });

      const order = await rzpRes.json();
      if (!rzpRes.ok) {
        return new Response(JSON.stringify({ error: order }), {
          status: 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(
        JSON.stringify({ orderId: order.id, amountInr: subtotal + fee, currency: 'INR' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Verify Razorpay Checkout signature & record booking atomically
    if (path.endsWith('/verify') && req.method === 'POST') {
      const body = await req.json();
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingPayload } = body;

      const expected = await hmacSha256Hex(
        RAZORPAY_KEY_SECRET,
        `${razorpay_order_id}|${razorpay_payment_id}`
      );
      if (!constantTimeEqual(expected, razorpay_signature ?? '')) {
        return new Response(JSON.stringify({ error: 'Invalid payment signature' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: booking, error } = await supabase.rpc('create_booking_atomic', {
        ...bookingPayload,
        p_payment_id: razorpay_payment_id,
      });

      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 409,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ verified: true, booking }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 3. Razorpay Webhook Handler
    if (path.endsWith('/webhook') && req.method === 'POST') {
      const rawBody = await req.text();
      const receivedSig = req.headers.get('x-razorpay-signature') ?? '';
      const computedSig = await hmacSha256Hex(RAZORPAY_WEBHOOK_SECRET, rawBody);

      if (!constantTimeEqual(computedSig, receivedSig)) {
        return new Response('Invalid signature', { status: 400 });
      }

      const event = JSON.parse(rawBody);
      if (event.event === 'payment.captured') {
        const paymentId = event.payload?.payment?.entity?.id;
        console.log('Verified payment captured webhook:', paymentId);
      }
      return new Response(JSON.stringify({ ok: true }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Route not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
