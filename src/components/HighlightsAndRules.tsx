import { useState } from 'react';
import { Ban, Clock, IdCard, ShieldCheck, Wind } from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';

export function HighlightsAndRules() {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const ruleIcons = [Ban, IdCard, Clock, ShieldCheck];

  return (
    <section id="highlights" className="py-16 sm:py-24 bg-[#FBF8F1] kite-pattern-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-10 sm:mb-14">
          <p className="text-sm font-semibold text-[#EA580C] mb-2">
            Festival Experience
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#101A3B]">
            One full riverfront day built for flying, music, and food
          </h2>
          <p className="mt-3 text-base text-[#101A3B]/72 leading-relaxed">
            {EVENT_CONFIG.description}
          </p>
        </div>

        {/* Asymmetric 12-col Highlight Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6">
          {EVENT_CONFIG.highlights.map((item, idx) => {
            const isWide = idx === 0 || idx === 3;
            const imgFailed = failedImages[item.number];
            return (
              <article
                key={item.number}
                className={`${
                  isWide ? 'lg:col-span-7' : 'lg:col-span-5'
                } group bg-white rounded-2xl border border-[#101A3B]/10 overflow-hidden flex flex-col`}
              >
                <div className="relative aspect-[16/9] sm:aspect-[16/10] bg-[#182654] overflow-hidden">
                  {item.image && !imgFailed ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.number]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#101A3B] to-[#2C3E75] text-white/80 p-6">
                      <Wind className="w-10 h-10 mb-2 text-[#F59E0B]" />
                      <span className="font-display font-semibold text-lg">{item.title}</span>
                    </div>
                  )}
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#101A3B]/55 mb-2">
                    <span className="font-mono tabular-nums text-[#EA580C] font-semibold">
                      {item.number}.
                    </span>
                    <span>{item.subtitle}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#101A3B] tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[#101A3B]/72 leading-relaxed flex-1">
                    {item.description}
                  </p>
                  <p className="mt-4 pt-3 border-t border-[#101A3B]/8 text-xs font-medium text-[#0F766E]">
                    {item.detail}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Safety & Entry Rules Banner */}
        <div className="mt-10 sm:mt-14 rounded-2xl bg-[#101A3B] text-white p-6 sm:p-8 lg:p-10 border border-[#101A3B]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/15">
            <div>
              <p className="text-xs font-semibold text-[#FDE68A] tracking-wide mb-1">
                Mandatory Entry Guidelines
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Safety &amp; Responsible Flying Rules
              </h3>
            </div>
            <div className="inline-flex items-center gap-2.5 self-start px-4 py-2.5 rounded-xl bg-[#B91C1C]/90 text-white text-sm font-semibold">
              <Ban className="w-4 h-4 shrink-0" />
              <span>Chinese Manjha Strictly Banned</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {EVENT_CONFIG.safetyRules.map((rule, index) => {
              const Icon = ruleIcons[index % ruleIcons.length];
              return (
                <div key={rule.title} className="space-y-2">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      rule.isCritical
                        ? 'bg-[#EA580C]/20 text-[#FDBA74]'
                        : 'bg-white/10 text-[#FDE68A]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-semibold text-base text-white">
                    {rule.title}
                  </h4>
                  <p className="text-sm text-white/75 leading-relaxed">
                    {rule.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
