'use client';

import React from 'react';
import {
  Video,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Youtube,
  Music,
  Instagram,
} from 'lucide-react';
import { MediaEmbedItem } from './types';

interface MediaEmbedManagerProps {
  media: MediaEmbedItem[];
  onChange: (media: MediaEmbedItem[]) => void;
}

export default function MediaEmbedManager({
  media = [],
  onChange,
}: MediaEmbedManagerProps) {
  const handleAddMedia = (presetPlatform: 'youtube' | 'spotify' | 'instagram' = 'youtube') => {
    const newItem: MediaEmbedItem = {
      id: `media-${Date.now()}`,
      platform: presetPlatform,
      url: '',
      title: presetPlatform === 'spotify' ? 'Listen on Spotify' : 'Featured Video',
      displayFormat: 'inline',
      isActive: true,
    };
    onChange([...media, newItem]);
  };

  const handleUpdate = (index: number, updates: Partial<MediaEmbedItem>) => {
    const copy = [...media];
    copy[index] = { ...copy[index], ...updates };
    onChange(copy);
  };

  const handleRemove = (index: number) => {
    onChange(media.filter((_, i) => i !== index));
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= media.length) return;

    const copy = [...media];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;
    onChange(copy);
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-100 gap-3">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 flex items-center gap-2">
            <Video className="w-4 h-4 text-rose-600" />
            <span>Embedded Media Players</span>
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Embed YouTube videos/Shorts, Spotify tracks/podcasts, and Instagram Reels directly
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleAddMedia('youtube')}
          className="px-3.5 py-2 text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl flex items-center gap-1.5 shadow-sm shadow-blue-500/20 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Media</span>
        </button>
      </div>

      {/* Media Items List */}
      <div className="space-y-4">
        {media.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50">
            <Video className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <h4 className="text-sm font-medium text-zinc-700">No media embeds added yet</h4>
            <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">
              Engage visitors with tutorials, podcast episodes, or showcase videos right on your link tree.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => handleAddMedia('youtube')}
                className="px-3 py-1.5 text-xs font-medium bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 rounded-xl inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <Youtube className="w-3.5 h-3.5 text-red-600" />
                <span>YouTube Video</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddMedia('spotify')}
                className="px-3 py-1.5 text-xs font-medium bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 rounded-xl inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <Music className="w-3.5 h-3.5 text-emerald-600" />
                <span>Spotify Audio</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddMedia('instagram')}
                className="px-3 py-1.5 text-xs font-medium bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 rounded-xl inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <Instagram className="w-3.5 h-3.5 text-purple-600" />
                <span>Instagram Reel</span>
              </button>
            </div>
          </div>
        ) : (
          media.map((item, index) => (
            <div
              key={item.id || index}
              className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/40 hover:bg-zinc-50/80 transition-all space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-zinc-400">
                    #{index + 1}
                  </span>
                  <select
                    value={item.platform}
                    onChange={(e) =>
                      handleUpdate(index, {
                        platform: e.target.value as 'youtube' | 'spotify' | 'instagram' | 'custom',
                      })
                    }
                    className="text-xs font-semibold px-2 py-1 rounded-lg border border-zinc-200 bg-white text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="youtube">YouTube (Video / Shorts)</option>
                    <option value="spotify">Spotify (Track / Podcast)</option>
                    <option value="instagram">Instagram Reel</option>
                    <option value="custom">Generic Embed</option>
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  {/* Reorder Up */}
                  <button
                    type="button"
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 disabled:opacity-30 disabled:pointer-events-none hover:bg-zinc-200/50 transition-colors"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>

                  {/* Reorder Down */}
                  <button
                    type="button"
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === media.length - 1}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 disabled:opacity-30 disabled:pointer-events-none hover:bg-zinc-200/50 transition-colors"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {/* Active Toggle */}
                  <button
                    type="button"
                    onClick={() => handleUpdate(index, { isActive: !item.isActive })}
                    className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                      item.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-zinc-100 text-zinc-400 border-zinc-200'
                    }`}
                  >
                    {item.isActive ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hidden</span>
                      </>
                    )}
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* URL Input */}
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                  Media Destination URL
                </label>
                <input
                  type="text"
                  value={item.url}
                  onChange={(e) => handleUpdate(index, { url: e.target.value })}
                  placeholder={
                    item.platform === 'spotify'
                      ? 'https://open.spotify.com/track/...'
                      : item.platform === 'instagram'
                      ? 'https://www.instagram.com/reel/...'
                      : 'https://www.youtube.com/watch?v=... or /shorts/...'
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                />
              </div>

              {/* Title & Display Format Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                    Card Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={item.title || ''}
                    onChange={(e) => handleUpdate(index, { title: e.target.value })}
                    placeholder="e.g. Watch Our 2026 Masterclass Teaser"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                    Display Format
                  </label>
                  <select
                    value={item.displayFormat}
                    onChange={(e) =>
                      handleUpdate(index, {
                        displayFormat: e.target.value as 'inline' | 'expandable',
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  >
                    <option value="inline">Inline Compact Player (Always Visible)</option>
                    <option value="expandable">Click to Expand Banner (Saves Screen Space)</option>
                  </select>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
