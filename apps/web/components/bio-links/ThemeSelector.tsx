'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { THEME_PRESETS } from './theme-presets';
import { BioPageData } from './types';

interface ThemeSelectorProps {
  data: BioPageData;
  onChange: (patch: Partial<BioPageData>) => void;
}

export default function ThemeSelector({ data, onChange }: ThemeSelectorProps) {
  const currentPresetId = data.themePreset || 'instance-mesh';
  const currentRadius = data.themeConfig?.buttonRadius || 'rounded-2xl';
  const currentStyle = data.themeConfig?.buttonStyle || 'solid';

  const handleSelectPreset = (presetId: string) => {
    onChange({ themePreset: presetId });
  };

  const handleSelectRadius = (radius: 'rounded-md' | 'rounded-2xl' | 'rounded-full') => {
    onChange({
      themeConfig: {
        ...(data.themeConfig || {}),
        buttonRadius: radius,
      },
    });
  };

  const handleSelectStyle = (style: 'solid' | 'outline' | 'pop-3d' | 'glass') => {
    onChange({
      themeConfig: {
        ...(data.themeConfig || {}),
        buttonStyle: style,
      },
    });
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-6 shadow-xs space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
        <div>
          <h3 className="text-base font-semibold text-zinc-900">Theme & Style Presets</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Select a tailored aesthetic matching Instance's design language
          </p>
        </div>
      </div>

      {/* Theme Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {Object.values(THEME_PRESETS).map((preset) => {
          const isSelected = currentPresetId === preset.id;

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden group flex flex-col justify-between h-36 ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/20 ring-2 ring-blue-600/20 shadow-xs'
                  : 'border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-2xs'
              }`}
            >
              {/* Visual Mini Mockup */}
              <div
                className="w-full h-16 rounded-xl p-2 flex flex-col justify-center items-center gap-1.5 overflow-hidden border border-black/5"
                style={{ backgroundColor: preset.previewBg }}
              >
                <div
                  className="w-16 h-3 rounded-md shadow-2xs"
                  style={{ backgroundColor: preset.previewCard }}
                />
                <div
                  className="w-20 h-3 rounded-md shadow-2xs"
                  style={{ backgroundColor: preset.previewCard }}
                />
              </div>

              {/* Title & Check */}
              <div className="flex items-center justify-between pt-2">
                <div>
                  <h4 className="text-xs font-semibold text-zinc-900">{preset.name}</h4>
                  <p className="text-[10px] text-zinc-400 truncate max-w-[150px]">
                    {preset.description}
                  </p>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Button Geometry / Corner Radius */}
      <div className="pt-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-2">
          Button Corner Geometry
        </label>
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => handleSelectRadius('rounded-md')}
            className={`p-3 border text-center transition-all ${
              currentRadius === 'rounded-md'
                ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold ring-1 ring-blue-600/20'
                : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
            } rounded-md`}
          >
            <span className="text-xs">Sharp (6px)</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectRadius('rounded-2xl')}
            className={`p-3 border text-center transition-all ${
              currentRadius === 'rounded-2xl'
                ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold ring-1 ring-blue-600/20'
                : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
            } rounded-2xl`}
          >
            <span className="text-xs">Modern (16px)</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectRadius('rounded-full')}
            className={`p-3 border text-center transition-all ${
              currentRadius === 'rounded-full'
                ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold ring-1 ring-blue-600/20'
                : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
            } rounded-full`}
          >
            <span className="text-xs">Full Pill</span>
          </button>
        </div>
      </div>

      {/* Button Surface Finish (3D Pop, Glass, Outline, Solid) */}
      <div className="pt-2 border-t border-zinc-100">
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-2">
          Button Surface Finish
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => handleSelectStyle('solid')}
            className={`p-3 border text-center transition-all rounded-xl cursor-pointer ${
              currentStyle === 'solid'
                ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold ring-1 ring-blue-600/20 shadow-2xs'
                : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
            }`}
          >
            <div className="w-full h-4 rounded bg-zinc-800 mb-1.5 mx-auto" />
            <span className="text-xs">Solid Fill</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectStyle('outline')}
            className={`p-3 border text-center transition-all rounded-xl cursor-pointer ${
              currentStyle === 'outline'
                ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold ring-1 ring-blue-600/20 shadow-2xs'
                : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
            }`}
          >
            <div className="w-full h-4 rounded border-2 border-zinc-800 mb-1.5 mx-auto" />
            <span className="text-xs">Outline</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectStyle('pop-3d')}
            className={`p-3 border text-center transition-all rounded-xl cursor-pointer ${
              currentStyle === 'pop-3d'
                ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold ring-1 ring-blue-600/20 shadow-2xs'
                : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
            }`}
          >
            <div className="w-full h-4 rounded bg-zinc-800 shadow-[2px_2px_0px_#000000] mb-1.5 mx-auto" />
            <span className="text-xs">3D Pop</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectStyle('glass')}
            className={`p-3 border text-center transition-all rounded-xl cursor-pointer ${
              currentStyle === 'glass'
                ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold ring-1 ring-blue-600/20 shadow-2xs'
                : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
            }`}
          >
            <div className="w-full h-4 rounded bg-zinc-400/40 backdrop-blur-xs border border-zinc-400/50 mb-1.5 mx-auto" />
            <span className="text-xs">Glass</span>
          </button>
        </div>
      </div>
    </div>
  );
}
