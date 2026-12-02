import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

/**
 * Extra hostnames allowed to load dev-only assets (LAN IP, Tailscale IP,
 * MagicDNS name). `scripts/start-dev.ps1` fills DEV_ALLOWED_ORIGINS with the
 * laptop's current addresses. Hostnames only: no scheme, no port.
 */
const devOrigins = (process.env.DEV_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

/**
 * Hostnames the browser may use for this app behind a proxy that rewrites
 * the Host header, e.g. the Tailscale Serve HTTPS name
 * (laptop.tailnet-name.ts.net). Server Actions from any other origin are
 * rejected (CSRF protection). scripts/start-production.ps1 sets it from
 * the detected MagicDNS name. Hostnames only.
 */
const appOrigins = (process.env.APP_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/**
 * Identifies this build in the browser. The service worker is registered as
 * /sw.js?build=<this>, so each build replaces the worker and its precache.
 * Read from next.config at build time and inlined into the client bundle.
 */
const appBuild = process.env.NEXT_PUBLIC_APP_BUILD ?? new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_APP_BUILD: appBuild },
  // Cache Components is off on purpose: every academy page is per-user and
  // dynamic, and next-intl 4.16 does not support it yet. See docs/ARCHITECTURE.md.
  cacheComponents: false,
  allowedDevOrigins: ["**.ts.net", ...devOrigins],
  poweredByHeader: false,
  experimental: {
    serverActions: { allowedOrigins: appOrigins },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // The service worker must always be re-checked so updates reach installed apps.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
