import type { MetadataRoute } from "next";

/**
 * Web app manifest (served at /manifest.webmanifest). Installable from
 * Chrome on Android and desktop when the app is opened over HTTPS (for the
 * phone: the Tailscale Serve address) or on localhost. See docs/PWA.md.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SEMTECH ACADEMY",
    short_name: "SEMTECH",
    description: "Learn. Simulate. Diagnose. Engineer. A personal semiconductor equipment engineering academy.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#0d1012",
    theme_color: "#14181b",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
