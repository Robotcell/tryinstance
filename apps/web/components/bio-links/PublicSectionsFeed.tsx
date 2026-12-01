'use client';

import React, { useState, useMemo } from 'react';
import { Link2 } from 'lucide-react';
import { BioPageData, SectionOrderItem, LinkCardData, ProductCardData } from './types';
import { ThemePreset } from './theme-presets';
import { CategoryTabsBar } from './CategoryTabsBar';
import { PublicLinkCard } from './PublicLinkCard';
import { PublicProductCard } from './PublicProductCard';
import { LeadCaptureCard } from './LeadCaptureCard';
import { PublicContactCard } from './PublicContactCard';
import { PublicFaqAccordion } from './PublicFaqAccordion';
import { PublicMediaEmbed } from './PublicMediaEmbed';

interface PublicSectionsFeedProps {
  data: BioPageData;
  slug: string;
  theme: ThemePreset;
  radiusClass: string;
  resolvedSectionOrder: SectionOrderItem[];
  activeLinks: LinkCardData[];
  activeProducts: ProductCardData[];
}

export function PublicSectionsFeed({
  data,
  slug,
  theme,
  radiusClass,
  resolvedSectionOrder,
  activeLinks,
  activeProducts,
}: PublicSectionsFeedProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const displayedLinks = useMemo(() => {
    if (!data.categoryTabs?.enabled || !selectedCategory || selectedCategory.toLowerCase() === 'all') {
      return activeLinks;
    }
    return activeLinks.filter(
      (l) => (l.category || '').toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [activeLinks, data.categoryTabs, selectedCategory]);

  const displayedProducts = useMemo(() => {
    if (!data.categoryTabs?.enabled || !selectedCategory || selectedCategory.toLowerCase() === 'all') {
      return activeProducts;
    }
    return activeProducts.filter(
      (p) => (p.category || '').toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [activeProducts, data.categoryTabs, selectedCategory]);

  return (
    <div className="relative z-10 px-5 pb-12 space-y-3 flex-1 w-full max-w-sm mx-auto">
      {/* Category Tabs Bar */}
      {data.categoryTabs?.enabled && (
        <CategoryTabsBar
          config={data.categoryTabs}
          activeTab={selectedCategory}
          onSelectTab={setSelectedCategory}
          theme={theme}
          radiusClass={radiusClass}
        />
      )}

      {resolvedSectionOrder.map((sec) => {
        if (!sec.enabled) return null;

        if (sec.id === 'contact_card' && data.contactCardConfig?.enabled) {
          return (
            <div key="sec-contact-card" className="mb-3">
              <PublicContactCard
                config={data.contactCardConfig}
                slug={slug}
                theme={theme}
                radiusClass={radiusClass}
              />
            </div>
          );
        }

        if (sec.id === 'lead_capture' && data.leadCaptureConfig?.enabled) {
          return (
            <div key="sec-lead-capture" className="mb-3">
              <LeadCaptureCard
                config={data.leadCaptureConfig}
                slug={slug}
                theme={theme}
                radiusClass={radiusClass}
                pixelConfig={data.pixelConfig}
              />
            </div>
          );
        }

        if (sec.id === 'products' && displayedProducts.length > 0) {
          return (
            <div key="sec-products" className="space-y-3 mb-3">
              {displayedProducts.map((prod) => (
                <PublicProductCard
                  key={prod.id || prod.title}
                  product={prod}
                  slug={slug}
                  theme={theme}
                  radiusClass={radiusClass}
                  pixelConfig={data.pixelConfig}
                />
              ))}
            </div>
          );
        }

        if (sec.id === 'links' && displayedLinks.length > 0) {
          return (
            <div key="sec-links" className="space-y-3 mb-3">
              {displayedLinks.map((link) => (
                <PublicLinkCard
                  key={link.id || link.title}
                  link={link}
                  slug={slug}
                  theme={theme}
                  radiusClass={radiusClass}
                />
              ))}
            </div>
          );
        }

        if (sec.id === 'faqs' && (data.faqs || []).length > 0) {
          return (
            <div key="sec-faqs" className="mb-3">
              <PublicFaqAccordion
                title={data.faqTitle}
                subtitle={data.faqSubtitle}
                faqs={data.faqs || []}
                theme={theme}
                radiusClass={radiusClass}
              />
            </div>
          );
        }

        if (sec.id === 'media' && (data.mediaConfig || []).length > 0) {
          return (
            <div key="sec-media" className="mb-3">
              <PublicMediaEmbed
                media={data.mediaConfig || []}
                theme={theme}
                radiusClass={radiusClass}
              />
            </div>
          );
        }

        return null;
      })}

      {/* Empty tab state */}
      {data.categoryTabs?.enabled &&
        selectedCategory.toLowerCase() !== 'all' &&
        displayedLinks.length === 0 &&
        displayedProducts.length === 0 && (
          <div className="text-center py-8 px-4 rounded-2xl border border-dashed border-black/10 bg-black/[0.02]">
            <Link2 className="w-6 h-6 mx-auto mb-2 opacity-40" />
            <p className="text-xs opacity-60">No items in &quot;{selectedCategory}&quot; tab yet.</p>
          </div>
        )}
    </div>
  );
}
