'use client';

import React from 'react';
import { Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { SocialButtonData } from './types';
import { SOCIAL_PLATFORMS } from './social-platforms';
import { SocialIcon } from './SocialIcon';

interface SocialButtonsSectionProps {
  buttons: SocialButtonData[];
  onChange: (buttons: SocialButtonData[]) => void;
}

export default function SocialButtonsSection({
  buttons = [],
  onChange,
}: SocialButtonsSectionProps) {
  const activePlatforms = buttons.map((b) => b.platform);
  const availablePlatforms = Object.keys(SOCIAL_PLATFORMS).filter(
    (k) => !activePlatforms.includes(k),
  );

  const handleAddPlatform = (platformKey: string) => {
    const newButton: SocialButtonData = {
      platform: platformKey,
      value: '',
      order: buttons.length,
      isActive: true,
    };
    onChange([...buttons, newButton]);
  };

  const handleRemoveButton = (indexToRemove: number) => {
    const updated = buttons
      .filter((_, idx) => idx !== indexToRemove)
      .map((b, idx) => ({ ...b, order: idx }));
    onChange(updated);
  };

  const handleUpdateValue = (index: number, value: string) => {
    const updated = [...buttons];
    updated[index] = { ...updated[index], value };
    onChange(updated);
  };

  const handleToggleActive = (index: number) => {
    const updated = [...buttons];
    updated[index] = { ...updated[index], isActive: !updated[index].isActive };
    onChange(updated);
  };

  const handleMove = (fromIndex: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= buttons.length) return;

    const copy = [...buttons];
    const temp = copy[fromIndex];
    copy[fromIndex] = copy[toIndex];
    copy[toIndex] = temp;

    const reordered = copy.map((b, idx) => ({ ...b, order: idx }));
    onChange(reordered);
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-6 shadow-xs space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
        <div>
          <h3 className="text-base font-semibold text-zinc-900">Social & Contact Badges</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Circular action buttons displayed right under your bio
          </p>
        </div>
      </div>

      {/* Active Buttons List */}
      <div className="space-y-3">
        {buttons.length === 0 ? (
          <div className="py-6 px-4 text-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50">
            <p className="text-xs text-zinc-500">No social badges added yet.</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Click a platform from the tray below to add your first icon.
            </p>
          </div>
        ) : (
          buttons.map((btn, index) => {
            const platformInfo = SOCIAL_PLATFORMS[btn.platform];

            return (
              <div
                key={btn.platform}
                className="flex items-center gap-2.5 p-2.5 rounded-xl border border-zinc-200 bg-white shadow-2xs hover:border-zinc-300 transition-all"
              >
                {/* Reorder Buttons */}
                <div className="flex flex-col gap-0.5 text-zinc-400">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => handleMove(index, 'up')}
                    className="hover:text-zinc-700 disabled:opacity-20 text-[10px] p-0.5 leading-none"
                    title="Move up"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    disabled={index === buttons.length - 1}
                    onClick={() => handleMove(index, 'down')}
                    className="hover:text-zinc-700 disabled:opacity-20 text-[10px] p-0.5 leading-none"
                    title="Move down"
                  >
                    ▼
                  </button>
                </div>

                {/* Platform Badge */}
                <div className="flex items-center gap-2 w-32 shrink-0 px-2.5 py-1.5 rounded-lg bg-zinc-100 text-zinc-800">
                  <SocialIcon platform={btn.platform} className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium truncate">
                    {platformInfo?.name || btn.platform}
                  </span>
                </div>

                {/* Input Field */}
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={btn.value}
                    onChange={(e) => handleUpdateValue(index, e.target.value)}
                    placeholder={platformInfo?.placeholder || 'value or URL'}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-zinc-50/50 text-zinc-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Visibility Toggle */}
                <button
                  type="button"
                  onClick={() => handleToggleActive(index)}
                  className={`p-1.5 rounded-lg border transition-colors ${
                    btn.isActive
                      ? 'text-zinc-600 bg-zinc-50 border-zinc-200 hover:bg-zinc-100'
                      : 'text-zinc-300 bg-zinc-100 border-zinc-200'
                  }`}
                  title={btn.isActive ? 'Hide icon' : 'Show icon'}
                >
                  {btn.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>

                {/* Delete Button */}
                <button
                  type="button"
                  onClick={() => handleRemoveButton(index)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Remove badge"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Available Platforms Tray */}
      {availablePlatforms.length > 0 && (
        <div className="pt-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
            Add More Social Channels
          </label>
          <div className="flex flex-wrap gap-1.5">
            {availablePlatforms.map((key) => {
              const platform = SOCIAL_PLATFORMS[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleAddPlatform(key)}
                  className="px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50/80 hover:bg-white hover:border-zinc-300 text-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-all shadow-2xs"
                >
                  <SocialIcon platform={key} className="w-3 h-3 text-zinc-500" />
                  <span>{platform.name}</span>
                  <Plus className="w-3 h-3 text-zinc-400" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
