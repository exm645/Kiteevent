import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { EVENT_CONFIG } from '../config/eventConfig';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faqs" className="py-16 sm:py-24 bg-[#F2ECDE]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-sm font-semibold text-[#EA580C] mb-2">
            Frequently Asked Questions
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#101A3B]">
            Before you head to the riverfront
          </h2>
        </div>

        <div className="divide-y divide-[#101A3B]/12 border-y border-[#101A3B]/12">
          {EVENT_CONFIG.faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
                >
                  <span className="font-display text-lg font-semibold text-[#101A3B]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#101A3B]/60 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#EA580C]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm sm:text-base text-[#101A3B]/75 leading-relaxed pr-8">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
