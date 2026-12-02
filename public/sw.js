/*
 * SEMTECH ACADEMY service worker.
 *
 * What it does:
 *  - Pages: network first. A page that loaded successfully is kept in the
 *    page cache, so lessons (and other pages) you opened before still open
 *    offline. "Save for offline" on a track page fills the same cache.
 *  - Build assets (/_next/static, hashed and immutable): cache first.
 *  - Icons and the manifest: stale while revalidate.
 *  - Never cached: API routes (AI tutor), auth pages, server actions (POST),
 *    React Server Component requests, other origins (Supabase, resources).
 *  - Offline with no cached copy: the /offline page.
 *
 * Cached pages can contain the learner's own data, so the page cache is
 * deleted on sign-out and when a different account signs in on this browser
 * (src/lib/pwa/offline-cache.ts). Cache names must match that file.
 * Browsers only run service workers on HTTPS or localhost.
 *
 * The page registers /sw.js?build=<build id>, so every new build installs a
 * fresh worker that re-caches the offline page with that build's assets.
 */
const BUILD = new URL(self.location.href).searchParams.get("build") || "unversioned";
const SHELL_CACHE = `semtech-shell-${BUILD}`;
const STATIC_CACHE = "semtech-static-v1";
const PAGE_CACHE = "semtech-pages-v1";
const OFFLINE_URL = "/offline";
const PRECACHE = [OFFLINE_URL, "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];
const NEVER_CACHE = ["/api/", "/auth/", "/login", "/register", "/offline", "/sw.js"];
const STATIC_LIMIT = 400;
const PAGE_LIMIT = 300;
/** With a cached copy available, stop waiting for a slow or unreachable laptop after this long. */
const NETWORK_TIMEOUT_MS = 8000;

/** /_next/static files a page needs to run (scripts, styles, fonts). */
function staticAssetsIn(html) {
  return [...new Set(html.match(/\/_next\/static\/[^"'\s)\\<>]+/g) || [])];
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      const assets = await caches.open(STATIC_CACHE);
      await Promise.all(
        PRECACHE.map(async (url) => {
          try {
            const response = await fetch(url, { cache: "no-store", credentials: "same-origin" });
            if (!response.ok) return;
            if (url === OFFLINE_URL) {
              // The offline page must also run offline: cache the build files it references.
              const html = await response.clone().text();
              await Promise.all(
                staticAssetsIn(html).map(async (asset) => {
                  if (await assets.match(asset)) return;
                  const res = await fetch(asset).catch(() => null);
                  if (res && res.ok) await assets.put(asset, res);
                }),
              );
            }
            await cache.put(url, response);
          } catch {
            // Precaching is best effort; the app still works online.
          }
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name.startsWith("semtech-shell-") && name !== SHELL_CACHE).map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

function isCacheablePage(url) {
  return !NEVER_CACHE.some((prefix) => url.pathname === prefix || url.pathname.startsWith(prefix));
}

function isHtml(response) {
  return response.ok && !response.redirected && response.type === "basic" && (response.headers.get("content-type") || "").includes("text/html");
}

async function trim(cacheName, limit) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (const request of keys.slice(0, Math.max(0, keys.length - limit))) await cache.delete(request);
}

async function cachedPage(request) {
  const cache = await caches.open(PAGE_CACHE);
  return (await cache.match(request, { ignoreVary: true })) || (await cache.match(request, { ignoreVary: true, ignoreSearch: true }));
}

async function offlineFallback() {
  const shell = await caches.open(SHELL_CACHE);
  const page = await shell.match(OFFLINE_URL, { ignoreVary: true });
  return page || new Response("Offline", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
}

async function handleNavigation(event) {
  const request = event.request;
  const url = new URL(request.url);
  const network = fetch(request).then(async (response) => {
    if (isCacheablePage(url) && isHtml(response)) {
      const copy = response.clone();
      event.waitUntil(
        caches
          .open(PAGE_CACHE)
          .then((cache) => cache.put(url.href, copy))
          .then(() => trim(PAGE_CACHE, PAGE_LIMIT))
          .catch(() => undefined),
      );
    }
    return response;
  });
  network.catch(() => undefined); // handled below; avoids an unhandled rejection when the timeout wins

  const cached = isCacheablePage(url) ? await cachedPage(request) : undefined;
  try {
    if (!cached) return await network;
    const timeout = new Promise((resolve) => setTimeout(() => resolve(cached), NETWORK_TIMEOUT_MS));
    return await Promise.race([network, timeout]);
  } catch {
    return cached || offlineFallback();
  }
}

async function cacheFirst(event, cacheName, limit) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(event.request);
  if (hit) return hit;
  const response = await fetch(event.request);
  if (response.ok && response.type === "basic") {
    event.waitUntil(cache.put(event.request, response.clone()).then(() => trim(cacheName, limit)).catch(() => undefined));
  }
  return response;
}

async function staleWhileRevalidate(event, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(event.request, { ignoreVary: true });
  const refresh = fetch(event.request)
    .then((response) => {
      if (response.ok && response.type === "basic") return cache.put(event.request, response.clone()).then(() => response);
      return response;
    })
    .catch(() => undefined);
  if (hit) {
    event.waitUntil(refresh);
    return hit;
  }
  return (await refresh) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(event, STATIC_CACHE, STATIC_LIMIT));
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event));
    return;
  }
  // RSC requests during client navigation: network only. Offline, Next falls
  // back to a full page load, which the navigation handler above serves.
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;
  if (url.pathname.startsWith("/icons/") || url.pathname === "/manifest.webmanifest" || url.pathname === "/favicon.ico") {
    event.respondWith(staleWhileRevalidate(event, SHELL_CACHE));
  }
});
