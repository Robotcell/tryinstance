import { PostHog } from "posthog-node";

export default function PostHogClient() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return null;

  const host = (
    process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com"
  ).replace(/posthog\.coms?$/i, "posthog.com");

  return new PostHog(key, {
    host,
    flushAt: 1,
    flushInterval: 0,
  });
}
