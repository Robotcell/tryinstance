'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Upload,
  Sparkles,
  Palette,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { BioPageData } from './types';

interface ProfileSettingsCardProps {
  data: BioPageData;
  onChange: (patch: Partial<BioPageData>) => void;
  onUploadImage: (file: File) => Promise<string | null>;
  onSlugValidationChange?: (isValid: boolean) => void;
}

export default function ProfileSettingsCard({
  data,
  onChange,
  onUploadImage,
  onSlugValidationChange,
}: ProfileSettingsCardProps) {
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [slugStatus, setSlugStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'reserved' | 'invalid'>('idle');
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = (data.slug || '').trim();
    if (!s || s.length < 2) {
      setSlugStatus('invalid');
      onSlugValidationChange?.(false);
      return;
    }

    setSlugStatus('checking');
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/bio-links/check-slug?slug=${encodeURIComponent(s)}`);
        if (!res.ok) {
          setSlugStatus('idle');
          return;
        }
        const json = await res.json();
        if (json.available) {
          setSlugStatus('available');
          onSlugValidationChange?.(true);
        } else if (json.reason === 'reserved') {
          setSlugStatus('reserved');
          onSlugValidationChange?.(false);
        } else if (json.reason === 'taken') {
          setSlugStatus('taken');
          onSlugValidationChange?.(false);
        } else {
          setSlugStatus('invalid');
          onSlugValidationChange?.(false);
        }
      } catch {
        setSlugStatus('idle');
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [data.slug, onSlugValidationChange]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url) {
        onChange({ avatarUrl: url });
      }
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCoverUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url) {
        onChange({ coverImage: url, coverType: 'image' });
      }
    } finally {
      setCoverUploading(false);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-6 shadow-xs space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
        <div>
          <h3 className="text-base font-semibold text-zinc-900">Profile & Header</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Configure your brand identity and header visual style
          </p>
        </div>
      </div>

      {/* Slug / Public URL Handle */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
          Public Handle / Slug
        </label>
        <div className="flex items-center rounded-xl border border-zinc-200 bg-zinc-50 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
          <span className="px-3.5 py-2.5 text-xs text-zinc-400 bg-zinc-100/80 border-r border-zinc-200 font-mono">
            tryinstance.vercel.app/l/
          </span>
          <input
            type="text"
            value={data.slug}
            onChange={(e) =>
              onChange({
                slug: e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9_-]/g, ''),
              })
            }
            placeholder="brandname"
            className="flex-1 px-3.5 py-2.5 text-xs text-zinc-800 bg-transparent outline-none font-mono font-medium"
          />
          <div className="pr-3.5 flex items-center">
            {slugStatus === 'checking' && (
              <Loader2 className="w-3.5 h-3.5 text-zinc-400 animate-spin" />
            )}
            {slugStatus === 'available' && (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            )}
            {(slugStatus === 'taken' || slugStatus === 'reserved' || slugStatus === 'invalid') && (
              <AlertCircle className="w-4 h-4 text-rose-500" />
            )}
          </div>
        </div>
        {slugStatus === 'available' && (
          <p className="text-[11px] text-emerald-600 flex items-center gap-1 mt-1.5 font-medium">
            <CheckCircle2 className="w-3 h-3" />
            tryinstance.vercel.app/l/{data.slug} is available!
          </p>
        )}
        {slugStatus === 'taken' && (
          <p className="text-[11px] text-rose-600 flex items-center gap-1 mt-1.5 font-medium">
            <AlertCircle className="w-3 h-3" />
            This username is already taken. Please choose another.
          </p>
        )}
        {slugStatus === 'reserved' && (
          <p className="text-[11px] text-amber-600 flex items-center gap-1 mt-1.5 font-medium">
            <AlertCircle className="w-3 h-3" />
            This username is reserved by the system.
          </p>
        )}
        {slugStatus === 'invalid' && (
          <p className="text-[11px] text-zinc-400 mt-1.5">
            Handle must be at least 2 characters (letters, numbers, dashes, underscores).
          </p>
        )}
      </div>

      {/* Cover Header Options */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-2">
          Cover Banner Style
        </label>
        <div className="grid grid-cols-3 gap-2.5">
          {/* Option: Atmospheric Mesh */}
          <button
            type="button"
            onClick={() => onChange({ coverType: 'mesh' })}
            className={`p-3 rounded-xl border text-left flex flex-col items-center gap-1.5 transition-all ${data.coverType === 'mesh'
                ? 'border-blue-600 bg-blue-50/50 text-blue-900 shadow-xs ring-1 ring-blue-600/20'
                : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
              }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-medium">Ambient Mesh</span>
          </button>

          {/* Option: Solid Color */}
          <button
            type="button"
            onClick={() => onChange({ coverType: 'color' })}
            className={`p-3 rounded-xl border text-left flex flex-col items-center gap-1.5 transition-all ${data.coverType === 'color'
                ? 'border-blue-600 bg-blue-50/50 text-blue-900 shadow-xs ring-1 ring-blue-600/20'
                : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
              }`}
          >
            <Palette className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-medium">Solid Color</span>
          </button>

          {/* Option: Custom Image */}
          <button
            type="button"
            onClick={() => onChange({ coverType: 'image' })}
            className={`p-3 rounded-xl border text-left flex flex-col items-center gap-1.5 transition-all ${data.coverType === 'image'
                ? 'border-blue-600 bg-blue-50/50 text-blue-900 shadow-xs ring-1 ring-blue-600/20'
                : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
              }`}
          >
            <ImageIcon className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-medium">Cover Photo</span>
          </button>
        </div>

        {/* Color Picker Drawer */}
        {data.coverType === 'color' && (
          <div className="mt-3 p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/80 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-700">Cover HEX Color:</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={data.coverColor || '#2f5c50'}
                onChange={(e) => onChange({ coverColor: e.target.value })}
                className="w-8 h-8 rounded-lg cursor-pointer border border-zinc-300 bg-transparent p-0.5"
              />
              <span className="text-xs font-mono text-zinc-600">
                {data.coverColor || '#2f5c50'}
              </span>
            </div>
          </div>
        )}

        {/* Image Upload Drawer */}
        {data.coverType === 'image' && (
          <div className="mt-3 p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {data.coverImage ? (
                <div className="relative w-12 h-8 rounded-lg overflow-hidden border border-zinc-300">
                  <Image
                    src={data.coverImage}
                    alt="Cover"
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
              ) : (
                <ImageIcon className="w-5 h-5 text-zinc-400" />
              )}
              <span className="text-xs text-zinc-600 truncate max-w-[180px]">
                {data.coverImage ? 'Cover image uploaded' : 'No image uploaded'}
              </span>
            </div>
            <input
              type="file"
              ref={coverInputRef}
              onChange={handleCoverChange}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              disabled={coverUploading}
              onClick={() => coverInputRef.current?.click()}
              className="px-3 py-1.5 text-xs font-medium bg-white hover:bg-zinc-100 text-zinc-800 rounded-lg border border-zinc-200 flex items-center gap-1.5 transition-colors"
            >
              {coverUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose Banner</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Avatar Image Uploader */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-2">
          Profile Avatar
        </label>
        <div className="flex items-center gap-4 p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/50">
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-zinc-200 border-2 border-white shadow-xs shrink-0 flex items-center justify-center">
            {data.avatarUrl ? (
              <Image
                src={data.avatarUrl}
                alt="Avatar"
                fill
                className="object-cover"
                sizes="64px"
              />
            ) : (
              <span className="text-xl font-bold text-zinc-500">
                {data.displayName ? data.displayName.slice(0, 1).toUpperCase() : 'I'}
              </span>
            )}
            {avatarUploading && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-medium text-zinc-800">Custom Profile Picture</h4>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Recommended: Square JPG or PNG, at least 256x256px
            </p>
          </div>
          <input
            type="file"
            ref={avatarInputRef}
            onChange={handleAvatarChange}
            accept="image/*"
            className="hidden"
          />
          <button
            type="button"
            disabled={avatarUploading}
            onClick={() => avatarInputRef.current?.click()}
            className="px-3.5 py-2 text-xs font-medium bg-white hover:bg-zinc-100 text-zinc-800 rounded-xl border border-zinc-200 flex items-center gap-1.5 shadow-2xs transition-colors shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
          </button>
        </div>
      </div>

      {/* Display Name & Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
            Display Name
          </label>
          <input
            type="text"
            value={data.displayName}
            onChange={(e) => onChange({ displayName: e.target.value })}
            placeholder="Aura Studio"
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
            Location (Optional)
          </label>
          <input
            type="text"
            value={data.location || ''}
            onChange={(e) => onChange({ location: e.target.value })}
            placeholder="New York, NY"
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Bio / Tagline */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600">
            Bio & Tagline
          </label>
          <span className="text-[11px] text-zinc-400 font-mono">
            {(data.bio || '').length} / 200
          </span>
        </div>
        <textarea
          rows={3}
          maxLength={200}
          value={data.bio || ''}
          onChange={(e) => onChange({ bio: e.target.value })}
          placeholder="Brief description of your brand, current offers, or social presence..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>
    </div>
  );
}
