// Minimal service worker: makes the app installable and caches static assets only.
// In development, it clears old caches immediately.
const CACHE = "agrimitra-static-v2";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Let network handle all requests in development
  return;
});
