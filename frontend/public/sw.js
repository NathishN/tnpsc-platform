const CACHE_NAME = 'tnpsc-academy-v2';
const API_CACHE_NAME = 'tnpsc-academy-api-v2';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
];

const OFFLINE_CACHEABLE_API_PREFIXES = [
  '/api/v1/syllabus',
  '/api/v1/current-affairs',
  '/api/v1/revision/dashboard',
  '/api/v1/content/chapters',
  '/api/v1/aptitude/formulas',
  '/api/v1/tamil-grammar/chapters',
  '/api/v1/thirukkural/couplets',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([CACHE_NAME, API_CACHE_NAME]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => !validCaches.has(key)).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache authentication or admin endpoints
  if (url.pathname.startsWith('/api/v1/auth') || url.pathname.startsWith('/api/v1/admin')) {
    return;
  }

  // Network-first with cache fallback for safe read-only curriculum/revision APIs
  const isCacheableApi = OFFLINE_CACHEABLE_API_PREFIXES.some((prefix) =>
    url.pathname.startsWith(prefix)
  );
  if (isCacheableApi) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(API_CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // SPA navigation fallback to cached index.html when offline
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Stale-while-revalidate for local static assets
  if (!url.pathname.startsWith('/api')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const fetchPromise = fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const clone = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
            }
            return networkResponse;
          })
          .catch(() => cached);

        return cached || fetchPromise;
      })
    );
  }
});
