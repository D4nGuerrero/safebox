/*
 * SafeBox service worker (scope /safebox/).
 *
 * Exists so the app is installable and can open offline. Strategy is always
 * network-first: every request goes to the network, and the cache is only a
 * fallback when the network fails. Successful same-origin GET responses under
 * /safebox/ are copied into the cache so the app shell works offline.
 *
 * Never touched: non-GET requests, and anything cross-origin (Dropbox API,
 * content and OAuth endpoints live on dropbox.com / dropboxapi.com).
 */
const CACHE = 'safebox-shell-v1';
const SCOPE_PATH = new URL(self.registration.scope).pathname; // "/safebox/"
const SHELL = [SCOPE_PATH, `${SCOPE_PATH}index.html`, `${SCOPE_PATH}manifest.webmanifest`];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('safebox-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Dropbox and other third parties
  if (!url.pathname.startsWith(SCOPE_PATH)) return;
  if (url.pathname === `${SCOPE_PATH}sw.js`) return;

  event.respondWith(networkFirst(request));
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok && response.type === 'basic') {
      cache.put(request, response.clone()).catch(() => undefined);
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const shell = (await cache.match(`${SCOPE_PATH}index.html`)) || (await cache.match(SCOPE_PATH));
      if (shell) return shell;
    }
    throw error;
  }
}
