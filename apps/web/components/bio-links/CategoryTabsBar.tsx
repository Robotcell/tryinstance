'use client';

import React from 'react';
import { CategoryTabsConfig } from './types';
import { ThemePreset } from './theme-presets';

interface CategoryTabsBarProps {
  config?: CategoryTabsConfig | null;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  theme: ThemePreset;
  radiusClass: string;
}

export function CategoryTabsBar({
  config,
  activeTab,
  onSelectTab,
  theme,
  radiusClass,
}: CategoryTabsBarProps) {
  if (!config || !config.enabled || !config.tabs || config.tabs.length <= 1) {
    return null;
  }

  // Ensure "All" or the user tabs are cleanly rendered
  const tabs = config.tabs;

  return (
    <div className="w-full mb-3">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 px-0.5 -mx-1 scroll-smooth">
        {tabs.map((tab) => {
          const isActive = activeTab.toLowerCase() === tab.toLowerCase();

          return (
            <button
              key={tab}
              type="button"
              onClick={() => onSelectTab(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${radiusClass} ${
                isActive
                  ? `${theme.accentBadgeClass} shadow-xs scale-102 ring-1 ring-black/10`
                  : `${theme.cardClass} opacity-70 hover:opacity-100 hover:scale-101 border border-black/5`
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>
    </div>
  );
}
