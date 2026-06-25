const CACHE_NAME = 'modern-notes-cache-v2';
const scopeUrl = self.registration.scope;
const scopePath = new URL(scopeUrl).pathname;
const appShellUrls = ['', 'index.html', 'manifest.webmanifest', 'icons/icon-192.svg', 'icons/icon-512.svg'].map(path => new URL(path, scopeUrl).toString());

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(appShellUrls))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const request = event.request;
  const url = new URL(request.url);

  // Only handle same-origin requests inside this app's deployment scope.
  if (url.origin !== location.origin || !url.pathname.startsWith(scopePath)) return;

  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request).then(response => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => {
        if (cached) return cached;
        if (request.mode === 'navigate') return caches.match(new URL('index.html', scopeUrl).toString());
        return undefined;
      });
      return cached || network;
    })
  );
});
