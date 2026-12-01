'use client';

import React, { useState } from 'react';
import { Layers, Plus, Trash2, Sparkles, Check } from 'lucide-react';
import { CategoryTabsConfig } from './types';

interface CategoryTabsManagerProps {
  config?: CategoryTabsConfig | null;
  onChange: (config: CategoryTabsConfig) => void;
}

export function CategoryTabsManager({ config, onChange }: CategoryTabsManagerProps) {
  const currentConfig: CategoryTabsConfig = config || {
    enabled: false,
    tabs: ['All', 'Featured', 'Shop', 'Freebies'],
  };

  const [newTabName, setNewTabName] = useState('');

  const handleToggle = (enabled: boolean) => {
    onChange({
      ...currentConfig,
      enabled,
      tabs: currentConfig.tabs && currentConfig.tabs.length > 0 ? currentConfig.tabs : ['All', 'Shop', 'Links'],
    });
  };

  const handleAddTab = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = newTabName.trim();
    if (!clean) return;
    if (currentConfig.tabs.map((t) => t.toLowerCase()).includes(clean.toLowerCase())) {
      setNewTabName('');
      return;
    }

    onChange({
      ...currentConfig,
      tabs: [...currentConfig.tabs, clean],
    });
    setNewTabName('');
  };

  const handleRemoveTab = (index: number) => {
    const updated = currentConfig.tabs.filter((_, i) => i !== index);
    onChange({
      ...currentConfig,
      tabs: updated.length > 0 ? updated : ['All'],
    });
  };

  const handleApplyPreset = (presetTabs: string[]) => {
    onChange({
      enabled: true,
      tabs: presetTabs,
    });
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-xs space-y-4">
      {/* Header and Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-zinc-900">Category Tab Navigation</h3>
            <p className="text-[11px] text-zinc-500">
              Organize links and products into horizontal swipeable category tabs.
            </p>
          </div>
        </div>

        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={currentConfig.enabled}
            onChange={(e) => handleToggle(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
        </label>
      </div>

      {currentConfig.enabled && (
        <div className="space-y-3.5 pt-2 border-t border-zinc-100">
          {/* Quick Presets */}
          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
              Quick Tab Presets
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleApplyPreset(['All', 'Shop', 'Courses', 'Freebies'])}
                className="px-2.5 py-1 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-white text-[11px] text-zinc-700 transition-colors flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-purple-500" />
                <span>Shop & Creator</span>
              </button>
              <button
                type="button"
                onClick={() => handleApplyPreset(['All', 'VIP Bundle', 'Socials', 'Contact'])}
                className="px-2.5 py-1 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-white text-[11px] text-zinc-700 transition-colors flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>Offers & Socials</span>
              </button>
              <button
                type="button"
                onClick={() => handleApplyPreset(['All', 'Articles', 'Resources', 'Podcasts'])}
                className="px-2.5 py-1 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-white text-[11px] text-zinc-700 transition-colors flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-blue-500" />
                <span>Media & Content</span>
              </button>
            </div>
          </div>

          {/* Active Tabs Pills */}
          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
              Active Category Tabs ({currentConfig.tabs.length})
            </label>
            <div className="flex flex-wrap gap-2 items-center">
              {currentConfig.tabs.map((tab, idx) => (
                <div
                  key={`${tab}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200/70 text-xs font-semibold text-purple-900"
                >
                  <span>{tab}</span>
                  {currentConfig.tabs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTab(idx)}
                      className="p-0.5 rounded-full hover:bg-purple-200/50 text-purple-400 hover:text-purple-700 transition-colors"
                      title="Remove tab"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Add Tab Form */}
          <form onSubmit={handleAddTab} className="flex gap-2">
            <input
              type="text"
              value={newTabName}
              onChange={(e) => setNewTabName(e.target.value)}
              placeholder="New tab name (e.g. Freebies or VIP)"
              className="flex-1 px-3 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-800 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={!newTabName.trim()}
              className="px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-xs font-semibold shadow-xs flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Tab</span>
            </button>
          </form>

          <p className="text-[11px] text-zinc-400 leading-relaxed flex items-center gap-1">
            <Check className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>Select tabs on each link or product card below to filter them automatically.</span>
          </p>
        </div>
      )}
    </div>
  );
}
