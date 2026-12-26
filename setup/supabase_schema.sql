-- SkyFest Kite Carnival 2027 — Supabase PostgreSQL Schema
-- Run this script in your Supabase SQL Editor to set up live production persistence.

create extension if not exists "pgcrypto";

-- 1. Ticket Tiers
create table if not exists public.ticket_tiers (
  id text primary key,
  name text not null,
  subtitle text not null,
  price_inr integer not null check (price_inr > 0),
  persons_per_pass integer not null default 1 check (persons_per_pass > 0),
  max_capacity integer not null check (max_capacity >= 0),
  sold_count integer not null default 0 check (sold_count >= 0 and sold_count <= max_capacity),
  updated_at timestamptz not null default now()
);

-- Seed initial tiers (matches src/config/eventConfig.ts)
insert into public.ticket_tiers (id, name, subtitle, price_inr, persons_per_pass, max_capacity, sold_count)
values
  ('early-bird', 'Early Bird Pass', 'Solo General Arena Entry', 499, 1, 300, 0),
  ('couple-pass', 'Couple Pass', 'Entry for 2 Adults', 899, 2, 200, 0),
  ('group-five', 'Group of 5', 'Friends & Family Squad Pack', 1999, 5, 100, 0),
  ('vip-rooftop', 'VIP Rooftop Pass', 'Elevated Deck & Hospitality', 2499, 1, 60, 0)
on conflict (id) do nothing;

-- 2. Bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  ticket_id text unique not null,
  verification_token text unique not null,
  attendee_name text not null,
  email text not null,
  phone text not null,
  items jsonb not null,
  total_tickets integer not null check (total_tickets > 0),
  total_attendees integer not null check (total_attendees > 0),
  subtotal_inr integer not null check (subtotal_inr >= 0),
  platform_fee_inr integer not null default 0,
  amount_paid_inr integer not null check (amount_paid_inr >= 0),
  payment_id text not null,
  payment_method text not null default 'Razorpay',
  payment_status text not null default 'paid' check (payment_status in ('paid', 'failed', 'refunded')),
  checked_in boolean not null default false,
  checked_in_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_bookings_ticket_id on public.bookings (ticket_id);
create index if not exists idx_bookings_email on public.bookings (lower(email));
create index if not exists idx_bookings_phone on public.bookings (phone);

-- 3. Contact Queries
create table if not exists public.queries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  category text not null check (
    category in ('Ticket Issue', 'Bulk/Group Booking', 'Food Stall / Sponsorship', 'General')
  ),
  message text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Atomic seat decrement + booking creation RPC
create or replace function public.create_booking_atomic(
  p_ticket_id text,
  p_verification_token text,
  p_attendee_name text,
  p_email text,
  p_phone text,
  p_items jsonb,
  p_total_tickets integer,
  p_total_attendees integer,
  p_subtotal_inr integer,
  p_platform_fee_inr integer,
  p_amount_paid_inr integer,
  p_payment_id text,
  p_payment_method text default 'Razorpay'
)
returns public.bookings
language plpgsql
security definer
as $$
declare
  v_item jsonb;
  v_tier_id text;
  v_qty integer;
  v_updated integer;
  v_booking public.bookings;
begin
  -- Lock & decrement inventory atomically for every requested tier
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_tier_id := v_item->>'tierId';
    v_qty := (v_item->>'quantity')::integer;

    update public.ticket_tiers
    set sold_count = sold_count + v_qty,
        updated_at = now()
    where id = v_tier_id
      and sold_count + v_qty <= max_capacity;

    get diagnostics v_updated = row_count;
    if v_updated = 0 then
      raise exception 'Insufficient remaining inventory for tier %', v_tier_id;
    end if;
  end loop;

  insert into public.bookings (
    ticket_id,
    verification_token,
    attendee_name,
    email,
    phone,
    items,
    total_tickets,
    total_attendees,
    subtotal_inr,
    platform_fee_inr,
    amount_paid_inr,
    payment_id,
    payment_method,
    payment_status
  )
  values (
    p_ticket_id,
    p_verification_token,
    p_attendee_name,
    lower(p_email),
    p_phone,
    p_items,
    p_total_tickets,
    p_total_attendees,
    p_subtotal_inr,
    p_platform_fee_inr,
    p_amount_paid_inr,
    p_payment_id,
    p_payment_method,
    'paid'
  )
  returning * into v_booking;

  return v_booking;
end;
$$;

-- 5. Row Level Security (RLS)
alter table public.ticket_tiers enable row level security;
alter table public.bookings enable row level security;
alter table public.queries enable row level security;

-- Public read access to live tier availability
create policy "Public read ticket_tiers"
  on public.ticket_tiers for select
  using (true);

-- Anyone can submit a contact query
create policy "Public insert queries"
  on public.queries for insert
  with check (true);

-- Admin (authenticated) full access to bookings & queries
create policy "Admin read bookings"
  on public.bookings for select
  to authenticated
  using (true);

create policy "Admin update bookings"
  on public.bookings for update
  to authenticated
  using (true);

create policy "Admin read queries"
  on public.queries for select
  to authenticated
  using (true);

create policy "Admin update queries"
  on public.queries for update
  to authenticated
  using (true);

-- Ticket lookup RPC for buyers (requires matching ticket_id + email/phone)
create or replace function public.lookup_booking(p_ticket_id text, p_contact text)
returns setof public.bookings
language sql
security definer
as $$
  select *
  from public.bookings
  where upper(ticket_id) = upper(trim(p_ticket_id))
    and (
      lower(email) = lower(trim(p_contact))
      or regexp_replace(phone, '\D', '', 'g') = regexp_replace(trim(p_contact), '\D', '', 'g')
    )
  limit 1;
$$;
