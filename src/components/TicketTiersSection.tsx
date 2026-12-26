import { Check, Star, Users } from 'lucide-react';
import type { PassTierId, TicketTier } from '../types/event';
import { formatInr, getRemainingSeats } from '../utils/bookingUtils';
import { getTierColorClasses } from '../services/dataService';

interface TicketTiersSectionProps {
  tiers: TicketTier[];
  onSelectTier: (tierId: PassTierId) => void;
}

export function TicketTiersSection({ tiers, onSelectTier }: TicketTiersSectionProps) {
  return (
    <section id="passes" className="py-16 sm:py-24 bg-[#F2ECDE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-14">
          <p className="text-sm font-semibold text-[#EA580C] mb-2">
            Official Festival Passes
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#101A3B]">
            Choose your pass and reserve your spot in the sky
          </h2>
          <p className="mt-3 text-base text-[#101A3B]/72">
            Every pass includes paper kites, eco-cotton thread spools, and an instant scannable QR entry pass. Prices shown exclude a 2% payment convenience fee.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
          {tiers.map((tier) => {
            const remaining = getRemainingSeats(tier);
            const isSoldOut = remaining === 0;
            const isLow = remaining > 0 && remaining <= Math.ceil(tier.maxCapacity * 0.25);
            const isDark = tier.accentTone === 'indigo';

            return (
              <div
                key={tier.id}
                className={`rounded-2xl border p-6 flex flex-col relative transition-transform duration-200 hover:-translate-y-0.5 ${getTierColorClasses(
                  tier.accentTone
                )}`}
              >
                {/* Header Metadata — unboxed clean typography */}
                <div className="flex items-center justify-between gap-2 text-xs font-medium mb-3">
                  <span
                    className={`inline-flex items-center gap-1 ${
                      tier.isPopular
                        ? 'text-[#EA580C] font-semibold'
                        : isDark
                        ? 'text-[#FDE68A]'
                        : 'text-[#101A3B]/60'
                    }`}
                  >
                    {tier.isPopular && <Star className="w-3.5 h-3.5 fill-current" />}
                    {tier.isPopular ? 'Most Popular' : tier.subtitle}
                  </span>

                  <span
                    className={`font-mono tabular-nums ${
                      isSoldOut
                        ? 'text-[#B91C1C]'
                        : isLow
                        ? isDark
                          ? 'text-[#FDBA74]'
                          : 'text-[#C2410C]'
                        : isDark
                        ? 'text-white/75'
                        : 'text-[#0F766E]'
                    }`}
                    data-testid={`seats-left-${tier.id}`}
                  >
                    {isSoldOut ? 'Sold out' : `${remaining} left`}
                  </span>
                </div>

                <h3 className="text-2xl font-bold tracking-tight">{tier.name}</h3>

                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="font-mono tabular-nums text-3xl sm:text-4xl font-bold">
                    {formatInr(tier.priceInr)}
                  </span>
                  {tier.originalPriceInr && (
                    <span
                      className={`font-mono tabular-nums text-sm line-through ${
                        isDark ? 'text-white/45' : 'text-[#101A3B]/45'
                      }`}
                    >
                      {formatInr(tier.originalPriceInr)}
                    </span>
                  )}
                </div>

                <p
                  className={`mt-2 text-xs inline-flex items-center gap-1.5 ${
                    isDark ? 'text-white/75' : 'text-[#101A3B]/65'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  Admits {tier.personsPerPass} {tier.personsPerPass === 1 ? 'guest' : 'guests'}
                  <span aria-hidden="true">·</span>
                  <span>{tier.kiteKitSummary}</span>
                </p>

                <ul className="mt-5 pt-5 border-t border-current/12 space-y-2.5 text-sm flex-1">
                  {tier.inclusions.map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5 leading-snug">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          isDark ? 'text-[#F59E0B]' : 'text-[#0F766E]'
                        }`}
                      />
                      <span className={isDark ? 'text-white/88' : 'text-[#101A3B]/80'}>
                        {perk}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={isSoldOut}
                  onClick={() => onSelectTier(tier.id)}
                  className={`mt-6 w-full min-h-[46px] px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    tier.isPopular
                      ? 'bg-[#EA580C] hover:bg-[#C2410C] text-white'
                      : isDark
                      ? 'bg-[#F59E0B] hover:bg-[#D97706] text-[#101A3B]'
                      : 'bg-[#101A3B] hover:bg-[#182654] text-white'
                  }`}
                >
                  {isSoldOut ? 'Sold Out' : `Select ${tier.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
