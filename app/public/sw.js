// w8n Service Worker — Minimal no-interception lifecycle
// Removes legacy tus.kac.pw subdomain hijack.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});
