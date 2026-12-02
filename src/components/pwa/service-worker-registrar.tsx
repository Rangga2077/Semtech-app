"use client";

import { useEffect } from "react";
import { offlineCacheSupported } from "@/lib/pwa/offline-cache";

/**
 * Registers public/sw.js in production builds. Not in `next dev`, where a
 * caching worker would serve stale code during hot reload. Browsers refuse
 * service workers on plain http (except localhost), e.g. the LAN address.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !offlineCacheSupported()) return;
    // A new build id means a new worker, which re-caches the offline page for this build.
    const build = encodeURIComponent(process.env.NEXT_PUBLIC_APP_BUILD ?? "unversioned");
    navigator.serviceWorker.register(`/sw.js?build=${build}`, { scope: "/", updateViaCache: "none" }).catch(() => {
      // Registration failure only means no offline support; the app works online.
    });
  }, []);
  return null;
}
