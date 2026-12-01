'use client';

import React, { useState } from 'react';
import { Play, Music, ChevronDown, ChevronUp } from 'lucide-react';
import { MediaEmbedItem } from './types';
import { ThemePreset } from './theme-presets';

interface PublicMediaEmbedProps {
  media: MediaEmbedItem[];
  theme: ThemePreset;
  radiusClass: string;
}

export function parseMediaEmbed(url: string, platformHint?: string): {
  type: 'youtube' | 'spotify' | 'instagram' | 'custom';
  embedUrl: string;
  isVertical?: boolean;
} {
  const cleanUrl = url.trim();

  // YouTube Shorts or Video
  if (/youtu\.?be|youtube\.com/i.test(cleanUrl)) {
    const shortsMatch = cleanUrl.match(/\/shorts\/([a-zA-Z0-9_-]+)/i);
    if (shortsMatch && shortsMatch[1]) {
      return {
        type: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${shortsMatch[1]}`,
        isVertical: true,
      };
    }

    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = cleanUrl.match(regExp);
    const videoId = match && match[2].length === 11 ? match[2] : null;
    if (videoId) {
      return {
        type: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
        isVertical: false,
      };
    }
  }

  // Spotify
  if (/spotify\.com/i.test(cleanUrl)) {
    const spotifyMatch = cleanUrl.match(/open\.spotify\.com\/(track|album|playlist|episode)\/([a-zA-Z0-9]+)/i);
    if (spotifyMatch) {
      return {
        type: 'spotify',
        embedUrl: `https://open.spotify.com/embed/${spotifyMatch[1]}/${spotifyMatch[2]}?utm_source=generator`,
      };
    }
  }

  // Instagram Reel or Post
  if (/instagram\.com\/(reel|p)\//i.test(cleanUrl)) {
    const igMatch = cleanUrl.match(/instagram\.com\/(reel|p)\/([a-zA-Z0-9_-]+)/i);
    if (igMatch) {
      return {
        type: 'instagram',
        embedUrl: `https://www.instagram.com/${igMatch[1]}/${igMatch[2]}/embed`,
        isVertical: true,
      };
    }
  }

  return {
    type: (platformHint as any) || 'custom',
    embedUrl: cleanUrl,
  };
}

export function PublicMediaEmbed({ media, theme, radiusClass }: PublicMediaEmbedProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const activeMedia = media.filter((m) => m.isActive && m.url && m.url.trim().length > 0);
  if (activeMedia.length === 0) return null;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-3 my-2">
      {activeMedia.map((item) => {
        const { type, embedUrl, isVertical } = parseMediaEmbed(item.url, item.platform);
        const isExpandable = item.displayFormat === 'expandable';
        const isExpanded = expandedIds[item.id] || false;

        if (isExpandable && !isExpanded) {
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleExpand(item.id)}
              className={`w-full p-4 ${theme.cardClass} ${radiusClass} flex items-center justify-between gap-3 text-left transition-all hover:opacity-90 cursor-pointer group`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-600 flex items-center justify-center shrink-0">
                  {type === 'spotify' ? (
                    <Music className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Play className="w-5 h-5 fill-current" />
                  )}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-semibold truncate group-hover:text-blue-500 transition-colors">
                    {item.title || (type === 'spotify' ? 'Listen on Spotify' : 'Watch Featured Video')}
                  </h4>
                  <span className="text-[10px] opacity-60 block mt-0.5">
                    Tap to expand and play inline
                  </span>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 opacity-50 shrink-0 group-hover:translate-y-0.5 transition-transform" />
            </button>
          );
        }

        return (
          <div
            key={item.id}
            className={`${theme.cardClass} ${radiusClass} overflow-hidden transition-all shadow-xs`}
          >
            {item.title && (
              <div className="px-3.5 pt-3 pb-2 flex items-center justify-between border-b border-black/5">
                <span className="text-xs font-semibold truncate">{item.title}</span>
                {isExpandable && (
                  <button
                    type="button"
                    onClick={() => toggleExpand(item.id)}
                    className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 hover:bg-black/5 text-[10px] flex items-center gap-0.5"
                  >
                    <span>Collapse</span>
                    <ChevronUp className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            <div className="w-full relative">
              {type === 'spotify' ? (
                <iframe
                  src={embedUrl}
                  width="100%"
                  height="152"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="w-full rounded-b-xl"
                />
              ) : type === 'instagram' ? (
                <div className="w-full flex justify-center bg-black/5 py-2">
                  <iframe
                    src={embedUrl}
                    width="100%"
                    height="460"
                    frameBorder="0"
                    scrolling="no"
                    allowTransparency={true}
                    className="max-w-[340px] w-full"
                  />
                </div>
              ) : (
                <div className={`w-full ${isVertical ? 'aspect-[9/16] max-h-[440px]' : 'aspect-video'}`}>
                  <iframe
                    src={embedUrl}
                    title={item.title || 'Video Player'}
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full"
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
