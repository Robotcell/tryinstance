"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { usePostHog } from "posthog-js/react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

/**
 * Tracks user identity in PostHog:
 * - Identifies when user has a session (ties anonymous events to user ID)
 * - Resets on sign out when loginState=signedOut (from signOut callbackUrl)
 */
export function IdentificationTracker() {
  const posthog = usePostHog();
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const loginState = searchParams.get("loginState");

  useEffect(() => {
    if (!posthog) return;

    if (loginState === "signedOut") {
      posthog.reset();
      // Replace URL to remove query param, stay on same page (e.g. /login or /)
      router.replace(pathname || "/", { scroll: false });
      return;
    }

    if (session?.user?.id) {
      posthog.identify(session.user.id);
    }
  }, [session?.user?.id, loginState, posthog, router, pathname]);

  return null;
}
