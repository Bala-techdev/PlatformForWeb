// Formzilo offline Service Worker cache
const CACHE_NAME = 'formzilo-offline-dev';
const CORE_SHELL_URLS = [
  '/',
  '/index.html',
  '/document-tools',
  '/student-tools',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/toolkit.svg',
  /* SHELL_CHUNKS */
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_SHELL_URLS.map((url) =>
        url.startsWith('/assets/') ? url : new Request(url, { cache: 'reload' })
      )))
      // Keep the previous worker active if any required asset is unavailable.
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                (key.startsWith('examsnap-offline-') || key.startsWith('formzilo-offline-')) &&
                key !== CACHE_NAME
            )
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  const currentCache = caches.open(CACHE_NAME);
  // Network-first for HTML documents so updated routes/SEO always stay fresh,
  // falling back cleanly to cached route or root shell offline.
  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(currentCache.then(cache => cache.put(request, copy)).catch(() => {}));
          }
          return response;
        })
        .catch(async () => {
          const cache = await currentCache;
          const cachedExact = await cache.match(request);
          if (cachedExact) return cachedExact;
          const cachedIndex = await cache.match('/');
          return cachedIndex || Response.error();
        })
    );
    return;
  }

  // Vite asset filenames already include a content hash.
  event.respondWith((async () => {
    const cache = await currentCache;
    const cached = await cache.match(request);
    if (cached && url.pathname.startsWith('/assets/')) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.status !== 206) {
        event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
      }
      return response;
    } catch {
      return cached || Response.error();
    }
  })());
});
