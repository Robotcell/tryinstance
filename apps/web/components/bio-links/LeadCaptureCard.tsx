'use client';

import React, { useState } from 'react';
import { CheckCircle2, Loader2, Send, Download } from 'lucide-react';
import { LeadCaptureConfig, PixelConfig } from './types';
import { ThemePreset } from './theme-presets';
import { firePixelConversion } from './PixelScripts';

interface LeadCaptureCardProps {
  config?: LeadCaptureConfig | null;
  slug: string;
  theme: ThemePreset;
  radiusClass: string;
  pixelConfig?: PixelConfig | null;
}

export function LeadCaptureCard({
  config,
  slug,
  theme,
  radiusClass,
  pixelConfig,
}: LeadCaptureCardProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!config || !config.enabled) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (config.showEmail && !email.trim()) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (config.showPhone && !phone.trim()) {
      setErrorMessage('Please enter your phone number.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/bio-links/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          name: config.showName ? name.trim() : undefined,
          email: config.showEmail ? email.trim() : undefined,
          phone: config.showPhone ? phone.trim() : undefined,
          tag: config.tag || 'bio-link-lead',
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to submit form');
      }

      setSubmitted(true);
      firePixelConversion('Lead', pixelConfig, { slug, tag: config.tag });
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`p-4 sm:p-5 ${theme.cardClass} ${radiusClass} relative overflow-hidden transition-all`}
    >
      {submitted ? (
        <div className="py-4 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-500 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold">
            {config.successMessage || 'Thank you! We have received your details.'}
          </h4>
          <p className="text-xs opacity-75">
            {config.leadMagnetUrl ? 'Your free download is ready below:' : 'We will be in touch shortly.'}
          </p>

          {config.leadMagnetUrl && (
            <div className="pt-2">
              <a
                href={config.leadMagnetUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-md bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-95 hover:shadow-lg"
              >
                <Download className="w-4 h-4" />
                <span>{config.leadMagnetButtonText || 'Download Free Resource'}</span>
              </a>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="text-center pb-1">
            <h3 className="text-sm font-bold tracking-tight">
              {config.headline || 'Get Exclusive Access & Updates'}
            </h3>
            {config.description && (
              <p className="text-xs opacity-80 mt-1 leading-relaxed">
                {config.description}
              </p>
            )}
          </div>

          {errorMessage && (
            <p className="text-[11px] text-red-500 font-medium text-center">
              {errorMessage}
            </p>
          )}

          <div className="space-y-2">
            {config.showName && (
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full px-3 py-2 rounded-xl text-xs bg-black/5 border border-black/10 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:opacity-50"
              />
            )}

            {config.showEmail && (
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your Email Address"
                className="w-full px-3 py-2 rounded-xl text-xs bg-black/5 border border-black/10 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:opacity-50"
              />
            )}

            {config.showPhone && (
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="WhatsApp / Phone Number"
                className="w-full px-3 py-2 rounded-xl text-xs bg-black/5 border border-black/10 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:opacity-50"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 px-4 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-opacity disabled:opacity-50 shadow-xs cursor-pointer ${
              theme.accentBadgeClass ? `${theme.accentBadgeClass} hover:opacity-90` : 'bg-black text-white hover:opacity-90'
            }`}
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>{config.buttonText || 'Submit'}</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
