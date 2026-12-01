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

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Cache Components is off on purpose: every academy page is per-user and
  // dynamic, and next-intl 4.16 does not support it yet. See docs/ARCHITECTURE.md.
  cacheComponents: false,
  allowedDevOrigins: ["**.ts.net", ...devOrigins],
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
