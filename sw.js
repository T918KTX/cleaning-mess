// Cleaning mess — service worker: the app shell (page, manifest, icons) cached on install = the app opens without internet.
// Cache first, then a check in the background: a new deploy changes VERSION (hash of the files, set by tools/gen_geocode_mobile.py)
// -> the new worker caches the new files and takes over; the page says so (next opening = new version). Data never pass through here
// (the package is read from a file, the work lives in IndexedDB).
const VERSION = 'cb538ccaf419', CACHE = 'cleaning-mess-' + VERSION;
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cleaning-mess-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit
    || (r.mode === 'navigate' ? caches.match('./index.html') : null).then(nav => nav || fetch(r))));
});
