import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';
import type { ScheduleItem } from '../types/event';

type ScheduleFilter = 'All' | ScheduleItem['category'];

const FILTER_OPTIONS: ScheduleFilter[] = [
  'All',
  'Entry',
  'Flying',
  'Food',
  'Competition',
  'Music',
];

export function ScheduleSection() {
  const [activeFilter, setActiveFilter] = useState<ScheduleFilter>('All');

  const visibleItems =
    activeFilter === 'All'
      ? EVENT_CONFIG.schedule
      : EVENT_CONFIG.schedule.filter((item) => item.category === activeFilter);

  return (
    <section
      id="schedule"
      className="py-16 sm:py-24 bg-[#101A3B] text-white kite-pattern-dark"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#F59E0B] mb-2">
              Event Timeline · {EVENT_CONFIG.dateDisplay}
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              From sunrise release to sunset DJ
            </h2>
          </div>

          {/* Interactive Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter schedule by activity"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(option)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#F59E0B] text-[#101A3B]'
                      : 'bg-white/8 text-white/80 hover:bg-white/16 hover:text-white'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* Vertical Timeline */}
        <div className="max-w-4xl">
          <ol className="divide-y divide-white/12 border-y border-white/12">
            {visibleItems.map((item) => (
              <li
                key={`${item.time}-${item.title}`}
                className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start"
              >
                <div className="sm:col-span-3 flex sm:flex-col items-baseline sm:items-start gap-3 sm:gap-1">
                  <span className="font-mono tabular-nums text-lg sm:text-xl font-semibold text-[#FDE68A]">
                    {item.time}
                  </span>
                  <span className="text-xs font-medium text-white/60">
                    {item.category}
                  </span>
                </div>

                <div className="sm:col-span-9 space-y-1.5">
                  <h3 className="text-lg sm:text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                    {item.description}
                  </p>
                  <p className="pt-1 text-xs font-medium text-white/60 inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                    {item.zone}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
