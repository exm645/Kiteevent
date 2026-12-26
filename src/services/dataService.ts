import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { EVENT_CONFIG, SEED_BOOKINGS, SEED_QUERIES } from '../config/eventConfig';
import type {
  BookingRecord,
  BookingSelection,
  CheckInResult,
  ContactQuery,
  PassTierId,
  QueryCategory,
  TicketTier,
} from '../types/event';
import {
  calculatePriceBreakdown,
  generateTicketId,
  generateVerificationToken,
  normalizeIndianPhone,
  parseQrPayload,
} from '../utils/bookingUtils';

const STORAGE_KEYS = {
  tiers: 'skyfest_2027_tiers_v1',
  bookings: 'skyfest_2027_bookings_v1',
  queries: 'skyfest_2027_queries_v1',
  adminSession: 'skyfest_2027_admin_auth_v1',
};

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined;

export const isLiveBackendConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const isLiveRazorpayConfigured = Boolean(RAZORPAY_KEY_ID);

let supabaseClient: SupabaseClient | null = null;
function getSupabase(): SupabaseClient | null {
  if (!isLiveBackendConfigured) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);
  }
  return supabaseClient;
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted frames
  }
}

function ensureDemoSeeded(): void {
  if (typeof window === 'undefined') return;
  try {
    if (!window.localStorage.getItem(STORAGE_KEYS.tiers)) {
      writeLocal(STORAGE_KEYS.tiers, EVENT_CONFIG.ticketTiers);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.bookings)) {
      writeLocal(STORAGE_KEYS.bookings, SEED_BOOKINGS);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.queries)) {
      writeLocal(STORAGE_KEYS.queries, SEED_QUERIES);
    }
  } catch {
    // Ignore storage access errors in strict privacy or sandboxed frames
  }
}

export interface CreateBookingPayload {
  attendeeName: string;
  email: string;
  phone: string;
  selections: BookingSelection[];
  paymentId: string;
  paymentMethod: string;
}

export async function fetchTicketTiers(): Promise<TicketTier[]> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb.from('ticket_tiers').select('*').order('price_inr', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        return EVENT_CONFIG.ticketTiers.map((configTier) => {
          const row = data.find((r: Record<string, unknown>) => r.id === configTier.id);
          if (!row) return configTier;
          return {
            ...configTier,
            priceInr: Number(row.price_inr ?? configTier.priceInr),
            maxCapacity: Number(row.max_capacity ?? configTier.maxCapacity),
            soldCount: Number(row.sold_count ?? configTier.soldCount),
          };
        });
      }
    } catch {
      // Fallback cleanly to demo state if Supabase unreachable
    }
  }

  ensureDemoSeeded();
  const stored = readLocal<TicketTier[]>(STORAGE_KEYS.tiers, EVENT_CONFIG.ticketTiers);
  return EVENT_CONFIG.ticketTiers.map((cfg) => {
    const match = stored.find((t) => t.id === cfg.id);
    return match ? { ...cfg, soldCount: match.soldCount } : cfg;
  });
}

export async function fetchBookings(): Promise<BookingRecord[]> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        return data.map((row: Record<string, unknown>) => ({
          id: String(row.id),
          ticketId: String(row.ticket_id),
          verificationToken: String(row.verification_token),
          attendeeName: String(row.attendee_name),
          email: String(row.email),
          phone: String(row.phone),
          items: Array.isArray(row.items) ? (row.items as BookingRecord['items']) : [],
          totalTickets: Number(row.total_tickets ?? 0),
          totalAttendees: Number(row.total_attendees ?? 0),
          subtotalInr: Number(row.subtotal_inr ?? 0),
          platformFeeInr: Number(row.platform_fee_inr ?? 0),
          amountPaidInr: Number(row.amount_paid_inr ?? 0),
          paymentId: String(row.payment_id),
          paymentMethod: String(row.payment_method ?? 'Razorpay'),
          paymentStatus: (row.payment_status as BookingRecord['paymentStatus']) ?? 'paid',
          emailStatus: 'sent',
          checkedIn: Boolean(row.checked_in),
          checkedInAt: row.checked_in_at ? String(row.checked_in_at) : null,
          createdAt: String(row.created_at),
        }));
      }
    } catch {
      // Fall back to local demo data
    }
  }
  ensureDemoSeeded();
  return readLocal<BookingRecord[]>(STORAGE_KEYS.bookings, SEED_BOOKINGS);
}

export async function createConfirmedBooking(payload: CreateBookingPayload): Promise<BookingRecord> {
  const tiers = await fetchTicketTiers();
  const breakdown = calculatePriceBreakdown(
    payload.selections,
    tiers,
    EVENT_CONFIG.platformFeeRate
  );

  if (breakdown.totalTickets <= 0) {
    throw new Error('Select at least one ticket tier before completing payment.');
  }

  for (const item of breakdown.items) {
    const tier = tiers.find((t) => t.id === item.tierId);
    if (!tier || tier.maxCapacity - tier.soldCount < item.quantity) {
      throw new Error(`Not enough remaining seats for ${item.tierName}.`);
    }
  }

  const ticketId = generateTicketId(EVENT_CONFIG.editionYear);
  const verificationToken = generateVerificationToken(ticketId);
  const cleanPhone = normalizeIndianPhone(payload.phone);
  const nowIso = new Date().toISOString();

  const newBooking: BookingRecord = {
    id: `bk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    ticketId,
    verificationToken,
    attendeeName: payload.attendeeName.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: cleanPhone,
    items: breakdown.items,
    totalTickets: breakdown.totalTickets,
    totalAttendees: breakdown.totalAttendees,
    subtotalInr: breakdown.subtotalInr,
    platformFeeInr: breakdown.platformFeeInr,
    amountPaidInr: breakdown.totalInr,
    paymentId: payload.paymentId,
    paymentMethod: payload.paymentMethod,
    paymentStatus: 'paid',
    emailStatus: 'sent',
    checkedIn: false,
    checkedInAt: null,
    createdAt: nowIso,
  };

  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.rpc('create_booking_atomic', {
      p_ticket_id: newBooking.ticketId,
      p_verification_token: newBooking.verificationToken,
      p_attendee_name: newBooking.attendeeName,
      p_email: newBooking.email,
      p_phone: newBooking.phone,
      p_items: newBooking.items,
      p_total_tickets: newBooking.totalTickets,
      p_total_attendees: newBooking.totalAttendees,
      p_subtotal_inr: newBooking.subtotalInr,
      p_platform_fee_inr: newBooking.platformFeeInr,
      p_amount_paid_inr: newBooking.amountPaidInr,
      p_payment_id: newBooking.paymentId,
      p_payment_method: newBooking.paymentMethod,
    });
    if (!error) {
      return newBooking;
    }
  }

  // Demo / Preview localStorage atomic update
  ensureDemoSeeded();
  const updatedTiers = tiers.map((tier) => {
    const match = breakdown.items.find((item) => item.tierId === tier.id);
    if (!match) return tier;
    return {
      ...tier,
      soldCount: Math.min(tier.maxCapacity, tier.soldCount + match.quantity),
    };
  });
  const existingBookings = readLocal<BookingRecord[]>(STORAGE_KEYS.bookings, SEED_BOOKINGS);
  writeLocal(STORAGE_KEYS.tiers, updatedTiers);
  writeLocal(STORAGE_KEYS.bookings, [newBooking, ...existingBookings]);

  return newBooking;
}

export async function lookupBooking(ticketIdOrQuery: string, contactEmailOrPhone: string): Promise<BookingRecord | null> {
  const bookings = await fetchBookings();
  const cleanedTicket = ticketIdOrQuery.trim().toUpperCase();
  const cleanedContact = contactEmailOrPhone.trim().toLowerCase();
  const phoneDigits = normalizeIndianPhone(contactEmailOrPhone);

  return (
    bookings.find((b) => {
      const idMatches = b.ticketId.toUpperCase() === cleanedTicket;
      const contactMatches =
        (cleanedContact.includes('@') && b.email.toLowerCase() === cleanedContact) ||
        (phoneDigits.length === 10 && normalizeIndianPhone(b.phone) === phoneDigits);
      return idMatches && contactMatches;
    }) ?? null
  );
}

export async function verifyAndCheckInTicket(rawScan: string): Promise<CheckInResult> {
  const parsed = parseQrPayload(rawScan);
  if (!parsed.query) {
    return {
      status: 'invalid',
      message: 'No ticket code detected. Please scan again or enter a Ticket ID.',
    };
  }

  const bookings = await fetchBookings();
  const match = bookings.find(
    (b) =>
      (parsed.ticketId && b.ticketId.toUpperCase() === parsed.ticketId) ||
      (parsed.verificationToken && b.verificationToken.toUpperCase() === parsed.verificationToken.toUpperCase()) ||
      b.ticketId.toUpperCase() === parsed.query ||
      b.verificationToken.toUpperCase() === parsed.query
  );

  if (!match) {
    return {
      status: 'invalid',
      message: `Ticket "${parsed.query}" was not found in the SkyFest 2027 registry.`,
    };
  }

  if (match.checkedIn) {
    return {
      status: 'already_used',
      message: 'This pass has already been scanned and checked in.',
      booking: match,
      checkedInAt: match.checkedInAt ?? undefined,
    };
  }

  const nowIso = new Date().toISOString();
  const updated = await setBookingCheckInStatus(match.id, true, nowIso);
  return {
    status: 'valid',
    message: 'Entry approved. Wristbands & kite kit cleared for issue.',
    booking: updated ?? { ...match, checkedIn: true, checkedInAt: nowIso },
    checkedInAt: nowIso,
  };
}

export async function setBookingCheckInStatus(
  bookingId: string,
  checkedIn: boolean,
  timestampIso?: string
): Promise<BookingRecord | null> {
  const checkedInAt = checkedIn ? timestampIso ?? new Date().toISOString() : null;
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from('bookings')
      .update({ checked_in: checkedIn, checked_in_at: checkedInAt })
      .eq('id', bookingId)
      .select()
      .single();
    if (!error && data) {
      return {
        ...(data as unknown as BookingRecord),
        checkedIn,
        checkedInAt,
      };
    }
  }

  ensureDemoSeeded();
  const bookings = readLocal<BookingRecord[]>(STORAGE_KEYS.bookings, SEED_BOOKINGS);
  let updatedRecord: BookingRecord | null = null;
  const next = bookings.map((b) => {
    if (b.id !== bookingId) return b;
    updatedRecord = { ...b, checkedIn, checkedInAt };
    return updatedRecord;
  });
  writeLocal(STORAGE_KEYS.bookings, next);
  return updatedRecord;
}

export async function fetchQueries(): Promise<ContactQuery[]> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('queries')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        return data.map((row: Record<string, unknown>) => ({
          id: String(row.id),
          name: String(row.name),
          phone: String(row.phone),
          email: String(row.email),
          category: row.category as QueryCategory,
          message: String(row.message),
          resolved: Boolean(row.resolved),
          createdAt: String(row.created_at),
        }));
      }
    } catch {
      // Fall back to demo queries
    }
  }
  ensureDemoSeeded();
  return readLocal<ContactQuery[]>(STORAGE_KEYS.queries, SEED_QUERIES);
}

export async function submitContactQuery(input: {
  name: string;
  phone: string;
  email: string;
  category: QueryCategory;
  message: string;
}): Promise<ContactQuery> {
  const newQuery: ContactQuery = {
    id: `qr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: input.name.trim(),
    phone: normalizeIndianPhone(input.phone),
    email: input.email.trim().toLowerCase(),
    category: input.category,
    message: input.message.trim(),
    resolved: false,
    createdAt: new Date().toISOString(),
  };

  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from('queries').insert({
      name: newQuery.name,
      phone: newQuery.phone,
      email: newQuery.email,
      category: newQuery.category,
      message: newQuery.message,
      resolved: false,
    });
    if (!error) return newQuery;
  }

  ensureDemoSeeded();
  const existing = readLocal<ContactQuery[]>(STORAGE_KEYS.queries, SEED_QUERIES);
  writeLocal(STORAGE_KEYS.queries, [newQuery, ...existing]);
  return newQuery;
}

export async function toggleQueryResolved(queryId: string, resolved: boolean): Promise<ContactQuery[]> {
  const sb = getSupabase();
  if (sb) {
    await sb.from('queries').update({ resolved }).eq('id', queryId);
    return fetchQueries();
  }
  ensureDemoSeeded();
  const existing = readLocal<ContactQuery[]>(STORAGE_KEYS.queries, SEED_QUERIES);
  const next = existing.map((q) => (q.id === queryId ? { ...q, resolved } : q));
  writeLocal(STORAGE_KEYS.queries, next);
  return next;
}

export async function authenticateAdmin(credential: { pin?: string; email?: string; password?: string }): Promise<boolean> {
  const sb = getSupabase();
  if (sb && credential.email && credential.password) {
    const { data, error } = await sb.auth.signInWithPassword({
      email: credential.email,
      password: credential.password,
    });
    if (!error && data.session) {
      writeLocal(STORAGE_KEYS.adminSession, true);
      return true;
    }
    return false;
  }

  if (credential.pin && credential.pin.trim() === EVENT_CONFIG.demoAdminPin) {
    writeLocal(STORAGE_KEYS.adminSession, true);
    return true;
  }
  return false;
}

export function isAdminAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return readLocal<boolean>(STORAGE_KEYS.adminSession, false);
}

export async function signOutAdmin(): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    await sb.auth.signOut().catch(() => {});
  }
  writeLocal(STORAGE_KEYS.adminSession, false);
}

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if ((window as unknown as Record<string, unknown>).Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function openLiveRazorpayCheckout(options: {
  amountInr: number;
  attendeeName: string;
  email: string;
  phone: string;
  description: string;
  onSuccess: (paymentId: string, method: string) => void;
  onFailure: (message: string) => void;
}): Promise<void> {
  const loaded = await loadRazorpayScript();
  if (!loaded || !RAZORPAY_KEY_ID) {
    options.onFailure('Razorpay checkout script could not load. Check your connection.');
    return;
  }

  let orderId: string | undefined;
  if (SUPABASE_URL) {
    try {
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/razorpay-checkout/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(SUPABASE_ANON_KEY ? { Authorization: `Bearer ${SUPABASE_ANON_KEY}` } : {}),
        },
        body: JSON.stringify({
          amountInr: options.amountInr,
          description: options.description,
        }),
      });
      if (resp.ok) {
        const json = (await resp.json()) as { orderId?: string };
        orderId = json.orderId;
      }
    } catch {
      // Fallback to client-side checkout order if Edge Function isn't deployed yet
    }
  }

  const RazorpayConstructor = (window as unknown as Record<string, new (cfg: unknown) => { open: () => void }>).Razorpay;
  const rzp = new RazorpayConstructor({
    key: RAZORPAY_KEY_ID,
    amount: Math.round(options.amountInr * 100),
    currency: 'INR',
    name: EVENT_CONFIG.eventName,
    description: options.description,
    order_id: orderId,
    prefill: {
      name: options.attendeeName,
      email: options.email,
      contact: options.phone,
    },
    theme: {
      color: '#101A3B',
    },
    handler: (response: { razorpay_payment_id: string }) => {
      options.onSuccess(response.razorpay_payment_id, 'Razorpay Verified');
    },
    modal: {
      ondismiss: () => {
        options.onFailure('Payment window closed before completion.');
      },
    },
  });

  rzp.open();
}

export function getTierColorClasses(tone: TicketTier['accentTone']): string {
  switch (tone) {
    case 'indigo':
      return 'bg-[#101A3B] text-white border-[#101A3B]';
    case 'saffron':
      return 'bg-white text-[#101A3B] border-[#EA580C]/45 ring-1 ring-[#EA580C]/20';
    case 'teal':
      return 'bg-white text-[#101A3B] border-[#0F766E]/30';
    default:
      return 'bg-white text-[#101A3B] border-[#101A3B]/12';
  }
}

export function getInitialSelections(tierId?: PassTierId): BookingSelection[] {
  return EVENT_CONFIG.ticketTiers.map((tier) => ({
    tierId: tier.id,
    quantity: tierId ? (tier.id === tierId ? 1 : 0) : tier.id === 'couple-pass' ? 1 : 0,
  }));
}
