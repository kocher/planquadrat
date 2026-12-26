/* Offline-Betrieb: alles vorab speichern, online zuerst das Netz fragen (max. 2,5 s), sonst Cache. */
const CACHE = 'planquadrat-9';
const DATEIEN = ['./', 'index.html', 'css/style.css', 'js/logic.js', 'js/art.js', 'js/app.js',
  'js/faelle/sternwarte.js', 'js/faelle/sammlung.js', 'manifest.webmanifest', 'icons/logo.svg', 'icons/icon-192.png',
  'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('planquadrat-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const alt = await cache.match(e.request, { ignoreSearch: true });
    const netz = fetch(e.request).then((a) => { if (a.ok) cache.put(e.request, a.clone()); return a; });
    if (!alt) return netz.catch(async () => (e.request.mode === 'navigate' && await cache.match('./')) || Response.error());
    netz.catch(() => {});
    return Promise.race([
      netz.then((a) => (a.ok ? a : alt)).catch(() => alt),
      new Promise((ok) => setTimeout(() => ok(alt), 2500)),
    ]);
  })());
});
