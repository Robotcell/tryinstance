'use client';

import React from 'react';
import Image from 'next/image';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { ProductCardData, PixelConfig } from './types';
import { ThemePreset } from './theme-presets';
import { CountdownTimer, useCountdown } from './CountdownTimer';
import { firePixelConversion } from './PixelScripts';

interface PublicProductCardProps {
  product: ProductCardData;
  slug: string;
  theme: ThemePreset;
  radiusClass: string;
  isPreview?: boolean;
  pixelConfig?: PixelConfig | null;
}

export function PublicProductCard({
  product,
  slug,
  theme,
  radiusClass,
  isPreview = false,
  pixelConfig,
}: PublicProductCardProps) {
  const { isExpired } = useCountdown(product.endDate);

  const isUpcoming = Boolean(
    product.startDate && new Date(product.startDate).getTime() > Date.now()
  );

  // If upcoming: hide on public page; in studio preview show with indicator
  if (isUpcoming && !isPreview) {
    return null;
  }

  // If expired and action is 'hide': omit from public
  if (isExpired && product.endDate && product.expirationAction === 'hide' && !isPreview) {
    return null;
  }

  const isDisabled = isExpired && Boolean(product.endDate) && product.expirationAction === 'disabled';
  const effectiveUrl =
    isExpired && product.expirationAction === 'redirect' && product.redirectUrl
      ? product.redirectUrl
      : product.url;

  const handleClick = (e: React.MouseEvent) => {
    if (isDisabled) {
      e.preventDefault();
      return;
    }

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
        type: 'product_click',
        linkId: product.id,
        targetUrl: effectiveUrl,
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
      firePixelConversion('InitiateCheckout', pixelConfig, {
        slug,
        productId: product.id,
        title: product.title,
        price: product.price,
      });
    } catch {
      // Ignore beacon failures
    }
  };

  return (
    <div
      className={`group p-4 ${theme.cardClass} ${radiusClass} relative overflow-hidden transition-all space-y-3.5 ${
        isDisabled ? 'opacity-60 grayscale-[0.3]' : ''
      }`}
    >
      <div className="flex gap-3.5 items-start">
        {/* Product Image */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-black/5 shrink-0 relative border border-black/5">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="80px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-400">
              <ShoppingBag className="w-6 h-6" />
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="text-sm font-bold tracking-tight truncate group-hover:opacity-90">
              {product.title}
            </h3>

            {/* Countdown or Status Badge */}
            {isUpcoming ? (
              <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-sky-500/10 text-sky-600 border border-sky-500/20 shrink-0">
                Scheduled
              </span>
            ) : isDisabled ? (
              <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20 shrink-0">
                Offer Expired
              </span>
            ) : product.showCountdown && product.endDate ? (
              <CountdownTimer endDate={product.endDate} />
            ) : null}

            {product.badge && !isUpcoming && !isDisabled && (
              <span
                className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0 ${theme.accentBadgeClass}`}
              >
                {product.badge}
              </span>
            )}
          </div>

          {product.description && (
            <p className="text-xs opacity-75 mt-1 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Pricing Row */}
          <div className="flex items-center gap-2 mt-2">
            {product.price && (
              <span className="text-sm font-extrabold tracking-tight">
                {product.price}
              </span>
            )}
            {product.originalPrice && (
              <span className="text-xs opacity-50 line-through font-medium">
                {product.originalPrice}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 1-Click Buy Action Button */}
      {isDisabled ? (
        <div className="w-full py-2.5 px-4 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 bg-zinc-200 text-zinc-500 cursor-not-allowed">
          <span>Offer Expired</span>
        </div>
      ) : (
        <a
          href={effectiveUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClick}
          className={`w-full py-2.5 px-4 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-xs group-hover:opacity-95 ${
            theme.accentBadgeClass ? `${theme.accentBadgeClass}` : 'bg-black text-white'
          }`}
        >
          <span>{product.buttonText || 'Buy Now'}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </a>
      )}
    </div>
  );
}
