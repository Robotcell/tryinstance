'use client';

import React, { useState, useEffect } from 'react';
import { Tag, X, Check, Copy, Sparkles } from 'lucide-react';

interface UtmBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUrl: string;
  defaultTitle?: string;
  onApply: (finalUrl: string) => void;
}

const PRESETS = [
  { name: 'Instagram Bio', source: 'instagram_bio', medium: 'bio_link' },
  { name: 'TikTok Bio', source: 'tiktok_bio', medium: 'bio_link' },
  { name: 'YouTube Channel', source: 'youtube', medium: 'social_bio' },
  { name: 'WhatsApp Broadcast', source: 'whatsapp', medium: 'chat_share' },
];

export function UtmBuilderModal({
  isOpen,
  onClose,
  currentUrl,
  defaultTitle = '',
  onApply,
}: UtmBuilderModalProps) {
  const [baseUrl, setBaseUrl] = useState('');
  const [source, setSource] = useState('instagram_bio');
  const [medium, setMedium] = useState('bio_link');
  const [campaign, setCampaign] = useState('');
  const [content, setContent] = useState('');
  const [term, setTerm] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    try {
      const urlObj = new URL(currentUrl.startsWith('http') ? currentUrl : `https://${currentUrl || 'example.com'}`);
      setBaseUrl(`${urlObj.origin}${urlObj.pathname}`);

      const sp = urlObj.searchParams;
      setSource(sp.get('utm_source') || 'instagram_bio');
      setMedium(sp.get('utm_medium') || 'bio_link');
      setCampaign(sp.get('utm_campaign') || '');
      setContent(sp.get('utm_content') || (defaultTitle ? defaultTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_') : ''));
      setTerm(sp.get('utm_term') || '');
    } catch {
      setBaseUrl(currentUrl || 'https://');
      setSource('instagram_bio');
      setMedium('bio_link');
      setContent(defaultTitle ? defaultTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_') : '');
    }
  }, [isOpen, currentUrl, defaultTitle]);

  if (!isOpen) return null;

  // Compute final URL
  const generateUrl = (): string => {
    if (!baseUrl || baseUrl === 'https://') return '';
    try {
      const urlObj = new URL(baseUrl.startsWith('http') ? baseUrl : `https://${baseUrl}`);

      if (source.trim()) urlObj.searchParams.set('utm_source', source.trim());
      else urlObj.searchParams.delete('utm_source');

      if (medium.trim()) urlObj.searchParams.set('utm_medium', medium.trim());
      else urlObj.searchParams.delete('utm_medium');

      if (campaign.trim()) urlObj.searchParams.set('utm_campaign', campaign.trim());
      else urlObj.searchParams.delete('utm_campaign');

      if (content.trim()) urlObj.searchParams.set('utm_content', content.trim());
      else urlObj.searchParams.delete('utm_content');

      if (term.trim()) urlObj.searchParams.set('utm_term', term.trim());
      else urlObj.searchParams.delete('utm_term');

      return urlObj.toString();
    } catch {
      return baseUrl;
    }
  };

  const finalUrl = generateUrl();

  const handleApply = () => {
    onApply(finalUrl);
    onClose();
  };

  const handleCopy = () => {
    if (!finalUrl) return;
    navigator.clipboard.writeText(finalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-zinc-200 space-y-5">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900">UTM Campaign Builder</h3>
              <p className="text-xs text-zinc-500">Attach tracking parameters for Google Analytics & CRM</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Presets */}
        <div>
          <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Quick Attribution Presets</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setSource(p.source);
                  setMedium(p.medium);
                }}
                className={`px-2.5 py-1 text-xs rounded-lg border transition-all ${
                  source === p.source && medium === p.medium
                    ? 'bg-blue-50 border-blue-200 text-blue-700 font-semibold'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Form Inputs Grid */}
        <div className="space-y-3">
          {/* Base URL */}
          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
              Destination URL
            </label>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://yourstore.com/product"
              className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* utm_source */}
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                Campaign Source (<span className="font-mono">utm_source</span>)
              </label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="instagram_bio"
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* utm_medium */}
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                Campaign Medium (<span className="font-mono">utm_medium</span>)
              </label>
              <input
                type="text"
                value={medium}
                onChange={(e) => setMedium(e.target.value)}
                placeholder="bio_link"
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* utm_campaign */}
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                Campaign Name (<span className="font-mono">utm_campaign</span>)
              </label>
              <input
                type="text"
                value={campaign}
                onChange={(e) => setCampaign(e.target.value)}
                placeholder="black_friday_2026"
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* utm_content */}
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                Campaign Content (<span className="font-mono">utm_content</span>)
              </label>
              <input
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="header_button"
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Live Preview of Tagged URL */}
        <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
              Generated Tagged URL Preview
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="text-[10px] font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="p-2 rounded-lg bg-white border border-zinc-200/70 text-[11px] font-mono text-zinc-700 break-all select-all">
            {finalUrl || 'Enter a valid URL above...'}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow-sm shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply to Link</span>
          </button>
        </div>
      </div>
    </div>
  );
}
