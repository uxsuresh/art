// Network first, so edits show at once; the saved copy is used when offline.
const CACHE = 'nere-1';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone();
    e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}));
    return res;
  }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
