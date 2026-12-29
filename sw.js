/* Change the cache revision whenever published assets change. */
const CACHE_PREFIX = "warpworkslab-";
const CACHE_NAME = CACHE_PREFIX + "v0.6.1";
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

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE.map(function (url) {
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

self.addEventListener("fetch", function (event) {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async function () {
      const cache = await caches.open(CACHE_NAME);
      const key = pageKey(url.pathname);
      try {
        const response = await fetch(request);
        if (response.ok && key) event.waitUntil(cache.put(key, response.clone()));
        return response;
      } catch (error) {
        // Offline: serve this page if it is cached. Unknown paths keep their network error.
        const cached = key ? await cache.match(key) : null;
        if (cached) return cached;
        throw error;
      }
    })());
    return;
  }

  if (url.pathname.startsWith("/assets/engineering-esp32-rgb-bridge/") ||
      url.pathname.startsWith("/tools/") ||
      GUIDE_ASSETS.includes(url.pathname)) {
    // Return cached files immediately, refresh them for the next visit, and keep working offline.
    const update = (async function () {
      const cache = await caches.open(CACHE_NAME);
      const key = GUIDE_ASSETS.includes(url.pathname) ? url.pathname : request;
      let cached = null;
      try { cached = await cache.match(key); } catch (error) { /* Cache Storage unavailable. */ }
      const refresh = (async function () {
        const response = await fetch(request, { cache: "no-cache" });
        if (response.ok) {
          try { await cache.put(key, response.clone()); } catch (error) { /* Storage may be full. */ }
        }
        return response;
      })();
      refresh.catch(function () { /* Offline requests use the cached copy. */ });
      if (cached) return { response: cached, refresh: refresh };
      return { response: await refresh, refresh: refresh };
    })();
    event.waitUntil(update.then(function (result) { return result.refresh; }).catch(function () {}));
    event.respondWith(update.then(function (result) { return result.response; }));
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
