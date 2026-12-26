import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';

interface NavbarProps {
  onBookClick: () => void;
  onFindTicketClick: () => void;
  onNavigateSection: (sectionId: string) => void;
  onNavigateHome: () => void;
  isHome: boolean;
}

export function Navbar({
  onBookClick,
  onFindTicketClick,
  onNavigateSection,
  onNavigateHome,
  isHome,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (isHome) {
      onNavigateSection(sectionId);
    } else {
      onNavigateHome();
      setTimeout(() => onNavigateSection(sectionId), 80);
    }
  };

  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 bg-[#FBF8F1]/92 backdrop-blur-md border-b border-[#101A3B]/10">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onNavigateHome();
          }}
          className="font-display text-xl font-extrabold tracking-tight text-[#101A3B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
        >
          {EVENT_CONFIG.shortName}
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#101A3B]/75"
        >
          <button
            type="button"
            onClick={() => handleLink('schedule')}
            className="hover:text-[#101A3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#EA580C]"
          >
            Schedule
          </button>
          <button
            type="button"
            onClick={() => handleLink('passes')}
            className="hover:text-[#101A3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#EA580C]"
          >
            Passes
          </button>
          <button
            type="button"
            onClick={() => handleLink('gallery')}
            className="hover:text-[#101A3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#EA580C]"
          >
            Gallery
          </button>
          <button
            type="button"
            onClick={() => handleLink('faqs')}
            className="hover:text-[#101A3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#EA580C]"
          >
            FAQs
          </button>
          <button
            type="button"
            onClick={onFindTicketClick}
            className="hover:text-[#101A3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#EA580C]"
          >
            Find Ticket
          </button>
        </nav>

        {/* Zone 3: Primary action + mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="px-4 py-2 min-h-[38px] md:min-h-[40px] rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101A3B]"
          >
            Book Tickets
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#101A3B] hover:bg-[#101A3B]/8 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FBF8F1] border-b border-[#101A3B]/15 shadow-lg">
          <nav aria-label="Mobile navigation" className="px-4 py-3 flex flex-col divide-y divide-[#101A3B]/8">
            <button
              type="button"
              onClick={() => handleLink('highlights')}
              className="py-3 text-left text-base font-medium text-[#101A3B] min-h-[44px]"
            >
              Highlights & Safety
            </button>
            <button
              type="button"
              onClick={() => handleLink('schedule')}
              className="py-3 text-left text-base font-medium text-[#101A3B] min-h-[44px]"
            >
              Schedule
            </button>
            <button
              type="button"
              onClick={() => handleLink('passes')}
              className="py-3 text-left text-base font-medium text-[#101A3B] min-h-[44px]"
            >
              Passes & Pricing
            </button>
            <button
              type="button"
              onClick={() => handleLink('gallery')}
              className="py-3 text-left text-base font-medium text-[#101A3B] min-h-[44px]"
            >
              Photo Gallery
            </button>
            <button
              type="button"
              onClick={() => handleLink('faqs')}
              className="py-3 text-left text-base font-medium text-[#101A3B] min-h-[44px]"
            >
              FAQs
            </button>
            <button
              type="button"
              onClick={() => handleLink('contact')}
              className="py-3 text-left text-base font-medium text-[#101A3B] min-h-[44px]"
            >
              Contact & Venue
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onFindTicketClick();
              }}
              className="py-3 text-left text-base font-semibold text-[#EA580C] min-h-[44px]"
            >
              Find My Ticket
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
