// LifeOS Service Worker v1
// Minimal install-only SW — no caching complexity yet

const SW_VERSION = 'lifeos-sw-v1';

// Install — activate immediately, no caching
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

// Activate — claim all clients immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Fetch — pass through everything, no cache interception
// This keeps the app network-first and avoids stale state issues
self.addEventListener('fetch', (event) => {
  // Pass through to network — no caching in V1
  return;
});
