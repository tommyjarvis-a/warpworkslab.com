/* Change the cache revision whenever published assets change. */
const CACHE_PREFIX = "warpworkslab-";
const CACHE_NAME = CACHE_PREFIX + "v0.5.0-coming-soon-2";
const PRECACHE = [
  "/",
  "/assets/styles.css",
  "/assets/main.js",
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
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async function (cache) {
      await cache.addAll(PRECACHE.map(function (url) {
        return new Request(url, { cache: "reload" });
      }));
      // The optional merch stylesheet is linked only from its removable section.
      const home = await cache.match("/");
      if (home && (await home.text()).includes('href="/assets/merch.css"')) {
        await cache.add(new Request("/assets/merch.css", { cache: "reload" }));
      }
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
      try {
        const response = await fetch(request);
        if (response.ok && (url.pathname === "/" || url.pathname === "/index.html")) {
          event.waitUntil(cache.put("/", response.clone()));
        }
        return response;
      } catch (error) {
        const cached = await cache.match("/");
        if (cached) return cached;
        throw error;
      }
    })());
    return;
  }

  if (url.pathname === "/assets/merch.css") {
    event.respondWith((async function () {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url.pathname);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) event.waitUntil(cache.put(url.pathname, response.clone()));
      return response;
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
