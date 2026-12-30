/* Change the cache revision whenever published assets change. */
const CACHE_PREFIX = "warpworkslab-";
const CACHE_NAME = CACHE_PREFIX + "v0.6.2";
/* Site pages. Each is cached on its own so an offline visit gets that page, not the homepage. */
const PAGES = ["/", "/3d-printing/", "/engineering/", "/shop/", "/engineering/esp32-rgb-bridge/",
  "/tools/pdf-3d-extractor/", "/tools/image-to-dxf/", "/tools/pdf-to-cgm/"];
const GUIDE_ASSETS = [
  "/assets/guide-theme.css",
  "/assets/fonts/chakrapetch-semibold.woff2",
  "/assets/brand/header-lockup-ink.svg",
  "/assets/brand/header-lockup-white.svg"
];
/* Tool shells: the files each tool page loads directly. The 50 MB OpenCascade wasm is not precached;
   it is cached on first use instead. */
const TOOL_SHELL = [
  "/tools/pdf-3d-extractor/wwl/favicon.svg",
  "/tools/pdf-3d-extractor/app-base.css",
  "/tools/pdf-3d-extractor/affordance.css?v=1.9.0",
  "/tools/pdf-3d-extractor/simple-mode.css?v=1.9.0",
  "/tools/pdf-3d-extractor/cad-export-ui.css?v=1.9.0",
  "/tools/pdf-3d-extractor/export-flow.css?v=1.9.0",
  "/tools/pdf-3d-extractor/wwl-theme.css",
  "/tools/wwl-suite.css",
  "/tools/pdf-3d-extractor/wwl/header-lockup-ink.svg",
  "/tools/pdf-3d-extractor/wwl/header-lockup-white.svg",
  "/tools/pdf-3d-extractor/wwl/wordmark-ink.svg",
  "/tools/pdf-3d-extractor/wwl/wordmark-white.svg",
  "/tools/pdf-3d-extractor/sample-pdf-b64.js?v=1.9.0",
  "/tools/pdf-3d-extractor/crypto-lite.js?v=1.9.0",
  "/tools/pdf-3d-extractor/saslprep.js?v=1.9.0",
  "/tools/pdf-3d-extractor/pdf-extract.js?v=1.9.0",
  "/tools/pdf-3d-extractor/u3d-guard.js?v=1.9.0",
  "/tools/pdf-3d-extractor/u3d-rhadobe-mesh.js?v=1.9.0",
  "/tools/pdf-3d-extractor/prc-brep.js?v=1.9.0",
  "/tools/pdf-3d-extractor/prc-decoder.js?v=1.9.0",
  "/tools/pdf-3d-extractor/wwl-canvas-theme.js",
  "/tools/pdf-3d-extractor/viewer-gl.js?v=1.9.0",
  "/tools/pdf-3d-extractor/app.js?v=1.9.0",
  "/tools/pdf-3d-extractor/recon/step-merge.js?v=1.9.0",
  "/tools/pdf-3d-extractor/recon/cad-export.js?v=1.9.0",
  "/tools/pdf-3d-extractor/simple-mode.js?v=1.9.0",
  "/tools/pdf-3d-extractor/cad-export-ui.js?v=1.9.0",
  "/tools/pdf-3d-extractor/export-flow.js?v=1.9.0",
  "/tools/pdf-3d-extractor/THIRD_PARTY.md",
  "/tools/wwl-suite.js",
  "/tools/image-to-dxf/wwl/favicon.svg",
  "/tools/image-to-dxf/assets/index-BHTf-pf2.js",
  "/tools/image-to-dxf/assets/index-ef-nZzAV.css",
  "/tools/image-to-dxf/wwl-theme.css",
  "/tools/image-to-dxf/wwl-canvas-theme.js",
  "/tools/image-to-dxf/wwl/header-lockup-ink.svg",
  "/tools/image-to-dxf/wwl/header-lockup-white.svg",
  "/tools/image-to-dxf/wwl/wordmark-ink.svg",
  "/tools/image-to-dxf/wwl/wordmark-white.svg",
  "/tools/image-to-dxf/THIRD_PARTY.md",
  "/tools/pdf-to-cgm/wwl/favicon.svg",
  "/tools/pdf-to-cgm/wwl-theme.css",
  "/tools/pdf-to-cgm/wwl-cgm.css",
  "/tools/pdf-to-cgm/wwl/header-lockup-ink.svg",
  "/tools/pdf-to-cgm/wwl/header-lockup-white.svg",
  "/tools/pdf-to-cgm/wwl/wordmark-ink.svg",
  "/tools/pdf-to-cgm/wwl/wordmark-white.svg",
  "/tools/pdf-to-cgm/vendor/pdf.min.js",
  "/tools/pdf-to-cgm/sample-pdf-b64.js",
  "/tools/pdf-to-cgm/app.js",
  "/tools/pdf-to-cgm/THIRD_PARTY.md",
  "/tools/pdf-to-cgm/wwl-cgm.js"
];
const PRECACHE = [
  "/",
  "/404.html",
  "/assets/styles.css",
  "/assets/ia.css",
  "/assets/merch.css",
  "/assets/main.js",
  "/assets/nav.js",
  "/manifest.webmanifest",
  "/assets/brand/wordmark-ink.svg",
  "/assets/brand/wordmark-white.svg",
  "/assets/brand/patch-tagline-white.svg",
  "/assets/fonts/spacegrotesk.woff2",
  "/assets/fonts/orbitron.woff2",
  "/assets/fonts/chakrapetch.woff2",
  "/favicon.ico",
  "/favicon.svg",
  "/favicon-16.png",
  "/favicon-32.png",
  "/favicon-48.png",
  "/apple-touch-icon.png",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png"
].concat(PAGES.filter(function (p) { return p !== "/"; })).concat(GUIDE_ASSETS).concat(TOOL_SHELL);

function pageKey(pathname) {
  if (pathname === "/index.html") return "/";
  if (PAGES.includes(pathname)) return pathname;
  if (PAGES.includes(pathname + "/")) return pathname + "/";
  if (pathname.endsWith("/index.html")) {
    const dir = pathname.slice(0, -"index.html".length);
    if (PAGES.includes(dir)) return dir;
  }
  return null;
}

/* Keep this tag in sync with KERNEL_TAG in tools/pdf-3d-extractor/recon/cad-export.js. */
const KERNEL_TAG = "occjs-2.0.0-beta.b5ff984";
const KERNEL_PATH = "/tools/pdf-3d-extractor/recon/vendor/opencascade/opencascade.full.wasm";
const KERNEL_KEY = KERNEL_PATH + "?kernel=" + encodeURIComponent(KERNEL_TAG);

function assetKey(pathname) {
  if (pathname === KERNEL_PATH) return KERNEL_KEY;
  if (pathname.startsWith("/tools/")) return pageKey(pathname) || pathname;
  return pathname.split("?")[0];
}

function precacheKey(entry) {
  const pathname = entry.split("?")[0];
  if (pathname.startsWith("/tools/") || pathname.startsWith("/assets/engineering-esp32-rgb-bridge/") ||
      GUIDE_ASSETS.includes(pathname)) return assetKey(pathname);
  return entry;
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      const urls = Array.from(new Set(PRECACHE.map(precacheKey)));
      return cache.addAll(urls.map(function (url) {
        return new Request(url, { cache: "reload" });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys
          .filter(function (key) { return key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME; })
          .map(function (key) { return caches.delete(key); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

/* Keep the browser from reusing tool files from its memory cache without asking the service worker. */
function revalidated(response) {
  if (!response || response.redirected || response.type === "opaqueredirect" || response.type === "error") return response;
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-cache");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers: headers });
}

self.addEventListener("fetch", function (event) {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async function () {
      const cache = await caches.open(CACHE_NAME);
      const key = pageKey(url.pathname);
      try {
        const isTool = url.pathname.startsWith("/tools/");
        const response = isTool ? await fetch(request, { cache: "no-cache" }) : await fetch(request);
        if (response.ok && key) event.waitUntil(cache.put(key, response.clone()));
        if (isTool && key && response.status >= 500) {
          const cached = await cache.match(key);
          if (cached) return revalidated(cached);
        }
        return isTool ? revalidated(response) : response;
      } catch (error) {
        // Offline: serve this page if it is cached. Unknown paths keep their network error.
        const cached = key ? await cache.match(key) : null;
        if (cached) return revalidated(cached);
        throw error;
      }
    })());
    return;
  }

  if (url.pathname === KERNEL_PATH) {
    // The large kernel changes only when its tag changes. Cache it on first use.
    event.respondWith((async function () {
      let cache = null;
      let cached = null;
      try {
        cache = await caches.open(CACHE_NAME);
        cached = await cache.match(KERNEL_KEY);
      } catch (error) { /* Cache Storage unavailable. */ }
      if (cached) return cached;
      const response = await fetch(request, { cache: "no-cache" });
      if (response.ok && cache) {
        event.waitUntil(cache.put(KERNEL_KEY, response.clone()).catch(function () { /* Storage may be full. */ }));
      }
      return response;
    })());
    return;
  }

  const toolAsset = url.pathname.startsWith("/tools/");
  const guideAsset = url.pathname.startsWith("/assets/engineering-esp32-rgb-bridge/") ||
    GUIDE_ASSETS.includes(url.pathname);
  if (toolAsset || guideAsset) {
    const key = assetKey(url.pathname);
    const networkFirst = toolAsset && (
      /\.(html?|js|mjs|css|json|webmanifest)$/i.test(url.pathname) ||
      url.pathname.endsWith("/") || !!pageKey(url.pathname) ||
      ["document", "script", "style", "worker", "sharedworker", "manifest"].includes(request.destination)
    );
    let resolveRefresh;
    const refreshDone = new Promise(function (resolve) { resolveRefresh = resolve; });
    event.waitUntil(refreshDone);

    event.respondWith((async function () {
      let cache = null;
      async function lookup() {
        try { return cache ? await cache.match(key) : null; }
        catch (error) { return null; }
      }
      try { cache = await caches.open(CACHE_NAME); } catch (error) { /* Cache Storage unavailable. */ }

      async function refresh() {
        const response = await fetch(request, { cache: "no-cache" });
        if (response.ok && cache) {
          try { await cache.put(key, response.clone()); } catch (error) { /* Storage may be full. */ }
        } else if (response.status >= 500) {
          const cached = await lookup();
          if (cached) return cached;
        }
        return response;
      }

      if (networkFirst) {
        try { return revalidated(await refresh()); }
        catch (error) {
          const cached = await lookup();
          if (cached) return revalidated(cached);
          throw error;
        } finally { resolveRefresh(); }
      }

      // Images, fonts and other static assets remain available from the cache.
      const refreshPromise = refresh().finally(resolveRefresh);
      refreshPromise.catch(function () { /* Offline requests use the cached copy. */ });
      const cached = await lookup();
      if (cached) return cached;
      try { return await refreshPromise; }
      catch (error) {
        const fallback = await lookup();
        if (fallback) return fallback;
        throw error;
      }
    })());
    return;
  }

  if (PRECACHE.includes(url.pathname)) {
    event.respondWith((async function () {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url.pathname);
      return cached || fetch(request);
    })());
  }
});
