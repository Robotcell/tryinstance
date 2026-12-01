'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import { MapPin, Link2, Sparkles, CheckCircle2, Flame } from 'lucide-react';
import { BioPageData, DEFAULT_SECTION_ORDER } from './types';
import { THEME_PRESETS, resolveCardStyle } from './theme-presets';
import { SOCIAL_PLATFORMS } from './social-platforms';
import { SocialIcon } from './SocialIcon';
import { PublicLinkCard } from './PublicLinkCard';
import { LeadCaptureCard } from './LeadCaptureCard';
import { PublicContactCard } from './PublicContactCard';
import { PublicProductCard } from './PublicProductCard';
import { PublicFaqAccordion } from './PublicFaqAccordion';
import { PublicMediaEmbed } from './PublicMediaEmbed';
import { CategoryTabsBar } from './CategoryTabsBar';

interface LivePhonePreviewProps {
  data: BioPageData;
  onPreviewClickLink?: (url: string) => void;
}

export default function LivePhonePreview({ data, onPreviewClickLink }: LivePhonePreviewProps) {
  const rawTheme = THEME_PRESETS[data.themePreset] || THEME_PRESETS['instance-mesh'];
  const currentTheme = {
    ...rawTheme,
    cardClass: resolveCardStyle(rawTheme.cardClass, data.themeConfig?.buttonStyle),
  };
  const radiusClass = data.themeConfig?.buttonRadius || 'rounded-2xl';

  const activeSocialButtons = (data.socialButtons || [])
    .filter((b) => b.isActive && b.value && b.value.trim().length > 0)
    .sort((a, b) => a.order - b.order);

  const activeLinks = (data.links || [])
    .filter((l) => l.isActive && l.title && l.title.trim().length > 0)
    .sort((a, b) => a.order - b.order);

  const activeProducts = (data.products || [])
    .filter((p) => p.isActive && p.title && p.title.trim().length > 0)
    .sort((a, b) => a.order - b.order);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);

  const totalClicks = useMemo(() => {
    const linkClicks = (data.links || []).reduce((acc, l) => acc + (l.clicksCount || 0), 0);
    const prodClicks = (data.products || []).reduce((acc, p) => acc + (p.clicksCount || 0), 0);
    return linkClicks + prodClicks;
  }, [data.links, data.products]);

  const displayedLinks = React.useMemo(() => {
    if (!data.categoryTabs?.enabled || !selectedCategory || selectedCategory.toLowerCase() === 'all') {
      return activeLinks;
    }
    return activeLinks.filter(
      (l) => (l.category || '').toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [activeLinks, data.categoryTabs, selectedCategory]);

  const displayedProducts = React.useMemo(() => {
    if (!data.categoryTabs?.enabled || !selectedCategory || selectedCategory.toLowerCase() === 'all') {
      return activeProducts;
    }
    return activeProducts.filter(
      (p) => (p.category || '').toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [activeProducts, data.categoryTabs, selectedCategory]);

  const resolvedSectionOrder = React.useMemo(() => {
    if (!data.sectionOrder || data.sectionOrder.length === 0) return DEFAULT_SECTION_ORDER;
    const existingIds = data.sectionOrder.map((s) => s.id);
    const missing = DEFAULT_SECTION_ORDER.filter((def) => !existingIds.includes(def.id));
    return [...data.sectionOrder, ...missing];
  }, [data.sectionOrder]);

  return (
    <div className="flex flex-col items-center justify-center p-2 select-none">
      {/* Canvas Heatmap Toolbar */}
      <div className="flex items-center justify-between w-full max-w-[340px] sm:max-w-[360px] mb-2.5 px-3.5 py-1.5 rounded-2xl bg-white/95 backdrop-blur-md text-zinc-800 border border-zinc-200/80 shadow-xs">
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <Flame className={`w-3.5 h-3.5 ${showHeatmap ? 'text-amber-500 animate-pulse' : 'text-zinc-400'}`} />
          <span>Click Heatmap</span>
        </div>
        <button
          type="button"
          onClick={() => setShowHeatmap(!showHeatmap)}
          className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${showHeatmap
            ? 'bg-amber-500 text-white shadow-xs font-bold'
            : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600 border border-zinc-200/60'
            }`}
        >
          <span>{showHeatmap ? 'Heatmap ON' : 'Heatmap OFF'}</span>
        </button>
      </div>

      {/* Device Frame */}
      <div className="relative w-[340px] sm:w-[360px] h-[720px] bg-zinc-950 rounded-[48px] p-3 shadow-2xl border-4 border-zinc-800 ring-1 ring-zinc-700/50">
        {/* Dynamic Island / Speaker Notch */}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-5 bg-zinc-900 rounded-full z-30 flex items-center justify-end pr-2 gap-1.5 shadow-inner">
          <div className="w-2.5 h-2.5 rounded-full bg-zinc-950/80 border border-zinc-800" />
          <div className="w-2 h-2 rounded-full bg-blue-900/60" />
        </div>

        {/* Screen Bezel & Content */}
        <div
          className={`relative w-full h-full rounded-[38px] overflow-hidden overflow-y-auto custom-scrollbar flex flex-col ${currentTheme.bgClass} transition-colors duration-300`}
        >
          {/* Atmospheric Mesh background for themes that enable it */}
          {currentTheme.hasMesh && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-60">
              <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-[#f5dfcf] blur-2xl opacity-70" />
              <div className="absolute top-48 -right-12 w-52 h-52 rounded-full bg-[#d7e4d5] blur-2xl opacity-70" />
              <div className="absolute bottom-10 left-4 w-44 h-44 rounded-full bg-[#f7ebc8] blur-2xl opacity-60" />
            </div>
          )}

          {/* Cover Area */}
          <div
            className="relative h-32 w-full shrink-0 z-10 transition-all duration-300 bg-cover bg-center"
            style={{
              backgroundColor:
                data.coverType === 'color'
                  ? data.coverColor || '#2f5c50'
                  : undefined,
              backgroundImage:
                data.coverType === 'image' && data.coverImage
                  ? `url(${data.coverImage})`
                  : undefined,
            }}
          >
            {data.coverType === 'mesh' && (
              <div className="w-full h-full bg-gradient-to-tr from-[#2f5c50] via-[#1b3d34] to-[#f2c94c]/30" />
            )}
            <div className="absolute inset-0 bg-black/10" />
          </div>

          {/* Profile Header */}
          <div className="relative px-5 pt-0 pb-3 flex flex-col items-center text-center z-10 -mt-12">
            {/* Avatar */}
            <div className="relative w-24 h-24 rounded-full p-1 bg-white/90 shadow-md backdrop-blur-sm">
              <div className="w-full h-full rounded-full overflow-hidden bg-zinc-200 relative flex items-center justify-center">
                {data.avatarUrl ? (
                  <Image
                    src={data.avatarUrl}
                    alt={data.displayName || 'Avatar'}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-[#2f5c50] to-[#f2c94c] flex items-center justify-center text-white font-bold text-2xl">
                    {data.displayName ? data.displayName.slice(0, 1).toUpperCase() : 'I'}
                  </div>
                )}
              </div>
            </div>

            {/* Display Name */}
            <div className="mt-2.5">
              <h2 className="text-lg font-bold tracking-tight">
                {data.displayName || 'Your Brand Name'}
              </h2>
            </div>

            {/* Location */}
            {data.location && (
              <div className="flex items-center gap-1 text-xs opacity-75 mt-0.5">
                <MapPin className="w-3 h-3 text-red-500/80" />
                <span>{data.location}</span>
              </div>
            )}

            {/* Bio */}
            {data.bio && (
              <p className="text-xs max-w-[280px] mt-2 opacity-85 leading-relaxed font-normal">
                {data.bio}
              </p>
            )}

            {/* Quick Social Badges Row */}
            {activeSocialButtons.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 mt-3.5 max-w-[280px]">
                {activeSocialButtons.map((btn) => {
                  const platformDef = SOCIAL_PLATFORMS[btn.platform];
                  const href = platformDef ? platformDef.formatUrl(btn.value) : btn.value;

                  return (
                    <a
                      key={btn.platform}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={platformDef?.name || btn.platform}
                      onClick={(e) => {
                        if (onPreviewClickLink) {
                          e.preventDefault();
                          onPreviewClickLink(href);
                        }
                      }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${currentTheme.socialBadgeClass} cursor-pointer`}
                    >
                      <SocialIcon platform={btn.platform} className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Custom Link Cards Stack */}
          <div className="relative z-10 px-4 pb-8 space-y-2.5 flex-1">
            {/* Category Tabs Navigation */}
            {data.categoryTabs?.enabled && (
              <CategoryTabsBar
                config={data.categoryTabs}
                activeTab={selectedCategory}
                onSelectTab={setSelectedCategory}
                theme={currentTheme}
                radiusClass={radiusClass}
              />
            )}

            {resolvedSectionOrder.map((sec) => {
              if (!sec.enabled) return null;

              if (sec.id === 'contact_card' && data.contactCardConfig?.enabled) {
                return (
                  <div key="sec-contact-card" className="mb-2.5">
                    <PublicContactCard
                      config={data.contactCardConfig}
                      slug={data.slug}
                      theme={currentTheme}
                      radiusClass={radiusClass}
                      isPreview={true}
                    />
                  </div>
                );
              }

              if (sec.id === 'lead_capture' && data.leadCaptureConfig?.enabled) {
                return (
                  <div key="sec-lead-capture" className="mb-2.5">
                    <LeadCaptureCard
                      config={data.leadCaptureConfig}
                      slug={data.slug}
                      theme={currentTheme}
                      radiusClass={radiusClass}
                    />
                  </div>
                );
              }

              if (sec.id === 'products' && displayedProducts.length > 0) {
                return (
                  <div key="sec-products" className="space-y-2.5 mb-2.5">
                    {displayedProducts.map((prod) => {
                      const clicks = prod.clicksCount || 0;
                      const pct = totalClicks > 0 ? Math.round((clicks / totalClicks) * 100) : 0;

                      return (
                        <div key={prod.id || prod.title} className="relative">
                          {showHeatmap && (
                            <div className="absolute -top-1.5 -right-1.5 z-30 pointer-events-none">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shadow-sm border flex items-center gap-1 ${pct >= 25
                                  ? 'bg-rose-600 text-white border-rose-400 shadow-rose-500/30'
                                  : pct >= 10
                                    ? 'bg-amber-500 text-zinc-950 border-amber-300 shadow-amber-500/30'
                                    : 'bg-zinc-100 text-zinc-600 border-zinc-200 shadow-2xs'
                                  }`}
                              >
                                {pct >= 25 ? '🔥 ' : pct >= 10 ? '⚡ ' : ''}{pct}% ({clicks})
                              </span>
                            </div>
                          )}
                          <PublicProductCard
                            product={prod}
                            slug={data.slug}
                            theme={currentTheme}
                            radiusClass={radiusClass}
                            isPreview={true}
                          />
                        </div>
                      );
                    })}
                  </div>
                );
              }

              if (sec.id === 'links' && displayedLinks.length > 0) {
                return (
                  <div key="sec-links" className="space-y-2.5 mb-2.5">
                    {displayedLinks.map((link) => {
                      const clicks = link.clicksCount || 0;
                      const pct = totalClicks > 0 ? Math.round((clicks / totalClicks) * 100) : 0;

                      return (
                        <div key={link.id || link.title} className="relative">
                          {showHeatmap && (
                            <div className="absolute -top-1.5 -right-1.5 z-30 pointer-events-none">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shadow-sm border flex items-center gap-1 ${pct >= 25
                                  ? 'bg-rose-600 text-white border-rose-400 shadow-rose-500/30'
                                  : pct >= 10
                                    ? 'bg-amber-500 text-zinc-950 border-amber-300 shadow-amber-500/30'
                                    : 'bg-zinc-100 text-zinc-600 border-zinc-200 shadow-2xs'
                                  }`}
                              >
                                {pct >= 25 ? '🔥 ' : pct >= 10 ? '⚡ ' : ''}{pct}% ({clicks})
                              </span>
                            </div>
                          )}
                          <PublicLinkCard
                            link={link}
                            slug={data.slug}
                            theme={currentTheme}
                            radiusClass={radiusClass}
                            isPreview={true}
                            onPreviewClick={onPreviewClickLink}
                          />
                        </div>
                      );
                    })}
                  </div>
                );
              }

              if (sec.id === 'faqs' && (data.faqs || []).length > 0) {
                return (
                  <div key="sec-faqs" className="mb-2.5">
                    <PublicFaqAccordion
                      title={data.faqTitle}
                      subtitle={data.faqSubtitle}
                      faqs={data.faqs || []}
                      theme={currentTheme}
                      radiusClass={radiusClass}
                    />
                  </div>
                );
              }

              if (sec.id === 'media' && (data.mediaConfig || []).length > 0) {
                return (
                  <div key="sec-media" className="mb-2.5">
                    <PublicMediaEmbed
                      media={data.mediaConfig || []}
                      theme={currentTheme}
                      radiusClass={radiusClass}
                    />
                  </div>
                );
              }

              return null;
            })}

            {activeLinks.length === 0 && activeProducts.length === 0 && !data.leadCaptureConfig?.enabled && !data.contactCardConfig?.enabled && (!data.faqs || data.faqs.length === 0) && (!data.mediaConfig || data.mediaConfig.length === 0) && (
              <div className="text-center py-8 px-4 rounded-2xl border border-dashed border-black/10 bg-black/[0.02]">
                <Link2 className="w-6 h-6 mx-auto mb-2 opacity-40" />
                <p className="text-xs opacity-60">No active blocks yet.</p>
                <p className="text-[11px] opacity-40 mt-0.5">Add links, products, media, or forms in the editor.</p>
              </div>
            )}

            {/* Footer Branding */}
            <div className="pt-6 pb-2 text-center">
              <a
                href={process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://tryinstance.vercel.app'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[10px] opacity-40 hover:opacity-80 transition-opacity"
              >
                <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                <span>Powered by Instance</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
