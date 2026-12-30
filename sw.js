/* Change the cache revision whenever published assets change. */
const CACHE_PREFIX = "warpworkslab-";
const CACHE_NAME = CACHE_PREFIX + "v0.6.4";
/* Use a saved tool page or asset if the network has not responded by then. */
const TOOL_NETWORK_TIMEOUT_MS = 4000;
/* Cached tool subresources wait less, so a slow page does not spend the full timeout twice. */
const TOOL_SUBRESOURCE_TIMEOUT_MS = 1000;
/* After a tool page itself falls back to its saved copy, its cached files are served straight away. */
const TOOL_FALLBACK_WINDOW_MS = 15000;
let toolPageFallbackAt = 0;
function toolPageRecentlyFellBack() {
  return toolPageFallbackAt > 0 && Date.now() - toolPageFallbackAt < TOOL_FALLBACK_WINDOW_MS;
}
/* Site pages. Each is cached on its own so an offline visit gets that page, not the homepage. */
const PAGES = ["/", "/3d-printing/", "/engineering/", "/diy/", "/shop/", "/diy/esp32-rgb-bridge/",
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
  "/tools/image-to-dxf/assets/vectorize.worker-Co0BM_hg.js",
  "/tools/pdf-3d-extractor/wwl/fonts/chakrapetch-semibold.woff2",
  "/tools/pdf-3d-extractor/wwl/fonts/spacegrotesk.woff2",
  "/tools/image-to-dxf/wwl/fonts/chakrapetch-semibold.woff2",
  "/tools/image-to-dxf/wwl/fonts/spacegrotesk.woff2",
  "/tools/pdf-to-cgm/wwl/fonts/chakrapetch-semibold.woff2",
  "/tools/pdf-to-cgm/wwl/fonts/spacegrotesk.woff2",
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
const KERNEL_CACHE_PREFIX = "pdf3d-cad-kernel-";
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
          .map(function (key) { return caches.delete(key); })
          .concat(keys
            .filter(function (key) { return key.startsWith(KERNEL_CACHE_PREFIX); })
            .map(function (key) {
              // Remove only an empty leftover kernel cache. A stored kernel is never deleted here.
              return caches.open(key).then(function (cache) { return cache.keys(); }).then(function (entries) {
                return entries.length === 0 ? caches.delete(key) : undefined;
              });
            })));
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

/* Race a network-first request against the saved copy. With no saved copy, wait for the network.
   The request itself continues after a timeout and refreshes the cache. */
function networkWithTimeout(network, lookup, onError, timeoutMs, onTimeoutFallback) {
  return new Promise(function (resolve, reject) {
    let settled = false;
    function finish(callback, value) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      callback(value);
    }
    const timer = setTimeout(async function () {
      let cached = null;
      try { cached = await lookup(); } catch (error) { /* Keep waiting for the network. */ }
      if (cached) {
        if (onTimeoutFallback) onTimeoutFallback();
        finish(resolve, revalidated(cached));
      }
    }, timeoutMs || TOOL_NETWORK_TIMEOUT_MS);
    network.then(
      function (response) { if (!settled) finish(resolve, revalidated(response)); },
      async function (error) {
        if (settled) return;
        try { finish(resolve, await onError(error)); }
        catch (fallbackError) { finish(reject, fallbackError); }
      }
    );
  });
}

/* Cache writes are ordered per normalized key. A slow older response must not
   overwrite a newer copy that was stored, or requested, after it. In-memory only. */
const latestWrite = new Map();
const writeChains = new Map();
let writeCounter = 0;

function beginWrite(key) {
  writeCounter += 1;
  latestWrite.set(key, writeCounter);
  return writeCounter;
}

function putIfLatest(cache, key, response, seq) {
  const previous = writeChains.get(key) || Promise.resolve();
  const next = previous.then(function () {
    if (seq < (latestWrite.get(key) || 0)) return undefined;
    return cache.put(key, response);
  }).catch(function () { /* Storage may be full. */ });
  writeChains.set(key, next);
  return next;
}

self.addEventListener("fetch", function (event) {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    const key = pageKey(url.pathname);
    if (url.pathname.startsWith("/tools/")) {
      const seq = key ? beginWrite(key) : 0;
      let savedCache = null;
      const cacheReady = caches.open(CACHE_NAME).then(function (cache) { savedCache = cache; return cache; });
      const network = cacheReady.then(async function () {
        const response = await fetch(request, { cache: "no-cache" });
        let writing = null;
        if (response.ok && key) writing = putIfLatest(savedCache, key, response.clone(), seq);
        return { response: response, writing: writing };
      });
      event.waitUntil(network.then(function (result) { return result.writing; }).catch(function () { /* Offline or storage unavailable. */ }));
      async function lookup() {
        return key ? (await cacheReady).match(key) : null;
      }
      event.respondWith(networkWithTimeout(
        network.then(async function (result) {
          const response = result.response;
          if (key && response.status >= 500) {
            const cached = await lookup();
            if (cached) return cached;
          }
          return response;
        }),
        lookup,
        async function (error) {
          const cached = await lookup();
          if (cached) return revalidated(cached);
          throw error;
        },
        TOOL_NETWORK_TIMEOUT_MS,
        function () { toolPageFallbackAt = Date.now(); }
      ));
      return;
    }
    const seq = key ? beginWrite(key) : 0;
    event.respondWith((async function () {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok && key) event.waitUntil(putIfLatest(cache, key, response.clone(), seq));
        return response;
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
      const seq = beginWrite(KERNEL_KEY);
      const response = await fetch(request, { cache: "no-cache" });
      if (response.ok && cache) {
        event.waitUntil(putIfLatest(cache, KERNEL_KEY, response.clone(), seq));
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
    const seq = beginWrite(key);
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
          await putIfLatest(cache, key, response.clone(), seq);
        } else if (response.status >= 500) {
          const cached = await lookup();
          if (cached) return cached;
        }
        return response;
      }

      if (networkFirst) {
        const network = refresh();
        network.then(resolveRefresh, resolveRefresh);
        if (toolAsset && toolPageRecentlyFellBack()) {
          const cached = await lookup();
          if (cached) {
            network.catch(function () { /* The saved copy is already being served. */ });
            return revalidated(cached);
          }
        }
        return networkWithTimeout(
          network,
          lookup,
          async function (error) {
            const cached = await lookup();
            if (cached) return revalidated(cached);
            throw error;
          },
          toolAsset ? TOOL_SUBRESOURCE_TIMEOUT_MS : TOOL_NETWORK_TIMEOUT_MS
        );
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
