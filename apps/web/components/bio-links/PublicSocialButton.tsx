'use client';

import React from 'react';
import { SocialIcon } from './SocialIcon';
import { SOCIAL_PLATFORMS } from './social-platforms';

interface PublicSocialButtonProps {
  platform: string;
  value: string;
  slug: string;
  badgeClass: string;
}

export function PublicSocialButton({
  platform,
  value,
  slug,
  badgeClass,
}: PublicSocialButtonProps) {
  const platformDef = SOCIAL_PLATFORMS[platform];
  const href = platformDef ? platformDef.formatUrl(value) : value;

  const handleClick = () => {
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

      const payload = JSON.stringify({
        slug,
        type: 'click',
        platform,
        targetUrl: href,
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
      // Non-blocking
    }
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      title={platformDef?.name || platform}
      className={`w-9 h-9 rounded-full flex items-center justify-center ${badgeClass} cursor-pointer shadow-xs transition-transform hover:scale-110 active:scale-95`}
    >
      <SocialIcon platform={platform} className="w-4 h-4" />
    </a>
  );
}
