import { useEffect, useState, type FormEvent } from 'react';
import { Search, X } from 'lucide-react';
import { lookupBooking } from '../services/dataService';
import type { BookingRecord } from '../types/event';
import { DigitalPassCard } from './DigitalPassCard';

interface FindTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FindTicketModal({ isOpen, onClose }: FindTicketModalProps) {
  const [ticketId, setTicketId] = useState('');
  const [contact, setContact] = useState('');
  const [searching, setSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [foundBooking, setFoundBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFoundBooking(null);

    if (!ticketId.trim() || !contact.trim()) {
      setErrorMsg('Please enter both your Ticket ID and registered email or mobile number.');
      return;
    }

    setSearching(true);
    try {
      const match = await lookupBooking(ticketId, contact);
      if (!match) {
        setErrorMsg('No matching pass found. Verify the Ticket ID and email/phone used during booking.');
      } else {
        setFoundBooking(match);
      }
    } finally {
      setSearching(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Find my ticket"
      className="fixed inset-0 z-50 bg-[#0B1228]/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-[#FBF8F1] rounded-t-3xl sm:rounded-2xl border border-[#101A3B]/15 shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#101A3B] text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-lg font-bold">Find My Ticket</h2>
            <p className="text-xs text-white/70">Re-download your QR entry pass anytime</p>
          </div>
          <button
            type="button"
            aria-label="Close ticket lookup"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          <form onSubmit={handleSearch} className="space-y-3.5" noValidate>
            <div>
              <label
                htmlFor="lookup-ticket-id"
                className="block text-sm font-medium text-[#101A3B] mb-1.5"
              >
                Ticket ID
              </label>
              <input
                id="lookup-ticket-id"
                type="text"
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
                placeholder="e.g., SKYFEST-2027-A4K9"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#101A3B]/20 text-sm font-mono uppercase text-[#101A3B] focus:outline-none focus:border-[#EA580C]"
              />
            </div>

            <div>
              <label
                htmlFor="lookup-contact"
                className="block text-sm font-medium text-[#101A3B] mb-1.5"
              >
                Registered Email or 10-Digit Mobile
              </label>
              <input
                id="lookup-contact"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="e.g., ananya.patel@example.in or 9825044112"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#101A3B]/20 text-sm text-[#101A3B] focus:outline-none focus:border-[#EA580C]"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-sm font-medium text-[#B91C1C]">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={searching}
              className="w-full min-h-[46px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Search className="w-4 h-4" />
              <span>{searching ? 'Searching...' : 'Retrieve My Pass'}</span>
            </button>

            <p className="text-xs text-[#101A3B]/55 text-center">
              Demo ticket to try: <span className="font-mono">SKYFEST-2027-A4K9</span> · <span className="font-mono">9825044112</span>
            </p>
          </form>

          {foundBooking && (
            <div className="pt-4 border-t border-[#101A3B]/12">
              <DigitalPassCard booking={foundBooking} showConfirmationBanner={false} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
