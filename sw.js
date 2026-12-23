/* Service worker: red primero y, sin conexión, la copia guardada. */
const CACHE = 'lab-ensayos-v2';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'js/model.js', 'js/app.js', 'js/tabs.js', 'js/pwa.js',
  'js/hardness-model.js', 'js/hardness.js',
  'js/resilience-model.js', 'js/resilience.js',
  'js/fatigue-model.js', 'js/fatigue.js',
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  // El widget de Lienzo Web comparte dominio: va siempre directo a la red
  if (e.request.method !== 'GET' || new URL(e.request.url).pathname.startsWith('/lienzo-web/')) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
