import { MessageCircle } from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';
import type { PolicySlug } from '../types/event';
import { buildWhatsAppUrl, formatInr } from '../utils/bookingUtils';

interface FooterProps {
  lowestPrice: number;
  onBookClick: () => void;
  onOpenPolicy: (slug: PolicySlug) => void;
  onOpenAdmin: () => void;
  onFindTicketClick: () => void;
  onNavigateSection: (sectionId: string) => void;
  showMobileStickyBar?: boolean;
}

export function Footer({
  lowestPrice,
  onBookClick,
  onOpenPolicy,
  onOpenAdmin,
  onFindTicketClick,
  onNavigateSection,
  showMobileStickyBar = true,
}: FooterProps) {
  return (
    <>
      <footer className="bg-[#101A3B] text-white pt-14 pb-24 md:pb-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/12">
            {/* Brand Column */}
            <div className="space-y-3">
              <div className="font-display text-2xl font-extrabold tracking-tight text-white">
                {EVENT_CONFIG.shortName}
              </div>
              <p className="text-sm text-white/70 leading-relaxed max-w-xs">
                {EVENT_CONFIG.eventName} · {EVENT_CONFIG.dateDisplay} at {EVENT_CONFIG.venueName}, {EVENT_CONFIG.venueCity}.
              </p>
              <p className="text-xs text-[#FDE68A]">
                Owner: {EVENT_CONFIG.organizer.ownerName}
              </p>
            </div>

            {/* Event Links */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-3">Festival</h3>
              <ul className="space-y-2.5 text-sm text-white/72">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('highlights')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Highlights &amp; Safety
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('schedule')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Day Schedule
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('passes')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Passes &amp; Pricing
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onFindTicketClick}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Find My Ticket
                  </button>
                </li>
              </ul>
            </div>

            {/* Mandatory Razorpay KYC Policy Links */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-3">Policies</h3>
              <ul className="space-y-2.5 text-sm text-white/72">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenPolicy('privacy-policy')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenPolicy('terms')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenPolicy('refund-policy')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Refund &amp; Cancellation
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenPolicy('contact-info')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Contact &amp; Organizer Info
                  </button>
                </li>
              </ul>
            </div>

            {/* Organizer / Gate Ops */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-3">Support</h3>
              <ul className="space-y-2.5 text-sm text-white/72">
                <li>{EVENT_CONFIG.supportEmail}</li>
                <li className="font-mono">{EVENT_CONFIG.whatsappDisplay}</li>
                <li className="pt-1">
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-[#FDE68A] hover:underline font-medium cursor-pointer"
                  >
                    Organizer &amp; Gate Scanner
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-white/55">
            <span>
              © {EVENT_CONFIG.editionYear} {EVENT_CONFIG.organizer.legalName.replace(/\.$/, '')}. All rights reserved.
            </span>
            <span>
              Developed by <span className="text-white/85 font-medium">{EVENT_CONFIG.organizer.developerName}</span> · Chinese Manjha Strictly Banned
            </span>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={buildWhatsAppUrl(
          EVENT_CONFIG.whatsappNumber,
          EVENT_CONFIG.whatsappDefaultMessage
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with SkyFest on WhatsApp"
        className={`fixed right-4 z-30 w-12 h-12 rounded-full bg-[#0F766E] hover:bg-[#0D625B] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 ${
          showMobileStickyBar ? 'bottom-[74px] md:bottom-6' : 'bottom-6'
        }`}
      >
        <MessageCircle className="w-6 h-6" />
      </a>

      {/* Sticky Mobile Bottom CTA Bar (compact <= 58px to stay under 15% cap with 56px top bar) */}
      {showMobileStickyBar && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-[58px] bg-[#101A3B] border-t border-white/15 px-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-white/70 leading-tight truncate">
              {EVENT_CONFIG.dateDisplay}
            </p>
            <p className="font-mono tabular-nums text-sm font-semibold text-white leading-tight">
              From {formatInr(lowestPrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={onBookClick}
            className="min-h-[42px] px-5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Tickets
          </button>
        </div>
      )}
    </>
  );
}
