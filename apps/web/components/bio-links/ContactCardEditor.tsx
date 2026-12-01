'use client';

import React from 'react';
import { Contact, Sparkles, Wand2 } from 'lucide-react';
import { ContactCardConfig } from './types';

interface ContactCardEditorProps {
  config?: ContactCardConfig | null;
  onChange: (config: ContactCardConfig) => void;
  profile?: {
    displayName?: string;
    bio?: string | null;
    avatarUrl?: string | null;
    slug?: string;
  };
}

export default function ContactCardEditor({
  config,
  onChange,
  profile,
}: ContactCardEditorProps) {
  const baseUrl =
    typeof window !== 'undefined'
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://tryinstance.vercel.app').replace(/\/+$/, '');

  const current: ContactCardConfig = {
    enabled: config?.enabled || false,
    headline: config?.headline || 'Direct Contact Card',
    buttonText: config?.buttonText || 'Save Contact to Phone',
    name: config?.name || profile?.displayName || '',
    title: config?.title || '',
    company: config?.company || '',
    phone: config?.phone || '',
    email: config?.email || '',
    website: config?.website || (profile?.slug ? `${baseUrl}/l/${profile.slug}` : ''),
    note: config?.note || 'Saved via Instance Bio Link',
  };

  const handleUpdate = (patch: Partial<ContactCardConfig>) => {
    onChange({ ...current, ...patch });
  };

  const handleAutofill = () => {
    handleUpdate({
      name: profile?.displayName || current.name,
      website: profile?.slug ? `${baseUrl}/l/${profile.slug}` : current.website,
      note: profile?.bio ? profile.bio.slice(0, 120) : current.note,
    });
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-6 shadow-xs space-y-5">
      {/* Header with Enable Switch */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-zinc-900">Digital Contact Card (vCard)</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
              1-Click Save
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Allow mobile visitors to save your direct phone, email, and company details to their phone contacts
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleUpdate({ enabled: !current.enabled })}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${current.enabled ? 'bg-blue-600' : 'bg-zinc-200'
            }`}
          title={current.enabled ? 'Enabled on public page' : 'Disabled on public page'}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${current.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
          />
        </button>
      </div>

      {!current.enabled ? (
        <div className="py-6 px-4 text-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50">
          <Contact className="w-8 h-8 text-zinc-400 mx-auto mb-2 opacity-50" />
          <h4 className="text-sm font-medium text-zinc-700">Contact Card is Currently Inactive</h4>
          <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
            Toggle the switch above to offer a 1-click &quot;Add to Phone Contacts&quot; button for consultants, founders, and creators.
          </p>
        </div>
      ) : (
        <div className="space-y-4 pt-1">
          {/* Quick Autofill Action */}
          {profile?.displayName && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAutofill}
                className="text-[11px] text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50/70 hover:bg-blue-100/70 border border-blue-100 transition-colors cursor-pointer"
              >
                <Wand2 className="w-3 h-3 text-blue-500" />
                <span>Autofill from Profile</span>
              </button>
            </div>
          )}

          {/* Name & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={current.name || ''}
                onChange={(e) => handleUpdate({ name: e.target.value })}
                placeholder="e.g. John Doe"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Job Title / Role
              </label>
              <input
                type="text"
                value={current.title || ''}
                onChange={(e) => handleUpdate({ title: e.target.value })}
                placeholder="e.g. Founder & CEO"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          {/* Company & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Company / Organization
              </label>
              <input
                type="text"
                value={current.company || ''}
                onChange={(e) => handleUpdate({ company: e.target.value })}
                placeholder="e.g. Acme Corp"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Direct Phone / WhatsApp
              </label>
              <input
                type="tel"
                value={current.phone || ''}
                onChange={(e) => handleUpdate({ phone: e.target.value })}
                placeholder="e.g. +1 555 123 4567"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          {/* Email & Website */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Direct Email
              </label>
              <input
                type="email"
                value={current.email || ''}
                onChange={(e) => handleUpdate({ email: e.target.value })}
                placeholder="e.g. hello@company.com"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Website / Link
              </label>
              <input
                type="url"
                value={current.website || ''}
                onChange={(e) => handleUpdate({ website: e.target.value })}
                placeholder="e.g. https://company.com"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          {/* Card Headline & Button Text */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Card Headline
              </label>
              <input
                type="text"
                value={current.headline || ''}
                onChange={(e) => handleUpdate({ headline: e.target.value })}
                placeholder="e.g. Direct Contact Card"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Button CTA Text
              </label>
              <input
                type="text"
                value={current.buttonText || ''}
                onChange={(e) => handleUpdate({ buttonText: e.target.value })}
                placeholder="e.g. Save Contact to Phone"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          {/* Contact Note */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Contact Note (Saved inside the phone contact memo)
            </label>
            <input
              type="text"
              value={current.note || ''}
              onChange={(e) => handleUpdate({ note: e.target.value })}
              placeholder="e.g. Met via Instance bio link"
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
            />
          </div>

          {/* Pro tip helper */}
          <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-blue-900 leading-relaxed">
              When visitors tap <strong>{current.buttonText}</strong> on an iPhone or Android device, their native contacts app will pop up instantly with your name, phone, email, and company pre-filled.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
