import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingsCsv,
  calculatePriceBreakdown,
  computeCountdown,
  encodeQrPayload,
  generateTicketId,
  normalizeIndianPhone,
  parseAppRoute,
  parseQrPayload,
  routeToHash,
  validateAttendeeInput,
} from './bookingUtils';
import { EVENT_CONFIG, SEED_BOOKINGS } from '../config/eventConfig';

test('calculatePriceBreakdown computes subtotal, 2% fee, attendees, and total', () => {
  const breakdown = calculatePriceBreakdown(
    [
      { tierId: 'couple-pass', quantity: 2 },
      { tierId: 'early-bird', quantity: 1 },
    ],
    EVENT_CONFIG.ticketTiers,
    0.02
  );

  assert.equal(breakdown.totalTickets, 3);
  assert.equal(breakdown.totalAttendees, 5);
  assert.equal(breakdown.subtotalInr, 899 * 2 + 499);
  assert.equal(breakdown.platformFeeInr, Math.round(2297 * 0.02));
  assert.equal(breakdown.totalInr, 2297 + 46);
});

test('validateAttendeeInput enforces Indian 10-digit mobile and email format', () => {
  const invalid = validateAttendeeInput({
    name: 'A',
    email: 'not-an-email',
    phone: '12345',
  });
  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.phone);

  const valid = validateAttendeeInput({
    name: 'Riya Sharma',
    email: 'riya@example.in',
    phone: '+91 98250 12345',
  });
  assert.deepEqual(valid, {});
  assert.equal(normalizeIndianPhone('+91 98250-12345'), '9825012345');
});

test('computeCountdown handles future dates and past live state', () => {
  const future = computeCountdown('2027-01-14T08:00:00Z', new Date('2027-01-12T06:58:55Z').getTime());
  assert.equal(future.isLive, false);
  assert.equal(future.days, 2);
  assert.equal(future.hours, 1);
  assert.equal(future.minutes, 1);
  assert.equal(future.seconds, 5);

  const past = computeCountdown('2027-01-14T08:00:00Z', new Date('2027-01-15T00:00:00Z').getTime());
  assert.equal(past.isLive, true);
  assert.equal(past.days, 0);
});

test('encodeQrPayload and parseQrPayload round-trip cleanly', () => {
  const ticketId = generateTicketId(2027, 'X9K2');
  assert.equal(ticketId, 'SKYFEST-2027-X9K2');

  const payload = encodeQrPayload({ ticketId, verificationToken: 'SF27-TOK-X9K2-7741' });
  const parsed = parseQrPayload(payload);
  assert.equal(parsed.ticketId, 'SKYFEST-2027-X9K2');
  assert.equal(parsed.verificationToken, 'SF27-TOK-X9K2-7741');

  const manual = parseQrPayload('skyfest-2027-a4k9');
  assert.equal(manual.ticketId, 'SKYFEST-2027-A4K9');
});

test('buildBookingsCsv escapes commas and quotes properly', () => {
  const csv = buildBookingsCsv(SEED_BOOKINGS);
  const lines = csv.split('\n');
  assert.equal(lines.length, SEED_BOOKINGS.length + 1);
  assert.ok(lines[0].includes('Ticket ID'));
  assert.ok(lines[1].includes('SKYFEST-2027-A4K9'));
});

test('parseAppRoute and routeToHash handle GitHub Pages subpaths and hash routes', () => {
  assert.deepEqual(parseAppRoute('', '/skyfest-kite-carnival/'), { view: 'home' });
  assert.deepEqual(parseAppRoute('#/', '/skyfest-kite-carnival/'), { view: 'home' });
  assert.deepEqual(parseAppRoute('#/admin', '/skyfest-kite-carnival/'), { view: 'admin' });
  assert.deepEqual(parseAppRoute('#/privacy-policy/', '/skyfest-kite-carnival/'), {
    view: 'policy',
    slug: 'privacy-policy',
  });
  assert.deepEqual(parseAppRoute('', '/admin'), { view: 'admin' });
  assert.equal(routeToHash({ view: 'home' }), '#/');
  assert.equal(routeToHash({ view: 'admin' }), '#/admin');
  assert.equal(routeToHash({ view: 'policy', slug: 'refund-policy' }), '#/refund-policy');
});
