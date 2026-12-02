/**
 * Browser side of the offline cache. The service worker (public/sw.js)
 * fills the page cache as pages load; these helpers let pages save lessons
 * ahead of time, show what is available offline, and clear cached pages
 * (which can contain the learner's own data) on sign-out.
 * Cache names must match public/sw.js.
 */
export const PAGE_CACHE = "semtech-pages-v1";
export const STATIC_CACHE = "semtech-static-v1";
export const CACHE_OWNER_KEY = "semtech:cache-owner";

/** Service workers and Cache Storage need a secure context: HTTPS or localhost. */
export function offlineCacheSupported(): boolean {
  return typeof window !== "undefined" && window.isSecureContext && "caches" in window && "serviceWorker" in navigator;
}

export function isCacheableResponse(response: Response): boolean {
  return response.ok && !response.redirected && (response.headers.get("content-type") ?? "").includes("text/html");
}

/** /_next/static asset URLs referenced by a page, so a saved page can also hydrate offline. */
export function staticAssetsIn(html: string): string[] {
  return [...new Set(html.match(/\/_next\/static\/[^"'\s)\\<>]+/g) ?? [])];
}

export async function isPageCached(path: string): Promise<boolean> {
  if (!offlineCacheSupported()) return false;
  try {
    const cache = await caches.open(PAGE_CACHE);
    return Boolean(await cache.match(new URL(path, location.origin).href, { ignoreVary: true }));
  } catch {
    return false;
  }
}

/** Paths (pathname) of every page in the offline cache. */
export async function listCachedPages(): Promise<string[]> {
  if (!offlineCacheSupported()) return [];
  try {
    const cache = await caches.open(PAGE_CACHE);
    return (await cache.keys()).map((request) => new URL(request.url).pathname);
  } catch {
    return [];
  }
}

/**
 * Download pages (and the build assets they reference) into the offline
 * cache. Pages that redirect (e.g. to sign-in) or fail are reported, never
 * stored. Returns the paths that could not be saved.
 */
export async function savePagesOffline(paths: string[], onProgress?: (done: number) => void): Promise<string[]> {
  if (!offlineCacheSupported()) return paths;
  const failed: string[] = [];
  const pages = await caches.open(PAGE_CACHE);
  const assets = await caches.open(STATIC_CACHE);
  let done = 0;
  for (const path of paths) {
    try {
      const url = new URL(path, location.origin).href;
      const response = await fetch(url, { credentials: "same-origin", headers: { accept: "text/html" }, cache: "no-store" });
      if (!isCacheableResponse(response)) {
        failed.push(path);
      } else {
        const html = await response.clone().text();
        await pages.put(url, response);
        for (const asset of staticAssetsIn(html)) {
          if (!(await assets.match(asset))) {
            const res = await fetch(asset).catch(() => null);
            if (res?.ok) await assets.put(asset, res);
          }
        }
      }
    } catch {
      failed.push(path);
    }
    onProgress?.(++done);
  }
  return failed;
}

/** Remove every cached page (they can contain personal data). Build assets stay. */
export async function clearOfflinePages(): Promise<void> {
  try {
    if (typeof window !== "undefined" && "caches" in window) await caches.delete(PAGE_CACHE);
  } catch {
    // Nothing cached, or the browser refused: nothing more to do.
  }
}

/**
 * Clears cached pages when a different account (or signed-out state) takes
 * over this browser, so one person's cached pages are never shown to another.
 */
export async function claimOfflineCache(owner: string): Promise<void> {
  try {
    const previous = localStorage.getItem(CACHE_OWNER_KEY);
    if (previous !== owner) {
      if (previous !== null) await clearOfflinePages();
      localStorage.setItem(CACHE_OWNER_KEY, owner);
    }
  } catch {
    // Storage blocked: clear to be safe.
    await clearOfflinePages();
  }
}
