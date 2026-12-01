'use client';

import React from 'react';
import { UserCheck, Sparkles, Download, Gift } from 'lucide-react';
import { LeadCaptureConfig } from './types';
import { EmailRoutingSelector } from '../shared/EmailRoutingSelector';

interface LeadCaptureCardEditorProps {
  config?: LeadCaptureConfig | null;
  onChange: (config: LeadCaptureConfig) => void;
}

export default function LeadCaptureCardEditor({
  config,
  onChange,
}: LeadCaptureCardEditorProps) {
  const current: LeadCaptureConfig = {
    enabled: config?.enabled || false,
    headline: config?.headline || 'Get Exclusive Access & Updates',
    description: config?.description || 'Enter your details below to receive our latest resources and direct offers.',
    showName: config?.showName !== undefined ? config.showName : true,
    showEmail: config?.showEmail !== undefined ? config.showEmail : true,
    showPhone: config?.showPhone !== undefined ? config.showPhone : false,
    buttonText: config?.buttonText || 'Join the List',
    successMessage: config?.successMessage || 'Thank you! We have received your details.',
    tag: config?.tag || 'bio-link-lead',
    leadMagnetUrl: config?.leadMagnetUrl || '',
    leadMagnetButtonText: config?.leadMagnetButtonText || 'Download Free Resource',
    targetAudienceListId: config?.targetAudienceListId || null,
    emailConnectorId: config?.emailConnectorId || null,
    targetProviderListId: config?.targetProviderListId || null,
  };

  const handleUpdate = (patch: Partial<LeadCaptureConfig>) => {
    onChange({ ...current, ...patch });
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-6 shadow-xs space-y-5">
      {/* Header with Enable Switch */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-zinc-900">Lead Capture Form</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
              CRM Sync
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Collect names, emails, and WhatsApp numbers directly on your bio page
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleUpdate({ enabled: !current.enabled })}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            current.enabled ? 'bg-emerald-600' : 'bg-zinc-200'
          }`}
          title={current.enabled ? 'Enabled on public page' : 'Disabled on public page'}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
              current.enabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {!current.enabled ? (
        <div className="py-6 px-4 text-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50">
          <UserCheck className="w-8 h-8 text-zinc-400 mx-auto mb-2 opacity-50" />
          <h4 className="text-sm font-medium text-zinc-700">Lead Capture is Currently Inactive</h4>
          <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
            Toggle the switch above to collect subscriber emails or WhatsApp leads straight into your Instance CRM contacts.
          </p>
        </div>
      ) : (
        <div className="space-y-4 pt-1">
          {/* Headline & Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Form Headline
              </label>
              <input
                type="text"
                value={current.headline}
                onChange={(e) => handleUpdate({ headline: e.target.value })}
                placeholder="e.g. Get the 2026 Creator Playbook Free"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs font-medium text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Button Call-to-Action
              </label>
              <input
                type="text"
                value={current.buttonText}
                onChange={(e) => handleUpdate({ buttonText: e.target.value })}
                placeholder="e.g. Send Me the Guide"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs font-medium text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Description / Offer Subtitle
            </label>
            <input
              type="text"
              value={current.description}
              onChange={(e) => handleUpdate({ description: e.target.value })}
              placeholder="e.g. Enter your email below to get the download link instantly"
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Field Selection Toggles */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
              Input Fields to Collect
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-zinc-200 bg-white cursor-pointer hover:border-zinc-300 transition-colors">
                <input
                  type="checkbox"
                  checked={current.showName}
                  onChange={(e) => handleUpdate({ showName: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs font-medium text-zinc-800">First Name</span>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-zinc-200 bg-white cursor-pointer hover:border-zinc-300 transition-colors">
                <input
                  type="checkbox"
                  checked={current.showEmail}
                  onChange={(e) => handleUpdate({ showEmail: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs font-medium text-zinc-800">Email Address</span>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-zinc-200 bg-white cursor-pointer hover:border-zinc-300 transition-colors">
                <input
                  type="checkbox"
                  checked={current.showPhone}
                  onChange={(e) => handleUpdate({ showPhone: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs font-medium text-zinc-800">WhatsApp / Phone</span>
              </label>
            </div>
          </div>

          {/* Success Message & CRM Tag */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Success Message
              </label>
              <input
                type="text"
                value={current.successMessage}
                onChange={(e) => handleUpdate({ successMessage: e.target.value })}
                placeholder="e.g. Check your inbox! Guide is on its way."
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                CRM Lead Tag
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={current.tag}
                  onChange={(e) => handleUpdate({ tag: e.target.value })}
                  placeholder="e.g. bio-link-lead"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <span className="absolute right-2.5 top-2.5 text-[10px] text-zinc-400 font-sans pointer-events-none">
                  tag
                </span>
              </div>
            </div>
          </div>

          {/* Instant Digital Lead Magnet */}
          <div className="p-4 rounded-xl border border-sky-200/80 bg-sky-50/40 space-y-3">
            <div className="flex items-center gap-2 text-sky-950 font-semibold text-xs">
              <Gift className="w-4 h-4 text-sky-600" />
              <span>Instant Digital Lead Magnet (Optional)</span>
            </div>
            <p className="text-[11px] text-sky-800 leading-relaxed">
              Incentivize visitors to subscribe by providing an immediate downloadable asset (PDF guide, checklist, preset, or template link).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-1">
                  File / Download URL
                </label>
                <input
                  type="text"
                  value={current.leadMagnetUrl}
                  onChange={(e) => handleUpdate({ leadMagnetUrl: e.target.value })}
                  placeholder="https://.../guide.pdf or Google Drive link"
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-1">
                  Download Button Label
                </label>
                <input
                  type="text"
                  value={current.leadMagnetButtonText}
                  onChange={(e) => handleUpdate({ leadMagnetButtonText: e.target.value })}
                  placeholder="e.g. Download Playbook (PDF)"
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-800 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>
          </div>

          {/* Email Marketing & Audience Routing */}
          <EmailRoutingSelector
            value={{
              targetAudienceListId: current.targetAudienceListId,
              emailConnectorId: current.emailConnectorId,
              targetProviderListId: current.targetProviderListId,
            }}
            onChange={(patch) => handleUpdate(patch)}
            title="Bio Page Email Routing"
            description="Route bio page subscribers to your chosen local audience list and external email marketing provider."
          />

          {/* CRM Helper Alert */}
          <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl text-[11px] text-emerald-950 flex items-start gap-2 leading-relaxed">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong>Direct CRM Pipeline: </strong>
              Every visitor submission instantly creates a contact in your CRM with tag &quot;
              <span className="font-mono font-bold text-emerald-900">{current.tag || 'bio-link-lead'}</span>
              &quot; and logs a lead conversion event in your bio analytics.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
