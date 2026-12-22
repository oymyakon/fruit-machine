// Service worker for the fruit machine PWA — caches everything for offline play.
var CACHE = 'fruit-machine-v2';
var ASSETS = [
  './',
  './index.html',
  './fruit-machine.webmanifest',
  './icons/fruit-machine-192.png',
  './icons/fruit-machine-512.png',
  './icons/fruit-machine-180.png',
  './icons/fruit-machine-maskable-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(ASSETS); })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        if (name !== CACHE) return caches.delete(name);
      }));
    })
  );
  self.clients.claim();
});

// Cache-first: serve from cache, fall back to network (and cache new files).
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      return cached || fetch(event.request).then(function (response) {
        if (response.ok) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        }
        return response;
      });
    })
  );
});
