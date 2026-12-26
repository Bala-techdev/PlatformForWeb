// Formzilo offline Service Worker cache
const CACHE_NAME = 'formzilo-offline-dev';
const OCR_FILES = /* OCR_INTEGRITY */ null;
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

function isFormziloCacheKey(key) {
  return key.startsWith('examsnap-offline-') || key.startsWith('formzilo-offline-');
}

function isSameOriginSource(event) {
  if (!event?.source?.url) return true;
  try {
    return new URL(event.source.url).origin === self.location.origin;
  } catch {
    return false;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(
          CORE_SHELL_URLS.map((url) =>
            url.startsWith('/assets/') ? url : new Request(url, { cache: 'reload' })
          )
        )
      )
    // Never call skipWaiting() here: updates wait until the user explicitly
    // approves activation or all previous-version tabs are closed.
    // On a first install (no active worker), the browser activates automatically.
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const [keys, controlledClients] = await Promise.all([
        caches.keys(),
        self.clients.matchAll({ type: 'window', includeUncontrolled: false }),
      ]);
      const obsoleteAppCaches = keys.filter((key) => isFormziloCacheKey(key) && key !== CACHE_NAME);
      const isFirstInstall = obsoleteAppCaches.length === 0 && controlledClients.length === 0;

      // Always drop legacy examsnap-* caches. Defer deleting prior formzilo-offline-*
      // caches when multiple tabs are still open during an update transition so
      // un-reloaded tabs keep their cached assets until the next clean activation.
      const deferFormziloCleanup = controlledClients.length > 1;
      const toDelete = obsoleteAppCaches.filter(
        (key) => key.startsWith('examsnap-offline-') || !deferFormziloCleanup
      );
      await Promise.all(toDelete.map((oldKey) => caches.delete(oldKey)));

      // Claim uncontrolled clients only on true first installation so offline
      // tools (including OCR) work on the initial visit without hijacking active
      // sessions during updates.
      if (isFirstInstall) {
        await self.clients.claim();
      }
    })()
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'CACHE_OCR_VIEW' && event.source?.url && Array.isArray(data.assets)) {
    const { pathname, origin } = new URL(event.source.url);
    if (
      origin !== self.location.origin ||
      !/^\/(?:ta\/|hi\/)?(?:image-to-text|hindi-ocr|tamil-ocr|pdf-to-word)\/?$/.test(pathname)
    ) {
      return;
    }
    // Only public hashed chunks and the clean route, never the original query.
    const assets = data.assets.filter(
      (name) =>
        typeof name === 'string' &&
        /^\/assets\/[a-zA-Z0-9_-]+-[a-zA-Z0-9_-]{8}\.(js|css)$/.test(name)
    );
    event.waitUntil(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        await Promise.allSettled(
          [...new Set([pathname, ...assets])].map(async (path) => {
            if (!(await cache.match(path))) await cache.add(path);
          })
        );
      })().catch(() => {})
    );
  }
  if (data.type === 'SKIP_WAITING') {
    if (!isSameOriginSource(event)) return;
    event.waitUntil(self.skipWaiting());
  }
  if (data.type === 'CLEAR_CACHES') {
    if (!isSameOriginSource(event)) return;
    event.waitUntil(
      caches
        .keys()
        .then((keys) => Promise.all(keys.filter(isFormziloCacheKey).map((k) => caches.delete(k))))
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }
  // Never cache API calls or uploaded/generated file blobs.
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  const currentCache = caches.open(CACHE_NAME);
  if (url.pathname.startsWith('/ocr/')) {
    const integrity = OCR_FILES?.[url.pathname];
    if (!integrity || url.search || request.headers.has('range')) return;
    event.respondWith(
      (async () => {
        const cache = await currentCache.catch(() => null);
        const hit = await cache?.match(request);
        if (hit) return hit;
        const response = await fetch(request, { integrity, redirect: 'error' });
        if (cache && response.status === 200) {
          await cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      })()
    );
    return;
  }

  // Network-first for HTML documents so updated routes/SEO always stay fresh,
  // falling back cleanly to cached route or root shell offline.
  // Never cache HTML URLs containing query parameters (may hold user settings/inputs).
  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    const canCacheNav = !url.search;
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok && canCacheNav) {
            const copy = response.clone();
            event.waitUntil(
              currentCache.then((cache) => cache.put(request, copy)).catch(() => {})
            );
          }
          return response;
        })
        .catch(async () => {
          const cache = await currentCache;
          const cachedExact = await cache.match(url.pathname);
          if (cachedExact) return cachedExact;
          const cachedIndex = await cache.match('/');
          return cachedIndex || Response.error();
        })
    );
    return;
  }

  // Vite asset filenames already include a content hash.
  event.respondWith(
    (async () => {
      const cache = await currentCache;
      const cached = await cache.match(request);
      if (cached && url.pathname.startsWith('/assets/')) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.status !== 206 && !url.search) {
          event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
        }
        return response;
      } catch {
        return cached || Response.error();
      }
    })()
  );
});
