import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HighlightsAndRules } from './components/HighlightsAndRules';
import { ScheduleSection } from './components/ScheduleSection';
import { TicketTiersSection } from './components/TicketTiersSection';
import { GallerySection } from './components/GallerySection';
import { FaqSection } from './components/FaqSection';
import { ContactAndVenue } from './components/ContactAndVenue';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';
import { FindTicketModal } from './components/FindTicketModal';
import { PolicyPage } from './pages/PolicyPage';
import { AdminPage } from './pages/AdminPage';
import { EVENT_CONFIG } from './config/eventConfig';
import { fetchTicketTiers } from './services/dataService';
import type { AppRoute, PassTierId, PolicySlug, TicketTier } from './types/event';
import { getLowestTierPrice, getRemainingSeats } from './utils/bookingUtils';

function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin') return { view: 'admin' };
  if (clean === '/privacy-policy') return { view: 'policy', slug: 'privacy-policy' };
  if (clean === '/terms') return { view: 'policy', slug: 'terms' };
  if (clean === '/refund-policy') return { view: 'policy', slug: 'refund-policy' };
  if (clean === '/contact-info') return { view: 'policy', slug: 'contact-info' };
  return { view: 'home' };
}

function routeToPath(route: AppRoute): string {
  if (route.view === 'admin') return '/admin';
  if (route.view === 'policy') return `/${route.slug}`;
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));
  const [tiers, setTiers] = useState<TicketTier[]>(EVENT_CONFIG.ticketTiers);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedTierId, setSelectedTierId] = useState<PassTierId | undefined>(undefined);
  const [findTicketOpen, setFindTicketOpen] = useState(false);

  const refreshTiers = useCallback(async () => {
    const latest = await fetchTicketTiers();
    setTiers(latest);
  }, []);

  useEffect(() => {
    void refreshTiers();
  }, [refreshTiers]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const targetPath = routeToPath(next);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const openBooking = useCallback((tierId?: PassTierId) => {
    setSelectedTierId(tierId);
    setBookingOpen(true);
  }, []);

  const lowestPrice = getLowestTierPrice(tiers);
  const totalRemainingSeats = tiers.reduce((sum, t) => sum + getRemainingSeats(t), 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F1] text-[#101A3B]">
      <Navbar
        isHome={route.view === 'home'}
        onBookClick={() => openBooking(undefined)}
        onFindTicketClick={() => setFindTicketOpen(true)}
        onNavigateSection={scrollToSection}
        onNavigateHome={() => navigate({ view: 'home' })}
      />

      {route.view === 'home' && (
        <main className="flex-1">
          <HeroSection
            lowestPrice={lowestPrice}
            totalRemainingSeats={totalRemainingSeats}
            onBookClick={() => openBooking(undefined)}
            onViewScheduleClick={() => scrollToSection('schedule')}
          />
          <HighlightsAndRules />
          <ScheduleSection />
          <TicketTiersSection
            tiers={tiers}
            onSelectTier={(tierId) => openBooking(tierId)}
          />
          <GallerySection />
          <FaqSection />
          <ContactAndVenue />
        </main>
      )}

      {route.view === 'policy' && (
        <PolicyPage
          slug={route.slug}
          onBack={() => navigate({ view: 'home' })}
          onSwitchPolicy={(slug: PolicySlug) => navigate({ view: 'policy', slug })}
        />
      )}

      {route.view === 'admin' && (
        <AdminPage
          onBackHome={() => navigate({ view: 'home' })}
          onDataChanged={() => void refreshTiers()}
        />
      )}

      <Footer
        lowestPrice={lowestPrice}
        onBookClick={() => openBooking(undefined)}
        onOpenPolicy={(slug) => navigate({ view: 'policy', slug })}
        onOpenAdmin={() => navigate({ view: 'admin' })}
        onFindTicketClick={() => setFindTicketOpen(true)}
        onNavigateSection={(sectionId) => {
          if (route.view !== 'home') {
            navigate({ view: 'home' });
            setTimeout(() => scrollToSection(sectionId), 100);
          } else {
            scrollToSection(sectionId);
          }
        }}
        showMobileStickyBar={route.view === 'home' && !bookingOpen && !findTicketOpen}
      />

      <BookingModal
        isOpen={bookingOpen}
        tiers={tiers}
        initialTierId={selectedTierId}
        onClose={() => setBookingOpen(false)}
        onBookingCompleted={() => void refreshTiers()}
      />

      <FindTicketModal
        isOpen={findTicketOpen}
        onClose={() => setFindTicketOpen(false)}
      />
    </div>
  );
}
