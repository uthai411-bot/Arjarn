// Botopia service worker: kept only so the app can be installed to the home screen.
// It has NO fetch handler on purpose. The old one sent every request (page chunks, the
// play-together event stream, room requests) through respondWith(fetch(...)) for an offline
// copy that was never saved, so it only added a worker hop to everything. Without a fetch
// handler the browser skips the worker completely, and pages always load files that match
// the deployed build. Bump CACHE when this file changes so old workers update and clean up.
const CACHE = "ajarn-v3";

self.addEventListener("install", (e) => {
  e.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
