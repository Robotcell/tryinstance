'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Link2,
  MousePointerClick,
  MessageCircle,
  Tag,
} from 'lucide-react';
import { LinkCardData } from './types';
import { SchedulingEditor } from './SchedulingEditor';
import { GatedLinkEditor } from './GatedLinkEditor';
import { UtmBuilderModal } from './UtmBuilderModal';

interface CustomLinksManagerProps {
  links: LinkCardData[];
  onChange: (links: LinkCardData[]) => void;
  onUploadImage: (file: File) => Promise<string | null>;
  categoryTabs?: string[];
}

export default function CustomLinksManager({
  links = [],
  onChange,
  onUploadImage,
  categoryTabs = [],
}: CustomLinksManagerProps) {
  const [utmModalIndex, setUtmModalIndex] = useState<number | null>(null);

  const handleAddLink = () => {
    const newLink: LinkCardData = {
      title: 'New Link',
      subtitle: '',
      url: 'https://',
      linkType: 'standard',
      order: links.length,
      isActive: true,
      clicksCount: 0,
    };
    onChange([...links, newLink]);
  };

  const handleAddDmTrigger = () => {
    const newDmLink: LinkCardData = {
      title: 'Send DM to Buy (VIP Offer)',
      subtitle: 'Tap to open Instagram DM with promo code pre-filled',
      url: 'https://ig.me/m/?text=VIP%20BUNDLE',
      linkType: 'dm_trigger',
      dmChannel: 'instagram',
      dmKeyword: 'VIP BUNDLE',
      badgeText: 'Instant DM',
      order: links.length,
      isActive: true,
      clicksCount: 0,
    };
    onChange([...links, newDmLink]);
  };

  const handleUpdate = (index: number, patch: Partial<LinkCardData>) => {
    const copy = [...links];
    copy[index] = { ...copy[index], ...patch };
    onChange(copy);
  };

  const handleRemove = (index: number) => {
    const updated = links
      .filter((_, idx) => idx !== index)
      .map((l, idx) => ({ ...l, order: idx }));
    onChange(updated);
  };

  const handleMove = (fromIndex: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= links.length) return;

    const copy = [...links];
    const temp = copy[fromIndex];
    copy[fromIndex] = copy[toIndex];
    copy[toIndex] = temp;

    const reordered = copy.map((l, idx) => ({ ...l, order: idx }));
    onChange(reordered);
  };

  const handleIconUpload = async (index: number, file: File) => {
    const url = await onUploadImage(file);
    if (url) {
      handleUpdate(index, { iconUrl: url });
    }
  };

  const handleDmConfigChange = (
    index: number,
    channel: 'instagram' | 'whatsapp',
    handleOrPhone: string,
    keyword: string
  ) => {
    const cleanValue = handleOrPhone.replace(/^@/, '').trim();
    const encodedKeyword = encodeURIComponent(keyword || '');
    const newUrl =
      channel === 'instagram'
        ? `https://ig.me/m/${cleanValue || ''}?text=${encodedKeyword}`
        : `https://wa.me/${cleanValue.replace(/[^\d]/g, '')}?text=${encodedKeyword}`;

    handleUpdate(index, {
      dmChannel: channel,
      dmKeyword: keyword,
      url: newUrl,
    });
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-100 gap-3">
        <div>
          <h3 className="text-base font-semibold text-zinc-900">Custom Links & DM Triggers</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Add standard website destinations or interactive DM-to-Buy automation triggers
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddDmTrigger}
            className="px-3 py-2 text-xs font-semibold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl flex items-center gap-1.5 shadow-xs transition-all"
            title="Add a link that opens Instagram Direct or WhatsApp with a pre-filled trigger keyword"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Add DM Trigger</span>
          </button>
          <button
            type="button"
            onClick={handleAddLink}
            className="px-3.5 py-2 text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl flex items-center gap-1.5 shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Link</span>
          </button>
        </div>
      </div>

      {/* Links List */}
      <div className="space-y-4">
        {links.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50">
            <Link2 className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <h4 className="text-sm font-medium text-zinc-700">No links added yet</h4>
            <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">
              Create your first link card or DM trigger to direct your audience to offers, sales, or promotions.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleAddDmTrigger}
                className="px-3.5 py-2 text-xs font-semibold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl inline-flex items-center gap-1.5 shadow-xs transition-all"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Create DM Trigger</span>
              </button>
              <button
                type="button"
                onClick={handleAddLink}
                className="px-4 py-2 text-xs font-semibold bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 rounded-xl inline-flex items-center gap-1.5 shadow-2xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Standard Link</span>
              </button>
            </div>
          </div>
        ) : (
          links.map((link, index) => {
            const isDmTrigger = link.linkType === 'dm_trigger';
            // Extract handle or phone from existing URL if possible
            const extractedHandle =
              link.dmChannel === 'instagram'
                ? link.url.match(/ig\.me\/m\/([^/?]+)/)?.[1] || ''
                : link.url.match(/wa\.me\/([^/?]+)/)?.[1] || '';

            return (
              <div
                key={link.id || index}
                className={`p-4 rounded-2xl border transition-all space-y-3 ${
                  isDmTrigger
                    ? 'border-purple-200/80 bg-gradient-to-b from-purple-50/30 via-white to-white shadow-2xs hover:border-purple-300'
                    : 'border-zinc-200 bg-white shadow-2xs hover:border-zinc-300'
                }`}
              >
                {/* Header Row: Move, Status, Title, Actions */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Move buttons */}
                    <div className="flex flex-col gap-0.5 text-zinc-400">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMove(index, 'up')}
                        className="hover:text-zinc-700 disabled:opacity-20 text-[10px] leading-none"
                        title="Move up"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        disabled={index === links.length - 1}
                        onClick={() => handleMove(index, 'down')}
                        className="hover:text-zinc-700 disabled:opacity-20 text-[10px] leading-none"
                        title="Move down"
                      >
                        ▼
                      </button>
                    </div>

                    <span className="text-xs font-bold text-zinc-400 font-mono">
                      #{index + 1}
                    </span>

                    {/* Link Type Badge / Switcher */}
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdate(index, {
                          linkType: isDmTrigger ? 'standard' : 'dm_trigger',
                          dmChannel: isDmTrigger ? undefined : 'instagram',
                          dmKeyword: isDmTrigger ? undefined : 'VIP BUNDLE',
                        })
                      }
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold transition-all border ${
                        isDmTrigger
                          ? 'bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200'
                          : 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-zinc-200'
                      }`}
                      title="Click to toggle between Standard Link and DM-to-Buy Automation Trigger"
                    >
                      {isDmTrigger ? '⚡ DM Trigger Link' : '🔗 Standard Link'}
                    </button>

                    {/* Denormalized Clicks metric */}
                    {link.clicksCount !== undefined && link.clicksCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">
                        <MousePointerClick className="w-3 h-3" />
                        <span>{link.clicksCount} clicks</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Active Switch */}
                    <button
                      type="button"
                      onClick={() => handleUpdate(index, { isActive: !link.isActive })}
                      className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                        link.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-zinc-100 text-zinc-400 border-zinc-200'
                      }`}
                      title={link.isActive ? 'Active on public page' : 'Hidden from public page'}
                    >
                      {link.isActive ? (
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
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete link"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* DM Trigger Controls Row (if DM Trigger) */}
                {isDmTrigger && (
                  <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-purple-900 uppercase tracking-wider mb-1">
                          Channel
                        </label>
                        <select
                          value={link.dmChannel || 'instagram'}
                          onChange={(e) => {
                            const newCh = e.target.value as 'instagram' | 'whatsapp';
                            handleDmConfigChange(
                              index,
                              newCh,
                              extractedHandle,
                              link.dmKeyword || 'VIP BUNDLE'
                            );
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 text-xs bg-white font-medium text-zinc-800 focus:outline-none focus:ring-1 focus:ring-purple-500"
                        >
                          <option value="instagram">Instagram Direct (ig.me)</option>
                          <option value="whatsapp">WhatsApp (wa.me)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-purple-900 uppercase tracking-wider mb-1">
                          {link.dmChannel === 'whatsapp' ? 'Phone Number' : 'Instagram Username'}
                        </label>
                        <input
                          type="text"
                          value={extractedHandle}
                          onChange={(e) => {
                            handleDmConfigChange(
                              index,
                              link.dmChannel || 'instagram',
                              e.target.value,
                              link.dmKeyword || 'VIP BUNDLE'
                            );
                          }}
                          placeholder={link.dmChannel === 'whatsapp' ? '+1234567890' : '@yourbrand'}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 text-xs bg-white text-zinc-800 focus:outline-none focus:ring-1 focus:ring-purple-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-purple-900 uppercase tracking-wider mb-1">
                          Pre-Filled Trigger Keyword
                        </label>
                        <input
                          type="text"
                          value={link.dmKeyword || ''}
                          onChange={(e) => {
                            handleDmConfigChange(
                              index,
                              link.dmChannel || 'instagram',
                              extractedHandle,
                              e.target.value
                            );
                          }}
                          placeholder="e.g. VIP BUNDLE or COUPON"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 text-xs bg-white text-zinc-800 font-mono font-medium focus:outline-none focus:ring-1 focus:ring-purple-500"
                        />
                      </div>
                    </div>

                    {/* Educational Automation Guide */}
                    <div className="pt-1.5 border-t border-purple-100 flex items-start gap-2 text-[11px] text-purple-900/90 leading-relaxed">
                      <span className="text-sm shrink-0">💡</span>
                      <div>
                        <strong className="font-semibold text-purple-950">How to automate: </strong>
                        When visitors click this button, Instagram or WhatsApp opens with &quot;
                        <span className="font-mono font-bold text-purple-950">
                          {link.dmKeyword || 'VIP BUNDLE'}
                        </span>
                        &quot; ready to send. In Instance, go to <strong>Dashboard &rarr; Automations</strong> and set up a rule listening for keyword &quot;
                        <span className="font-mono font-bold text-purple-950">
                          {link.dmKeyword || 'VIP BUNDLE'}
                        </span>
                        &quot; to automatically reply with your discount code, product link, or checkout page!
                      </div>
                    </div>
                  </div>
                )}

                {/* Content Inputs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
                  {/* Thumbnail Column (3 cols) */}
                  <div className="sm:col-span-3 flex flex-col items-center justify-center p-2 rounded-xl border border-zinc-200 bg-zinc-50/50 text-center">
                    <div className="relative w-11 h-11 rounded-full overflow-hidden bg-white border border-zinc-200 flex items-center justify-center mb-1.5 shadow-2xs">
                      {link.iconUrl ? (
                        <Image
                          src={link.iconUrl}
                          alt="Thumbnail"
                          fill
                          className="object-cover"
                          sizes="44px"
                        />
                      ) : isDmTrigger ? (
                        <MessageCircle className="w-5 h-5 text-purple-600" />
                      ) : (
                        <span className="text-[10px] text-zinc-400 font-medium">None</span>
                      )}
                    </div>
                    <label className="text-[10px] font-medium text-blue-600 hover:underline cursor-pointer">
                      {link.iconUrl ? 'Change Icon' : '+ Add Icon'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleIconUpload(index, file);
                        }}
                      />
                    </label>
                    {link.iconUrl && (
                      <button
                        type="button"
                        onClick={() => handleUpdate(index, { iconUrl: undefined })}
                        className="text-[10px] font-medium text-rose-500 hover:underline mt-0.5"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {/* Title & Subtitle Column (5 cols) */}
                  <div className="sm:col-span-5 space-y-2">
                    <div>
                      <input
                        type="text"
                        value={link.title}
                        onChange={(e) => handleUpdate(index, { title: e.target.value })}
                        placeholder="Link Title (e.g. Shop New Collection)"
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={link.subtitle || ''}
                        onChange={(e) => handleUpdate(index, { subtitle: e.target.value })}
                        placeholder="Subtitle (e.g. 15% discount today)"
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* URL & Badge Column (4 cols) */}
                  <div className="sm:col-span-4 space-y-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={link.url}
                          onChange={(e) => handleUpdate(index, { url: e.target.value })}
                          placeholder="https://yourstore.com"
                          className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-800 font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => setUtmModalIndex(index)}
                          className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold transition-colors flex items-center gap-1 shrink-0 ${
                            link.url.includes('utm_')
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-zinc-100'
                          }`}
                          title="Build UTM tracking parameters"
                        >
                          <Tag className="w-3 h-3" />
                          <span>UTM</span>
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={link.badgeText || ''}
                        onChange={(e) => handleUpdate(index, { badgeText: e.target.value })}
                        placeholder="Badge (e.g. Featured)"
                        className="flex-1 px-3 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-600 focus:outline-none focus:ring-1 focus:ring-blue-500 min-w-0"
                      />
                      {categoryTabs.length > 0 && (
                        <select
                          value={link.category || ''}
                          onChange={(e) => handleUpdate(index, { category: e.target.value || null })}
                          className="px-2 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-700 bg-white focus:outline-none focus:ring-1 focus:ring-purple-500 shrink-0 font-medium"
                          title="Assign to Category Tab"
                        >
                          <option value="">Tab: All</option>
                          {categoryTabs
                            .filter((t) => t.toLowerCase() !== 'all')
                            .map((t) => (
                              <option key={t} value={t}>
                                Tab: {t}
                              </option>
                            ))}
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                {/* Scheduling & Countdown Timer */}
                <SchedulingEditor
                  startDate={link.startDate}
                  endDate={link.endDate}
                  showCountdown={link.showCountdown}
                  expirationAction={link.expirationAction}
                  redirectUrl={link.redirectUrl}
                  onChange={(updates) => handleUpdate(index, updates)}
                />

                {/* Gated & Passcode-Protected Links */}
                <GatedLinkEditor
                  isGated={link.isGated}
                  gateType={link.gateType}
                  passcode={link.passcode}
                  gateHint={link.gateHint}
                  badgeText={link.badgeText}
                  onChange={(updates) => handleUpdate(index, updates)}
                />
              </div>
            );
          })
        )}
      </div>

      {/* UTM Parameter Builder Modal */}
      {utmModalIndex !== null && links[utmModalIndex] && (
        <UtmBuilderModal
          isOpen={true}
          onClose={() => setUtmModalIndex(null)}
          currentUrl={links[utmModalIndex].url}
          defaultTitle={links[utmModalIndex].title}
          onApply={(finalUrl) => {
            handleUpdate(utmModalIndex, { url: finalUrl });
            setUtmModalIndex(null);
          }}
        />
      )}
    </div>
  );
}
