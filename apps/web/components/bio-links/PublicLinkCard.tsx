'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { MessageCircle, Lock, Unlock, Key, Mail, CheckCircle2, X } from 'lucide-react';
import { LinkCardData } from './types';
import { ThemePreset } from './theme-presets';
import { CountdownTimer, useCountdown } from './CountdownTimer';

interface PublicLinkCardProps {
  link: LinkCardData;
  slug: string;
  theme: ThemePreset;
  radiusClass: string;
  isPreview?: boolean;
  onPreviewClick?: (url: string) => void;
}

export function PublicLinkCard({
  link,
  slug,
  theme,
  radiusClass,
  isPreview = false,
  onPreviewClick,
}: PublicLinkCardProps) {
  const isDmTrigger = link.linkType === 'dm_trigger';
  const { isExpired } = useCountdown(link.endDate);

  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [showUnlockModal, setShowUnlockModal] = useState<boolean>(false);
  const [gateInput, setGateInput] = useState<string>('');
  const [gateError, setGateError] = useState<string>('');
  const [isUnlocking, setIsUnlocking] = useState<boolean>(false);
  const [unlockSuccess, setUnlockSuccess] = useState<boolean>(false);

  const isUpcoming = Boolean(
    link.startDate && new Date(link.startDate).getTime() > Date.now()
  );

  // If upcoming: hide on public page; in studio preview show with indicator
  if (isUpcoming && !isPreview) {
    return null;
  }

  // If expired and action is 'hide': omit from public
  if (isExpired && link.endDate && link.expirationAction === 'hide' && !isPreview) {
    return null;
  }

  const isDisabled = isExpired && Boolean(link.endDate) && link.expirationAction === 'disabled';
  const effectiveUrl =
    isExpired && link.expirationAction === 'redirect' && link.redirectUrl
      ? link.redirectUrl
      : link.url;

  const fireTrackingBeacon = () => {
    try {
      const isInstagramBrowser =
        typeof navigator !== 'undefined' &&
        /Instagram|FBAN|FBAV/i.test(navigator.userAgent);
      const isMobile =
        typeof navigator !== 'undefined' &&
        /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

      const deviceType = isInstagramBrowser
        ? 'Instagram Browser'
        : isMobile
        ? 'Mobile'
        : 'Desktop';

      const eventType = isDmTrigger ? 'dm_trigger_click' : 'click';

      const payload = JSON.stringify({
        slug,
        type: eventType,
        linkId: link.id,
        targetUrl: effectiveUrl,
        platform: link.dmChannel || undefined,
        referrer: typeof document !== 'undefined' ? document.referrer || 'Direct' : 'Direct',
        deviceType,
      });

      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon('/api/bio-links/track', blob);
      } else {
        fetch('/api/bio-links/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Ignore beacon failures so visitor navigation is never blocked
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isDisabled) {
      e.preventDefault();
      return;
    }

    // If link is gated and not yet unlocked, intercept click and open unlock modal
    if (link.isGated && !isUnlocked) {
      e.preventDefault();
      setGateError('');
      setGateInput('');
      setShowUnlockModal(true);
      return;
    }

    if (isPreview && onPreviewClick) {
      e.preventDefault();
      onPreviewClick(effectiveUrl);
      return;
    }

    fireTrackingBeacon();
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError('');

    if (link.gateType === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!gateInput.trim() || !emailRegex.test(gateInput.trim())) {
        setGateError('Please enter a valid email address.');
        return;
      }

      setIsUnlocking(true);
      try {
        await fetch('/api/bio-links/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug,
            email: gateInput.trim(),
            tag: 'gated-link-unlock',
          }),
        });
      } catch {
        // Ignore network error on lead capture to allow unlock
      }
      setIsUnlocking(false);
      setUnlockSuccess(true);

      setTimeout(() => {
        setIsUnlocked(true);
        setShowUnlockModal(false);
        fireTrackingBeacon();
        if (isPreview && onPreviewClick) {
          onPreviewClick(effectiveUrl);
        } else if (!isPreview && typeof window !== 'undefined') {
          window.open(effectiveUrl, '_blank', 'noopener,noreferrer');
        }
      }, 700);
      return;
    }

    // Passcode validation
    const expectedPasscode = (link.passcode || '').trim().toLowerCase();
    const enteredPasscode = gateInput.trim().toLowerCase();

    if (!enteredPasscode) {
      setGateError('Please enter the secret passcode.');
      return;
    }

    if (enteredPasscode !== expectedPasscode) {
      setGateError('Incorrect passcode. Please check the hint and try again.');
      return;
    }

    // Passcode correct!
    setUnlockSuccess(true);
    setTimeout(() => {
      setIsUnlocked(true);
      setShowUnlockModal(false);
      fireTrackingBeacon();
      if (isPreview && onPreviewClick) {
        onPreviewClick(effectiveUrl);
      } else if (!isPreview && typeof window !== 'undefined') {
        window.open(effectiveUrl, '_blank', 'noopener,noreferrer');
      }
    }, 700);
  };

  const isCurrentlyLocked = link.isGated && !isUnlocked;
  const hasIcon = Boolean(link.iconUrl || isDmTrigger);

  const badgeText =
    link.badgeText ||
    (isCurrentlyLocked
      ? link.gateType === 'email'
        ? 'Email Gated'
        : 'Passcode Locked'
      : isDmTrigger
      ? link.dmChannel === 'whatsapp'
        ? 'WhatsApp DM'
        : 'Instagram DM'
      : undefined);

  return (
    <>
      <a
        href={isDisabled || isCurrentlyLocked ? '#' : effectiveUrl}
        target={isDisabled || isCurrentlyLocked ? undefined : '_blank'}
        rel={isDisabled || isCurrentlyLocked ? undefined : 'noopener noreferrer'}
        onClick={handleClick}
        aria-disabled={isDisabled}
        ping={
          isDisabled || isCurrentlyLocked
            ? undefined
            : `/api/bio-links/track?slug=${encodeURIComponent(slug)}&linkId=${encodeURIComponent(link.id || '')}&type=${isDmTrigger ? 'dm_trigger_click' : 'click'}`
        }
        className={`group block p-3.5 sm:p-4 ${theme.cardClass} ${radiusClass} relative overflow-hidden transition-all ${
          isDmTrigger ? 'ring-1 ring-purple-500/20' : ''
        } ${isCurrentlyLocked ? 'ring-1 ring-amber-500/30 shadow-xs' : ''} ${
          isDisabled ? 'opacity-60 cursor-not-allowed grayscale-[0.3]' : ''
        }`}
      >
        <div className="relative flex items-center justify-center min-h-[40px]">
          {/* Circular Thumbnail on Left (only rendered if creator uploaded an icon or DM trigger) */}
          {hasIcon && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full overflow-hidden shrink-0 flex items-center justify-center border border-black/5 bg-black/5 shadow-2xs">
              {link.iconUrl ? (
                <Image
                  src={link.iconUrl}
                  alt={link.title}
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              ) : isDmTrigger ? (
                <div className="w-full h-full bg-gradient-to-tr from-purple-500/10 to-pink-500/10 text-purple-600 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4" />
                </div>
              ) : null}
            </div>
          )}

          {/* Centered Content: Title, Badges, and Subtitle (Full Card Width) */}
          <div
            className={`w-full flex flex-col items-center justify-center text-center ${
              hasIcon ? 'px-11 sm:px-12' : 'px-1'
            }`}
          >
            <div className="flex items-center justify-center gap-1.5 flex-wrap max-w-full">
              <h3 className="text-sm font-semibold truncate group-hover:opacity-85 transition-opacity">
                {link.title}
              </h3>

              {isCurrentlyLocked && (
                <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0 inline-block" />
              )}

              {/* Countdown or Status Badge */}
              {isUpcoming ? (
                <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-sky-500/10 text-sky-600 border border-sky-500/20 shrink-0">
                  Scheduled
                </span>
              ) : isDisabled ? (
                <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20 shrink-0">
                  Offer Expired
                </span>
              ) : link.showCountdown && link.endDate ? (
                <CountdownTimer endDate={link.endDate} />
              ) : null}

              {badgeText && !isUpcoming && !isDisabled && (
                <span
                  className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0 ${
                    isCurrentlyLocked
                      ? 'bg-amber-100 text-amber-800 border border-amber-300 shadow-xs'
                      : isDmTrigger
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-xs'
                      : theme.accentBadgeClass
                  }`}
                >
                  {badgeText}
                </span>
              )}
            </div>

            {link.subtitle && (
              <p className="text-xs opacity-75 truncate max-w-full mt-0.5 font-normal">
                {link.subtitle}
              </p>
            )}
          </div>
        </div>
      </a>

      {/* Gated Unlock Modal */}
      {showUnlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-2xl bg-white text-zinc-900 p-6 shadow-2xl border border-zinc-200 animate-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setShowUnlockModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {unlockSuccess ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center animate-bounce">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-zinc-900">Access Granted!</h4>
                <p className="text-xs text-zinc-500">Unlocking link and opening destination...</p>
              </div>
            ) : (
              <form onSubmit={handleUnlockSubmit} className="space-y-4">
                <div className="text-center space-y-1.5">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-2 shadow-xs">
                    {link.gateType === 'email' ? (
                      <Mail className="w-6 h-6" />
                    ) : (
                      <Lock className="w-6 h-6" />
                    )}
                  </div>
                  <h4 className="text-base font-bold text-zinc-900">
                    {link.gateType === 'email' ? 'Enter Email to Unlock' : 'Enter Secret Passcode'}
                  </h4>
                  <p className="text-xs text-zinc-500 line-clamp-2">
                    {link.title}
                  </p>
                </div>

                {link.gateHint && (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200/60 text-[11px] text-amber-900 flex items-start gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed"><strong>Hint:</strong> {link.gateHint}</span>
                  </div>
                )}

                <div>
                  {link.gateType === 'email' ? (
                    <input
                      type="email"
                      value={gateInput}
                      onChange={(e) => setGateInput(e.target.value)}
                      placeholder="your.email@example.com"
                      required
                      autoFocus
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                    />
                  ) : (
                    <input
                      type="text"
                      value={gateInput}
                      onChange={(e) => setGateInput(e.target.value)}
                      placeholder="Enter secret passcode..."
                      required
                      autoFocus
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs font-mono font-bold tracking-wider text-center text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all uppercase"
                    />
                  )}
                  {gateError && (
                    <p className="text-[11px] text-rose-500 mt-1.5 font-medium text-center">
                      {gateError}
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowUnlockModal(false)}
                    className="flex-1 py-2 px-3 rounded-xl border border-zinc-200 text-xs font-medium text-zinc-600 hover:bg-zinc-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUnlocking}
                    className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>{isUnlocking ? 'Unlocking...' : 'Unlock Now'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
