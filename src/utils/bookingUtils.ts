import type {
  AppRoute,
  BookingLineItem,
  BookingRecord,
  BookingSelection,
  TicketTier,
} from '../types/event';

export interface PriceBreakdown {
  items: BookingLineItem[];
  totalTickets: number;
  totalAttendees: number;
  subtotalInr: number;
  platformFeeInr: number;
  totalInr: number;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
}

export interface AttendeeValidationErrors {
  name?: string;
  email?: string;
  phone?: string;
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function getRemainingSeats(tier: TicketTier): number {
  return Math.max(0, tier.maxCapacity - tier.soldCount);
}

export function getLowestTierPrice(tiers: TicketTier[]): number {
  if (tiers.length === 0) return 0;
  return Math.min(...tiers.map((tier) => tier.priceInr));
}

export function calculatePriceBreakdown(
  selections: BookingSelection[],
  tiers: TicketTier[],
  platformFeeRate = 0.02
): PriceBreakdown {
  const items: BookingLineItem[] = [];
  let totalTickets = 0;
  let totalAttendees = 0;
  let subtotalInr = 0;

  for (const selection of selections) {
    if (selection.quantity <= 0) continue;
    const tier = tiers.find((t) => t.id === selection.tierId);
    if (!tier) continue;
    const lineTotalInr = tier.priceInr * selection.quantity;
    items.push({
      tierId: tier.id,
      tierName: tier.name,
      unitPriceInr: tier.priceInr,
      quantity: selection.quantity,
      personsPerPass: tier.personsPerPass,
      lineTotalInr,
    });
    totalTickets += selection.quantity;
    totalAttendees += tier.personsPerPass * selection.quantity;
    subtotalInr += lineTotalInr;
  }

  const platformFeeInr = Math.round(subtotalInr * platformFeeRate);
  return {
    items,
    totalTickets,
    totalAttendees,
    subtotalInr,
    platformFeeInr,
    totalInr: subtotalInr + platformFeeInr,
  };
}

export function validateAttendeeInput(input: {
  name: string;
  email: string;
  phone: string;
}): AttendeeValidationErrors {
  const errors: AttendeeValidationErrors = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const normalizedPhone = normalizeIndianPhone(input.phone);

  if (trimmedName.length < 2) {
    errors.name = 'Please enter the primary attendee full name (at least 2 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address to receive your QR pass.';
  }
  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
  }
  return errors;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function computeCountdown(targetIso: string, nowMs: number = Date.now()): CountdownParts {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - nowMs;

  if (!Number.isFinite(targetMs) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isLive: false };
}

export function generateTicketId(year: number, randomSeed?: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  if (randomSeed && randomSeed.length >= 4) {
    suffix = randomSeed.slice(0, 4).toUpperCase();
  } else {
    for (let i = 0; i < 4; i++) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return `SKYFEST-${year}-${suffix}`;
}

export function generateVerificationToken(ticketId: string): string {
  const shortCode = ticketId.split('-').pop() ?? 'XXXX';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SF27-TOK-${shortCode}-${rand}`;
}

export function encodeQrPayload(booking: Pick<BookingRecord, 'ticketId' | 'verificationToken'>): string {
  return JSON.stringify({
    v: 1,
    t: booking.ticketId,
    k: booking.verificationToken,
  });
}

export function parseQrPayload(raw: string): { ticketId?: string; verificationToken?: string; query: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { query: '' };
  }
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as { t?: string; k?: string; ticketId?: string; token?: string };
      const ticketId = (parsed.t ?? parsed.ticketId)?.trim();
      const verificationToken = (parsed.k ?? parsed.token)?.trim();
      return {
        ticketId: ticketId ? ticketId.toUpperCase() : undefined,
        verificationToken,
        query: (ticketId ?? verificationToken ?? trimmed).toUpperCase(),
      };
    } catch {
      return { query: trimmed.toUpperCase() };
    }
  }
  if (trimmed.toUpperCase().startsWith('SF27-TOK-')) {
    return { verificationToken: trimmed.toUpperCase(), query: trimmed.toUpperCase() };
  }
  return { ticketId: trimmed.toUpperCase(), query: trimmed.toUpperCase() };
}

export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildBookingsCsv(bookings: BookingRecord[]): string {
  const headers = [
    'Ticket ID',
    'Attendee Name',
    'Email',
    'Phone',
    'Passes',
    'Total Tickets',
    'Total Guests',
    'Amount Paid (INR)',
    'Payment ID',
    'Payment Method',
    'Checked In',
    'Checked In At',
    'Booked At',
  ];

  const rows = bookings.map((b) => [
    b.ticketId,
    b.attendeeName,
    b.email,
    b.phone,
    b.items.map((item) => `${item.tierName} x${item.quantity}`).join('; '),
    b.totalTickets,
    b.totalAttendees,
    b.amountPaidInr,
    b.paymentId,
    b.paymentMethod,
    b.checkedIn ? 'Yes' : 'No',
    b.checkedInAt ?? '',
    b.createdAt,
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}

export function formatShortTimestamp(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanDigits = phoneDigits.replace(/\D/g, '');
  const fullNumber = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}

export function parseAppRoute(hash: string, pathname: string): AppRoute {
  const cleanHash = hash.replace(/^#/, '').replace(/\/+$/, '');
  const candidate = cleanHash || pathname.replace(/\/+$/, '') || '/';

  if (candidate === '/admin') return { view: 'admin' };
  if (candidate === '/privacy-policy') return { view: 'policy', slug: 'privacy-policy' };
  if (candidate === '/terms') return { view: 'policy', slug: 'terms' };
  if (candidate === '/refund-policy') return { view: 'policy', slug: 'refund-policy' };
  if (candidate === '/contact-info') return { view: 'policy', slug: 'contact-info' };
  return { view: 'home' };
}

export function routeToHash(route: AppRoute): string {
  if (route.view === 'admin') return '#/admin';
  if (route.view === 'policy') return `#/${route.slug}`;
  return '#/';
}
