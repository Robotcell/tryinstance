'use client';

import React, { useState } from 'react';
import { UserPlus, Check, Phone, Mail, Building, Globe } from 'lucide-react';
import { ContactCardConfig } from './types';
import { ThemePreset } from './theme-presets';
import { downloadVCard } from './vcard-helper';

interface PublicContactCardProps {
  config?: ContactCardConfig | null;
  slug: string;
  theme: ThemePreset;
  radiusClass: string;
  isPreview?: boolean;
}

export function PublicContactCard({
  config,
  slug,
  theme,
  radiusClass,
  isPreview = false,
}: PublicContactCardProps) {
  const [downloaded, setDownloaded] = useState(false);

  if (!config || !config.enabled) {
    return null;
  }

  const handleDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isPreview) {
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2000);
      return;
    }

    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL || 'https://tryinstance.vercel.app');
      downloadVCard(config, `${origin}/l/${slug}`);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    } catch (err) {
      console.error('Failed to download vCard:', err);
    }
  };

  const displayName = config.name?.trim() || 'Contact Card';
  const subtitleParts = [config.title?.trim(), config.company?.trim()].filter(Boolean);
  const subtitle = subtitleParts.join(' • ');

  return (
    <div
      className={`relative w-full p-4 transition-all text-left ${theme.cardClass} ${radiusClass}`}
    >
      {/* Top Header Label */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/5 text-[10px] font-semibold tracking-wide uppercase opacity-75">
          <UserPlus className="w-3 h-3 text-blue-500" />
          <span>{config.headline || 'Digital Contact Card'}</span>
        </div>
      </div>

      {/* Main Info */}
      <div className="space-y-1 mb-3">
        <h3 className="text-sm font-bold tracking-tight leading-snug">
          {displayName}
        </h3>
        {subtitle && (
          <p className="text-xs opacity-80 flex items-center gap-1.5">
            {config.company && <Building className="w-3 h-3 opacity-60 shrink-0" />}
            <span>{subtitle}</span>
          </p>
        )}
      </div>

      {/* Quick Info Badges */}
      <div className="flex flex-wrap gap-2 text-[11px] opacity-75 mb-3.5">
        {config.phone && (
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/5 border border-black/5">
            <Phone className="w-3 h-3 opacity-70" />
            <span>{config.phone}</span>
          </div>
        )}
        {config.email && (
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/5 border border-black/5">
            <Mail className="w-3 h-3 opacity-70" />
            <span>{config.email}</span>
          </div>
        )}
        {config.website && (
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/5 border border-black/5">
            <Globe className="w-3 h-3 opacity-70" />
            <span className="truncate max-w-[120px]">{config.website.replace(/^https?:\/\//, '')}</span>
          </div>
        )}
      </div>

      {/* 1-Click Action Button */}
      <button
        type="button"
        onClick={handleDownload}
        className={`w-full py-2.5 px-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.98] ${
          downloaded
            ? 'bg-emerald-600 text-white'
            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white'
        }`}
      >
        {downloaded ? (
          <>
            <Check className="w-3.5 h-3.5 animate-in zoom-in-75 duration-150" />
            <span>Saved to Contacts</span>
          </>
        ) : (
          <>
            <UserPlus className="w-3.5 h-3.5" />
            <span>{config.buttonText || 'Save Contact to Phone'}</span>
          </>
        )}
      </button>
    </div>
  );
}
