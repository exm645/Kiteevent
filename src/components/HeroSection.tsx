import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';
import { computeCountdown, formatInr } from '../utils/bookingUtils';

interface HeroSectionProps {
  lowestPrice: number;
  totalRemainingSeats: number;
  onBookClick: () => void;
  onViewScheduleClick: () => void;
}

export function HeroSection({
  lowestPrice,
  totalRemainingSeats,
  onBookClick,
  onViewScheduleClick,
}: HeroSectionProps) {
  const [countdown, setCountdown] = useState(() =>
    computeCountdown(EVENT_CONFIG.countdownTargetIso)
  );
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeCountdown(EVENT_CONFIG.countdownTargetIso));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      id="top"
      className="relative w-full min-h-[600px] lg:min-h-[660px] flex items-end bg-[#101A3B] overflow-hidden"
    >
      {/* Background photograph with measured contrast scrim */}
      {!heroImgFailed ? (
        <img
          src={EVENT_CONFIG.heroImage}
          alt="Hundreds of colorful diamond kites flying over the riverfront during golden hour"
          referrerPolicy="no-referrer"
          onError={() => setHeroImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#101A3B] via-[#182654] to-[#9A3412] kite-pattern-dark" />
      )}

      {/* Multi-stop indigo scrim for crisp WCAG AA readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#101A3B] via-[#101A3B]/68 to-[#101A3B]/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#101A3B]/88 via-[#101A3B]/45 to-transparent"
      />

      {/* Subtle geometric kite diamond motif */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 220"
        className="hidden lg:block absolute top-10 right-10 w-44 h-44 text-[#F59E0B]/25 pointer-events-none"
        fill="none"
      >
        <path
          d="M110 14L198 110L110 206L22 110L110 14Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M110 14V206M22 110H198" stroke="currentColor" strokeWidth="1" />
        <path d="M40 110Q110 62 180 110" stroke="currentColor" strokeWidth="1.2" />
        <path d="M110 206L94 220H126L110 206Z" fill="currentColor" />
      </svg>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 sm:pt-24 sm:pb-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Left editorial headline & CTAs */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-[#FDE68A]">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <CalendarDays className="w-4 h-4 shrink-0" />
                {EVENT_CONFIG.dateDisplay}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-white/40">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 shrink-0" />
                {EVENT_CONFIG.venueName}, {EVENT_CONFIG.venueCity}
              </span>
            </div>

            <h1 className="text-[clamp(2.35rem,5vw,4.2rem)] leading-[1.06] font-extrabold tracking-tight text-white max-w-2xl">
              {EVENT_CONFIG.eventName}
            </h1>

            <p className="text-base sm:text-lg text-white/88 leading-relaxed max-w-xl">
              {EVENT_CONFIG.tagline}
            </p>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                onClick={onBookClick}
                className="min-h-[48px] px-7 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-[#EA580C]/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
              >
                <span>Book Tickets · From {formatInr(lowestPrice)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onViewScheduleClick}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-white/12 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white font-medium text-base inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View Schedule</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-white/80">
              <span className="whitespace-nowrap">{EVENT_CONFIG.gatesOpenTime} – 8:30 PM</span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="whitespace-nowrap">{totalRemainingSeats} passes remaining</span>
              <span aria-hidden="true" className="hidden sm:inline text-white/40">·</span>
              <span className="whitespace-nowrap">Eco-cotton thread only</span>
            </div>
          </div>

          {/* Right Countdown Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#101A3B]/80 backdrop-blur-md border border-white/15 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <span className="text-xs font-medium text-[#FDE68A] tracking-wide">
                  {countdown.isLive ? 'Festival is live today' : 'Countdown to first kite launch'}
                </span>
                <span className="text-xs text-white/65 font-mono tabular-nums">
                  {EVENT_CONFIG.gatesOpenTime} IST
                </span>
              </div>

              <div
                className="grid grid-cols-4 gap-2 sm:gap-3"
                aria-label="Event countdown timer"
                data-testid="countdown-timer"
              >
                {[
                  { label: 'Days', value: pad(countdown.days) },
                  { label: 'Hours', value: pad(countdown.hours) },
                  { label: 'Mins', value: pad(countdown.minutes) },
                  { label: 'Secs', value: pad(countdown.seconds) },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl bg-white/10 border border-white/10 py-3 px-2 text-center"
                  >
                    <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-white leading-none">
                      {unit.value}
                    </div>
                    <div className="text-[11px] sm:text-xs text-white/70 mt-1.5 font-medium">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
