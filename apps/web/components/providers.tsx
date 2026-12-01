'use client'

import { useEffect, Suspense } from "react"

import posthog from 'posthog-js'
import { PostHogProvider as PHProvider } from 'posthog-js/react'
import { SessionProvider } from "next-auth/react";
import { IdentificationTracker } from "@/components/IdentificationTracker";

// Client-side requires NEXT_PUBLIC_ prefix - only these are exposed to the browser
const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? process.env.NEXT_POSTHOG_HOST ?? 'https://us.i.posthog.com';
const apiHost = POSTHOG_HOST.replace(/posthog\.coms?$/i, 'posthog.com');

import { Toaster } from "@/components/ui/toaster";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (!key) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('[PostHog] Init skipped: add NEXT_PUBLIC_POSTHOG_KEY to .env');
      }
      return;
    }

    const init = () => {
      try {
        posthog.init(key, {
          api_host: apiHost,
          defaults: '2026-01-30',
          disable_surveys: true,
          loaded: (ph) => {
            if (process.env.NODE_ENV === 'development') ph.debug();
          },
        });
      } catch (e) {
        console.warn('[PostHog] Init failed:', e);
      }
    };

    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(init, { timeout: 2000 });
    } else {
      setTimeout(init, 0);
    }
  }, []);

  return (
    <PHProvider client={posthog}>
      <SessionProvider>
        <Suspense fallback={null}>
          <IdentificationTracker />
        </Suspense>
        {children}
        <Toaster />
      </SessionProvider>
    </PHProvider>
  );
}


