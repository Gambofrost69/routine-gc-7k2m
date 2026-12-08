// Cache semplice: network-first, con ripiego sulla cache quando manca la rete.
const CACHE = 'routine-v4';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'css/app.css',
  'js/store.js', 'js/app.js', 'js/data/routine.js', 'js/rotation.js', 'js/data/menu.js', 'js/data/training.js', 'js/data/exImages.js',
  'js/shopping.js', 'js/views/oggi.js', 'js/views/settimana.js', 'js/views/spesa.js',
  'js/views/menu.js', 'js/views/indicatori.js', 'js/views/allenamenti.js', 'js/backup.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
