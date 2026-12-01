import path from "node:path";
import dotenv from "dotenv";
import createNextIntlPlugin from "next-intl/plugin";
import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// Load root .env
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const marketingUrl = process.env.NEXT_PUBLIC_MARKETING_URL || (process.env.NODE_ENV === "development" ? "http://localhost:3001" : "https://tryinstance.vercel.app");

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    NEXT_PUBLIC_MARKETING_URL: marketingUrl,
  },

  experimental: {
    // Inline CSS in HTML to reduce render-blocking requests and critical path latency (helps LCP/FCP)
    inlineCss: true,
  },

  images: {
    // Smaller breakpoints so mobile/small viewports get smaller images (reduces over-fetch)
    deviceSizes: [320, 384, 512, 640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Allow our own domains (prod + dev) as absolute URLs in next/image
    remotePatterns: [
      { protocol: "https", hostname: "tryinstance.vercel.app", pathname: "/**" },
      { protocol: "http", hostname: "localhost", pathname: "/**" },
      { protocol: "https", hostname: "framerusercontent.com", pathname: "/**" },

      { protocol: "https", hostname: "i.pravatar.cc", pathname: "/**" },
      { protocol: "https", hostname: "*.r2.dev", pathname: "/**" },
    ],
    // Cache optimized images for 1 year
    minimumCacheTTL: 31536000,
  },
  async rewrites() {
    const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    return [
      {
        // Proxy API routes to NestJS backend, strictly excluding all NextAuth handlers (/api/auth/*) and OpenGraph image routes
        source: '/api/:path((?!auth/(?:signin|signout|callback|session|csrf|providers|_log|error|verify-request)|og).*)',
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        // Security headers and CORS for all routes
        source: "/:path*",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: marketingUrl,
          },
          {
            key: "Access-Control-Allow-Credentials",
            value: "true",
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, PATCH, DELETE, OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization, x-session-token, Cookie, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Url, X-API-Key, x-api-key",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        // Cache static images for 1 year
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Cache analytics API with stale-while-revalidate
        source: "/api/analytics",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        // Do not index API routes
        source: "/api/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
      {
        // Tokenized invite URLs should not be indexed
        source: "/invite/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
    ];
  },
};

export default withSentryConfig(withNextIntl(nextConfig), {
  org: "ks-ce",
  project: "instance",
  silent: !process.env.CI,
  widenClientFileUpload: true,
  tunnelRoute: "/monitoring",
  webpack: {
    automaticVercelMonitors: true,
    treeshake: {
      removeDebugLogging: true,
    },
  },
});
