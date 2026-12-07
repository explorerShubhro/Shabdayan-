/* Shabdayan service worker — network-first so visitors always get the newest version.
   Bump VERSION when you want to force-refresh the offline cache. */
const VERSION = 'v1';
const CACHE = 'shabdayan-' + VERSION;
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('admin.html')) return;   // never cache admin / 3rd-party / API calls
  e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(ch => ch.put(r, c)); return res; }).catch(() => caches.match(r)));
});
