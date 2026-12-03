/*
 * NexHR service worker. Deliberately small:
 *  - build assets (/_next/static, icons, logos) are cached so the app opens fast;
 *  - pages and data are ALWAYS fetched from the network and never stored, because they hold private HR data;
 *  - when the device is offline, page loads show /offline.html instead of the browser error page.
 */
const VERSION = "nexhr-v1";
const SHELL = ["/offline.html", "/pwa/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Page loads: network only, with an offline screen as the fallback.
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }

  // Fingerprinted build files and static images never change under the same URL: cache first.
  const isStatic = url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/pwa/") || /^\/nexhr-[\w-]+\.png$/.test(url.pathname);
  if (!isStatic) return;
  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    })),
  );
});
