/* Change the cache revision whenever published assets change. */
const CACHE_PREFIX = "warpworkslab-";
const CACHE_NAME = CACHE_PREFIX + "v0.6.11";
/* Use a saved tool page or asset if the network has not responded by then. */
const TOOL_NETWORK_TIMEOUT_MS = 4000;
/* Cached tool subresources wait less, so a slow page does not spend the full timeout twice. */
const TOOL_SUBRESOURCE_TIMEOUT_MS = 1000;
/* After a tool page itself falls back to its saved copy, its cached files are served straight away. */
const TOOL_FALLBACK_WINDOW_MS = 15000;
const toolPageFallbacks = new Map();
function markToolPageFallback(client) {
  if (!client) return;
  const now = Date.now();
  toolPageFallbacks.forEach(function (at, id) {
    if (now - at >= TOOL_FALLBACK_WINDOW_MS) toolPageFallbacks.delete(id);
  });
  toolPageFallbacks.set(client, now);
}
function toolPageRecentlyFellBack(client) {
  if (!client || !toolPageFallbacks.has(client)) return false;
  if (Date.now() - toolPageFallbacks.get(client) < TOOL_FALLBACK_WINDOW_MS) return true;
  toolPageFallbacks.delete(client);
  return false;
}
function clearToolPageFallback(client) {
  if (client) toolPageFallbacks.delete(client);
}
/* Site pages. Each is cached on its own so an offline visit gets that page, not the homepage. */
const PAGES = ["/", "/3d-printing/", "/engineering/", "/diy/", "/shop/", "/diy/esp32-rgb-bridge/",
  "/engineering/esp32-rgb-bridge/", "/tools/",
  "/tools/pdf-3d-extractor/", "/tools/image-to-dxf/", "/tools/pdf-to-cgm/"];
const GUIDE_ASSETS = [
  "/assets/guide-theme.css",
  "/assets/guide-details.css",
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
  "/assets/theme.css",
  "/assets/theme-init.js",
  "/assets/main.js",
  "/assets/nav.js",
  "/manifest.webmanifest",
  "/assets/brand/wordmark-ink.svg",
  "/assets/brand/wordmark-white.svg",
  "/assets/brand/patch-tagline-ink.svg",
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
].concat(PAGES.filter(function (p) { return p !== "/"; })).concat(GUIDE_ASSETS).concat([
  "/assets/engineering-esp32-rgb-bridge/board-flashing-mac-320.webp",
  "/assets/engineering-esp32-rgb-bridge/board-flashing-mac-480.webp",
  "/assets/engineering-esp32-rgb-bridge/board-flashing-mac-640.webp",
  "/assets/engineering-esp32-rgb-bridge/board-flashing-mac-1600.webp",
  "/assets/engineering-esp32-rgb-bridge/board-installed-320.webp",
  "/assets/engineering-esp32-rgb-bridge/board-installed-480.webp",
  "/assets/engineering-esp32-rgb-bridge/board-installed-640.webp",
  "/assets/engineering-esp32-rgb-bridge/board-installed-720.webp",
  "/assets/engineering-esp32-rgb-bridge/board-usb-power-320.webp",
  "/assets/engineering-esp32-rgb-bridge/board-usb-power-480.webp",
  "/assets/engineering-esp32-rgb-bridge/board-usb-power-640.webp",
  "/assets/engineering-esp32-rgb-bridge/board-usb-power-900.webp",
  "/assets/engineering-esp32-rgb-bridge/lights-at-night-320.webp",
  "/assets/engineering-esp32-rgb-bridge/lights-at-night-480.webp",
  "/assets/engineering-esp32-rgb-bridge/lights-at-night-640.webp",
  "/assets/engineering-esp32-rgb-bridge/lights-at-night-968.webp",
  "/assets/covers/esp32/esp32-icon-light.svg",
  "/assets/covers/esp32/esp32-icon-dark.svg",
  "/assets/covers/esp32/esp32-cover-card-light-640.webp",
  "/assets/covers/esp32/esp32-cover-card-dark-640.webp",
  "/assets/covers/3dprinting/3dprinting-icon-light.svg",
  "/assets/covers/3dprinting/3dprinting-cover-card-light-640.webp",
  "/assets/covers/3dprinting/3dprinting-icon-dark.svg",
  "/assets/covers/3dprinting/3dprinting-cover-card-dark-640.webp",
  "/assets/covers/engineering/engineering-icon-light.svg",
  "/assets/covers/engineering/engineering-cover-card-light-640.webp",
  "/assets/covers/engineering/engineering-icon-dark.svg",
  "/assets/covers/engineering/engineering-cover-card-dark-640.webp",
  "/assets/covers/shop/shop-icon-light.svg",
  "/assets/covers/shop/shop-cover-card-light-640.webp",
  "/assets/covers/shop/shop-icon-dark.svg",
  "/assets/covers/shop/shop-cover-card-dark-640.webp"
]).concat(TOOL_SHELL);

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
      if (cached && !settled) {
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
   overwrite a newer copy. Only successful or already cached entries are recorded,
   and each key is removed once none of its requests remain in flight. */
const latestWrite = new Map();
const writeChains = new Map();
const inFlightWrites = new Set();
let writeCounter = 0;

function beginWrite(key) {
  if (!key) return null;
  writeCounter += 1;
  const token = { key: key, seq: writeCounter, writing: null, done: false };
  inFlightWrites.add(token);
  return token;
}

function noteCached(token, cached) {
  if (token && cached && !token.done && !latestWrite.has(token.key)) latestWrite.set(token.key, 0);
}

function putIfLatest(cache, key, response, token) {
  const seq = token.seq;
  if (seq >= (latestWrite.get(key) || 0)) latestWrite.set(key, seq);
  const previous = writeChains.get(key) || Promise.resolve();
  const copy = response;
  const next = previous.then(function () {
    if (seq < (latestWrite.get(key) || 0)) return undefined;
    return cache.put(key, copy);
  }).catch(function () { /* Storage may be full. */ });
  writeChains.set(key, next);
  token.writing = next;
  return next;
}

function finishWrite(token) {
  if (!token || token.done) return Promise.resolve();
  return Promise.resolve(token.writing).then(function () {
    if (token.done) return;
    token.done = true;
    inFlightWrites.delete(token);
    for (const other of inFlightWrites) {
      if (other.key === token.key) return;
    }
    latestWrite.delete(token.key);
    writeChains.delete(token.key);
  });
}

self.addEventListener("fetch", function (event) {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    const key = pageKey(url.pathname);
    if (url.pathname.startsWith("/tools/")) {
      const client = event.resultingClientId || event.clientId || "";
      const seq = key ? beginWrite(key) : null;
      let savedCache = null;
      const cacheReady = caches.open(CACHE_NAME).then(function (cache) { savedCache = cache; return cache; });
      const network = cacheReady.then(async function () {
        const response = await fetch(request, { cache: "no-cache" });
        let writing = null;
        if (response.ok && key) {
          writing = putIfLatest(savedCache, key, response.clone(), seq);
          clearToolPageFallback(client);
        }
        return { response: response, writing: writing };
      });
      event.waitUntil(network.then(function (result) { return result.writing; })
        .catch(function () { /* Offline or storage unavailable. */ })
        .then(function () { return finishWrite(seq); }));
      async function lookup() {
        const cached = key ? await (await cacheReady).match(key) : null;
        noteCached(seq, cached);
        return cached;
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
        function () { markToolPageFallback(client); }
      ));
      return;
    }
    const seq = key ? beginWrite(key) : null;
    const navigation = (async function () {
      try {
        const cache = await caches.open(CACHE_NAME);
        try {
          const response = await fetch(request);
          if (response.ok && key) {
            event.waitUntil(putIfLatest(cache, key, response.clone(), seq));
          }
          return response;
        } catch (error) {
          // Offline: serve this page if it is cached. Unknown paths keep their network error.
          const cached = key ? await cache.match(key) : null;
          noteCached(seq, cached);
          if (cached) return revalidated(cached);
          throw error;
        }
      } finally {
        if (seq) {
          const done = finishWrite(seq);
          try { event.waitUntil(done); } catch (error) { /* The event may already have finished. */ }
        }
      }
    })();
    event.respondWith(navigation);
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
      try {
        const response = await fetch(request, { cache: "no-cache" });
        if (response.ok && cache) {
          event.waitUntil(putIfLatest(cache, KERNEL_KEY, response.clone(), seq));
        }
        return response;
      } finally {
        const done = finishWrite(seq);
        try { event.waitUntil(done); } catch (error) { /* The event may already have finished. */ }
      }
    })());
    return;
  }

  // Precache one size of each shared cover; use it offline for other sizes.
  const cover = url.pathname.match(/^\/assets\/covers\/(esp32|3dprinting|engineering|shop)\/((?:esp32|3dprinting|engineering|shop)-cover-card-(?:light|dark))-(?:320|480|640|1600)\.webp$/);
  if (cover) {
    event.respondWith((async function () {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url.pathname);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) return response;
        const fallback = await cache.match("/assets/covers/" + cover[1] + "/" + cover[2] + "-640.webp");
        return fallback || response;
      } catch (error) {
        const fallback = await cache.match("/assets/covers/" + cover[1] + "/" + cover[2] + "-640.webp");
        if (fallback) return fallback;
        throw error;
      }
    })());
    return;
  }

  const toolAsset = url.pathname.startsWith("/tools/");
  const guideAsset = url.pathname.startsWith("/assets/engineering-esp32-rgb-bridge/") ||
    GUIDE_ASSETS.includes(url.pathname);
  if (toolAsset || guideAsset) {
    const key = assetKey(url.pathname);
    const client = event.clientId || "";
    const networkFirst = toolAsset && (
      /\.(html?|js|mjs|css|json|webmanifest)$/i.test(url.pathname) ||
      url.pathname.endsWith("/") || !!pageKey(url.pathname) ||
      ["document", "script", "style", "worker", "sharedworker", "manifest"].includes(request.destination)
    );
    const seq = beginWrite(key);
    let resolveRefresh;
    const refreshDone = new Promise(function (resolve) { resolveRefresh = resolve; });
    let finished = false;
    function endRefresh() {
      if (finished) return;
      finished = true;
      finishWrite(seq).then(resolveRefresh, resolveRefresh);
    }
    event.waitUntil(refreshDone);

    event.respondWith((async function () {
      let cache = null;
      async function lookup() {
        try {
          const cached = cache ? await cache.match(key) : null;
          noteCached(seq, cached);
          return cached;
        } catch (error) { return null; }
      }
      try { cache = await caches.open(CACHE_NAME); } catch (error) { /* Cache Storage unavailable. */ }

      async function refresh() {
        const response = await fetch(request, { cache: "no-cache" });
        if (response.ok) {
          if (cache) await putIfLatest(cache, key, response.clone(), seq);
          if (toolAsset) clearToolPageFallback(client);
        } else if (response.status >= 500) {
          const cached = await lookup();
          if (cached) return cached;
        }
        return response;
      }

      if (networkFirst) {
        const network = refresh();
        network.then(endRefresh, endRefresh);
        if (toolAsset && toolPageRecentlyFellBack(client)) {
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
      const refreshPromise = refresh().finally(endRefresh);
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
