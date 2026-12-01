'use client';

import React from 'react';
import Script from 'next/script';
import { PixelConfig } from './types';

interface PixelScriptsProps {
  config?: PixelConfig | null;
}

const SAFE_PIXEL_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

function sanitizePixelId(id?: string | null): string | null {
  if (!id) return null;
  const trimmed = id.trim();
  return SAFE_PIXEL_ID_REGEX.test(trimmed) ? trimmed : null;
}

export function firePixelConversion(
  event: 'Lead' | 'InitiateCheckout',
  config?: PixelConfig | null,
  data?: Record<string, any>
) {
  if (typeof window === 'undefined') return;

  try {
    const metaId = sanitizePixelId(config?.metaPixelId);
    const tiktokId = sanitizePixelId(config?.tiktokPixelId);
    const ga4Id = sanitizePixelId(config?.googleAnalyticsId);

    if (event === 'Lead') {
      if (config?.trackLead === false) return;
      if (metaId && (window as any).fbq) {
        (window as any).fbq('track', 'Lead', data);
      }
      if (tiktokId && (window as any).ttq) {
        (window as any).ttq.track('SubmitForm', data);
      }
      if (ga4Id && (window as any).gtag) {
        (window as any).gtag('event', 'generate_lead', data);
      }
    } else if (event === 'InitiateCheckout') {
      if (config?.trackCheckout === false) return;
      if (metaId && (window as any).fbq) {
        (window as any).fbq('track', 'InitiateCheckout', data);
      }
      if (tiktokId && (window as any).ttq) {
        (window as any).ttq.track('InitiateCheckout', data);
      }
      if (ga4Id && (window as any).gtag) {
        (window as any).gtag('event', 'begin_checkout', data);
      }
    }
  } catch {
    // Non-blocking fail-safe
  }
}

export function PixelScripts({ config }: PixelScriptsProps) {
  if (!config) return null;

  const metaId = sanitizePixelId(config.metaPixelId);
  const tiktokId = sanitizePixelId(config.tiktokPixelId);
  const ga4Id = sanitizePixelId(config.googleAnalyticsId);

  const hasMeta = Boolean(metaId);
  const hasTikTok = Boolean(tiktokId);
  const hasGA4 = Boolean(ga4Id);

  if (!hasMeta && !hasTikTok && !hasGA4) return null;

  return (
    <>
      {/* Meta Pixel */}
      {hasMeta && (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', ${JSON.stringify(metaId)});
              ${config.trackPageView !== false ? "fbq('track', 'PageView');" : ""}
            `}
          </Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${encodeURIComponent(metaId!)}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}

      {/* TikTok Pixel */}
      {hasTikTok && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(
              var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script")
              ;n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
              ttq.load(${JSON.stringify(tiktokId)});
              ${config.trackPageView !== false ? "ttq.page();" : ""}
            }(window, document, 'ttq');
          `}
        </Script>
      )}

      {/* Google Analytics GA4 */}
      {hasGA4 && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id!)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-script" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', ${JSON.stringify(ga4Id)}, {
                send_page_view: ${config.trackPageView !== false}
              });
            `}
          </Script>
        </>
      )}
    </>
  );
}
