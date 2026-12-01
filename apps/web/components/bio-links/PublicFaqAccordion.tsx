'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { FaqItemData } from './types';
import { ThemePreset } from './theme-presets';

interface PublicFaqAccordionProps {
  title?: string | null;
  subtitle?: string | null;
  faqs: FaqItemData[];
  theme: ThemePreset;
  radiusClass: string;
}

export function PublicFaqAccordion({
  title = 'Frequently Asked Questions',
  subtitle,
  faqs = [],
  theme,
  radiusClass,
}: PublicFaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const activeFaqs = faqs.filter(
    (f) => f.isActive && f.question && f.question.trim().length > 0
  );

  if (activeFaqs.length === 0) return null;

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="space-y-2.5 my-2">
      {/* FAQ Section Header */}
      <div className="text-center px-1 mb-2">
        <h4 className="text-xs font-bold tracking-tight opacity-90 uppercase tracking-wider flex items-center justify-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 opacity-60" />
          <span>{title || 'Frequently Asked Questions'}</span>
        </h4>
        {subtitle && (
          <p className="text-[11px] opacity-70 mt-0.5 max-w-xs mx-auto">
            {subtitle}
          </p>
        )}
      </div>

      {/* Accordion Items */}
      <div className="space-y-2">
        {activeFaqs.map((faq, index) => {
          const isOpen = openIndex === index;

          return (
            <div
              key={faq.id || index}
              className={`${theme.cardClass} ${radiusClass} overflow-hidden transition-all duration-200`}
            >
              <button
                type="button"
                onClick={() => toggleItem(index)}
                aria-expanded={isOpen}
                className="w-full p-3.5 sm:p-4 text-left flex items-center justify-between gap-3 cursor-pointer group"
              >
                <span className="text-xs sm:text-sm font-semibold tracking-tight group-hover:opacity-90 transition-opacity">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 opacity-60 group-hover:opacity-100 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-3.5 sm:px-4 pb-3.5 sm:pb-4 pt-0 text-xs opacity-80 leading-relaxed border-t border-black/5 animate-in fade-in-50 duration-150">
                  <p className="whitespace-pre-line">{faq.answer}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
