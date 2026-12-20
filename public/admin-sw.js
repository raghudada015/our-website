// Lightweight network-only Service Worker enabling 1-tap Chrome/Android
// standalone installation of /admin without caching live desk API responses.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Network-only: allow normal live network responses for Supabase & Admin APIs.
});
