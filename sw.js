/*
  v3 — network-first for the app's own code, cache-first for icons.

  v1 was cache-first for everything, which meant a new index.html uploaded to
  GitHub would never be seen: the old copy kept being served from the cache.
  Bumping the cache name clears that, and network-first keeps it from
  happening again, while still working with no signal.
*/
const CACHE = 'hours-til-v3';

const CODE = ['./', './index.html', './engine.js'];
const STATIC = ['./manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CODE.concat(STATIC))).catch(() => {}));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('hours-til-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isCode(url) {
  const p = new URL(url).pathname;
  return p.endsWith('/') || p.endsWith('.html') || p.endsWith('.js');
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;

  if (isCode(e.request.url)) {
    // Fresh when online, cached when not.
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(hit =>
      hit || fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      })
    )
  );
});
