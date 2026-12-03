/**
 * BuildSmart Kenya - Progressive Web App Service Worker
 * Provides offline caching for calculators, schedules, and assets on rural construction sites.
 */

const CACHE_NAME = 'bsk-cache-v2';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
];

// Install: precache essential shell assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate: purge stale caches and claim clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Fetch: Strategy depending on request type
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle GET requests and skip HTTP byte-range streaming (e.g. MP4 video chunks)
  if (request.method !== 'GET' || request.headers.has('range')) {
    return;
  }

  const url = new URL(request.url);

  // Bypass chrome extensions or non-HTTP schemes
  if (!url.protocol.startsWith('http')) return;

  // Never cache backend API calls, Vite dev client internals, or Google Auth / Firestore calls
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/@vite') ||
    url.pathname.startsWith('/node_modules/') ||
    url.hostname.includes('firestore.googleapis.com') ||
    url.hostname.includes('identitytoolkit.googleapis.com') ||
    url.hostname.includes('securetoken.googleapis.com')
  ) {
    return;
  }

  // Handle HTML document navigation (network-first with offline fallback to cached shell)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = (await cache.match('/index.html')) || (await cache.match('/'));
        return (
          cached ||
          new Response(
            '<!doctype html><html><body style="background:#07101D;color:#fff;font-family:sans-serif;padding:2rem;"><h2>Offline Mode</h2><p>Unable to reach the server. Please reload once signal returns.</p></body></html>',
            { status: 503, headers: { 'Content-Type': 'text/html' } }
          )
        );
      })
    );
    return;
  }

  // Handle static assets & Google Fonts: Stale-While-Revalidate with guaranteed Response fallback
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            (request.destination === 'style' ||
              request.destination === 'script' ||
              request.destination === 'font' ||
              request.destination === 'image' ||
              url.hostname.includes('fonts.googleapis.com') ||
              url.hostname.includes('fonts.gstatic.com'))
          ) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => cachedResponse || Response.error());

      return cachedResponse || fetchPromise;
    })
  );
});
