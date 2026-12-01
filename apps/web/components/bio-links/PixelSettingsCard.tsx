'use client';

import React from 'react';
import { Target, Activity } from 'lucide-react';
import { PixelConfig } from './types';

interface PixelSettingsCardProps {
  config?: PixelConfig | null;
  onChange: (config: PixelConfig) => void;
}

export default function PixelSettingsCard({
  config,
  onChange,
}: PixelSettingsCardProps) {
  const current: PixelConfig = config || {
    metaPixelId: '',
    tiktokPixelId: '',
    googleAnalyticsId: '',
    trackPageView: true,
    trackLead: true,
    trackCheckout: true,
  };

  const sanitizeInput = (val: string) => val.replace(/[^a-zA-Z0-9_-]/g, '');

  const handleUpdate = (patch: Partial<PixelConfig>) => {
    onChange({ ...current, ...patch });
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-100 gap-3">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 flex items-center gap-2">
            <Target className="w-4 h-4 text-purple-600" />
            <span>Tracking & Ad Pixels</span>
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Retarget visitors and measure campaign ROI with Meta, TikTok, and Google Analytics
          </p>
        </div>
      </div>

      {/* Pixel IDs Inputs */}
      <div className="space-y-4">
        {/* Meta Pixel */}
        <div className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/50 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-800 flex items-center gap-1.5">
              <span>Meta Pixel ID (Facebook / Instagram Ads)</span>
            </label>
            <span className="text-[10px] text-zinc-400 font-mono">fbq</span>
          </div>
          <input
            type="text"
            value={current.metaPixelId || ''}
            onChange={(e) => handleUpdate({ metaPixelId: sanitizeInput(e.target.value) })}
            placeholder="e.g. 123456789012345"
            className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
          />
          <p className="text-[10px] text-zinc-400">
            Find this in Meta Events Manager &rarr; Data Sources &rarr; Pixel ID
          </p>

          {/* Server-Side Meta CAPI Controls */}
          {current.metaPixelId && (
            <div className="pt-2.5 border-t border-zinc-200/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-zinc-800 block">
                    Server-Side Conversions API (CAPI)
                  </span>
                  <span className="text-[10px] text-zinc-500 block">
                    Bypasses iOS Safari and Instagram browser ad-blockers by firing events from Instance servers
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={current.enableCapi !== false}
                    onChange={(e) => handleUpdate({ enableCapi: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-zinc-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>

              {current.enableCapi !== false && (
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-1">
                    Meta Conversions API Access Token (Optional)
                  </label>
                  <input
                    type="password"
                    value={current.metaAccessToken || ''}
                    onChange={(e) => handleUpdate({ metaAccessToken: e.target.value })}
                    placeholder="EAAG... (Leave empty to use workspace default)"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white placeholder:text-zinc-400"
                  />
                  <p className="text-[10px] text-zinc-400 mt-1">
                    Generate this in Meta Events Manager &rarr; Settings &rarr; Conversions API &rarr; Generate access token
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* TikTok Pixel */}
        <div className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/50 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-800 flex items-center gap-1.5">
              <span>TikTok Pixel ID</span>
            </label>
            <span className="text-[10px] text-zinc-400 font-mono">ttq</span>
          </div>
          <input
            type="text"
            value={current.tiktokPixelId || ''}
            onChange={(e) => handleUpdate({ tiktokPixelId: sanitizeInput(e.target.value) })}
            placeholder="e.g. C12345ABCDE67890"
            className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
          />
          <p className="text-[10px] text-zinc-400">
            Find this in TikTok Ads Manager &rarr; Assets &rarr; Events &rarr; Web Events
          </p>
        </div>

        {/* Google Analytics GA4 */}
        <div className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/50 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-800 flex items-center gap-1.5">
              <span>Google Analytics 4 (GA4 Measurement ID)</span>
            </label>
            <span className="text-[10px] text-zinc-400 font-mono">gtag</span>
          </div>
          <input
            type="text"
            value={current.googleAnalyticsId || ''}
            onChange={(e) => handleUpdate({ googleAnalyticsId: sanitizeInput(e.target.value) })}
            placeholder="e.g. G-XXXXXXXXXX"
            className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
          />
          <p className="text-[10px] text-zinc-400">
            Find this in Google Analytics Admin &rarr; Data Streams &rarr; Measurement ID
          </p>
        </div>
      </div>

      {/* Conversion Event Triggers */}
      <div className="space-y-3 pt-2 border-t border-zinc-100">
        <h4 className="text-xs font-bold text-zinc-700 uppercase tracking-wider flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-zinc-400" />
          <span>Automatic Conversion Event Triggers</span>
        </h4>

        {/* PageView */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50/70 border border-zinc-200/60">
          <div>
            <span className="text-xs font-semibold text-zinc-800 block">Fire PageView on initial load</span>
            <span className="text-[10px] text-zinc-500 block">Logs page view when visitors open your bio link</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={current.trackPageView !== false}
              onChange={(e) => handleUpdate({ trackPageView: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-8 h-4 bg-zinc-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        {/* Lead */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50/70 border border-zinc-200/60">
          <div>
            <span className="text-xs font-semibold text-zinc-800 block">Fire Lead on micro-form submission</span>
            <span className="text-[10px] text-zinc-500 block">Fires &quot;Lead&quot; / &quot;SubmitForm&quot; when visitors submit lead capture form</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={current.trackLead !== false}
              onChange={(e) => handleUpdate({ trackLead: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-8 h-4 bg-zinc-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        {/* InitiateCheckout */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50/70 border border-zinc-200/60">
          <div>
            <span className="text-xs font-semibold text-zinc-800 block">Fire InitiateCheckout on product clicks</span>
            <span className="text-[10px] text-zinc-500 block">Fires when visitors click product buy buttons or payment links</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={current.trackCheckout !== false}
              onChange={(e) => handleUpdate({ trackCheckout: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-8 h-4 bg-zinc-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>
    </div>
  );
}
