import { useEffect, useState } from 'react';
import { CheckCircle2, Download, MailCheck, Printer } from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';
import type { BookingRecord } from '../types/event';
import { formatInr } from '../utils/bookingUtils';
import { downloadDigitalPassPng, generateQrDataUrl } from '../utils/ticketCanvas';

interface DigitalPassCardProps {
  booking: BookingRecord;
  showConfirmationBanner?: boolean;
}

export function DigitalPassCard({ booking, showConfirmationBanner = true }: DigitalPassCardProps) {
  const [qrUrl, setQrUrl] = useState<string>('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    generateQrDataUrl(booking)
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [booking]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadDigitalPassPng(booking);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      {showConfirmationBanner && (
        <div className="rounded-xl bg-[#0F766E]/10 border border-[#0F766E]/25 px-4 py-3 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-[#101A3B]">Booking Confirmed</p>
            <p className="text-[#101A3B]/75">
              Save or print your Digital Entry Pass below. Show the QR code with a valid government ID at the gate.
            </p>
          </div>
        </div>
      )}

      {/* Printable Digital Entry Pass */}
      <div
        id="printable-pass"
        className="rounded-2xl overflow-hidden bg-[#FBF8F1] border-2 border-[#101A3B] shadow-md"
      >
        {/* Pass Header */}
        <div className="bg-[#101A3B] text-white p-5 relative overflow-hidden">
          <div className="flex items-start justify-between gap-4 relative z-10">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#FDE68A] uppercase">
                Official Digital Entry Pass
              </p>
              <h3 className="text-xl sm:text-2xl font-bold mt-1 leading-tight">
                {EVENT_CONFIG.eventName}
              </h3>
              <p className="text-xs text-white/75 mt-1">
                {EVENT_CONFIG.dateDisplay} · {EVENT_CONFIG.gatesOpenTime} Onwards
              </p>
              <p className="text-xs text-white/70">
                {EVENT_CONFIG.venueName}, {EVENT_CONFIG.venueCity}
              </p>
            </div>
            <svg
              aria-hidden="true"
              viewBox="0 0 64 64"
              className="w-12 h-12 shrink-0 text-[#F59E0B]/80"
              fill="none"
            >
              <path d="M32 6L56 32L32 58L8 32L32 6Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2" />
              <path d="M32 6V58M8 32H56" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <div className="h-1.5 bg-[#EA580C]" />

        {/* Pass Body */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#101A3B]/12">
            <div>
              <p className="text-[11px] font-semibold text-[#101A3B]/55 uppercase tracking-wide">
                Ticket ID
              </p>
              <p
                className="font-mono tabular-nums text-base sm:text-lg font-bold text-[#101A3B] mt-0.5"
                data-testid="confirmed-ticket-id"
              >
                {booking.ticketId}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold text-[#101A3B]/55 uppercase tracking-wide">
                Amount Paid
              </p>
              <p className="font-mono tabular-nums text-base sm:text-lg font-bold text-[#101A3B] mt-0.5">
                {formatInr(booking.amountPaidInr)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-[11px] font-semibold text-[#101A3B]/55 uppercase tracking-wide">
                Attendee Name
              </p>
              <p className="font-semibold text-[#101A3B] mt-0.5">{booking.attendeeName}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#101A3B]/55 uppercase tracking-wide">
                Quantity &amp; Guests
              </p>
              <p className="font-semibold text-[#101A3B] mt-0.5">
                {booking.totalTickets} Pass(es) · {booking.totalAttendees} Guest(s)
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-[11px] font-semibold text-[#101A3B]/55 uppercase tracking-wide">
                Pass Type
              </p>
              <p className="font-medium text-[#101A3B] mt-0.5">
                {booking.items.map((item) => `${item.tierName} × ${item.quantity}`).join(', ')}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#101A3B]/55 uppercase tracking-wide">
                Payment ID
              </p>
              <p className="font-mono text-xs text-[#101A3B]/80 mt-0.5 break-all">
                {booking.paymentId}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#101A3B]/55 uppercase tracking-wide">
                Entry Status
              </p>
              <p
                className={`font-semibold text-xs mt-0.5 ${
                  booking.checkedIn ? 'text-[#0F766E]' : 'text-[#101A3B]'
                }`}
              >
                {booking.checkedIn ? 'Checked In' : 'Valid · Unused'}
              </p>
            </div>
          </div>

          {/* Perforated Divider & QR Code */}
          <div className="pt-3.5 border-t border-dashed border-[#101A3B]/25 flex flex-col items-center text-center">
            <div className="p-2.5 bg-white rounded-xl border border-[#101A3B]/15">
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt={`QR Code for ticket ${booking.ticketId}`}
                  className="w-32 h-32 sm:w-36 sm:h-36 block"
                />
              ) : (
                <div className="w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center text-xs text-[#101A3B]/50">
                  Generating QR...
                </div>
              )}
            </div>
            <p className="font-mono text-xs font-medium text-[#101A3B]/70 mt-2">
              {booking.verificationToken}
            </p>
            <p className="text-xs text-[#101A3B]/60 mt-1 flex items-center gap-1.5">
              <MailCheck className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>Confirmation queued to {booking.email}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Download & Print Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#101A3B] hover:bg-[#182654] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Preparing PNG...' : 'Download Ticket (PNG)'}</span>
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F2ECDE] border border-[#101A3B]/20 text-[#101A3B] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print Pass</span>
        </button>
      </div>
    </div>
  );
}
