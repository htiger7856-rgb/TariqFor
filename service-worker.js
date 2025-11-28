const CACHE_NAME = 'billing-app-v1';
const ASSETS = [
  '.',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
];

self.addEventListener('install', (ev) => {
  ev.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k=> { if(k !== CACHE_NAME) return caches.delete(k); } )))
    .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  // Network-first for CDN libs, Cache-first for local assets
  if (req.url.includes('cdnjs.cloudflare.com')) {
    ev.respondWith(fetch(req).catch(()=>caches.match(req)));
    return;
  }
  ev.respondWith(
    caches.match(req).then(resp => resp || fetch(req).then(r => {
      // update cache for GET
      if(req.method === 'GET' && req.url.startsWith(self.location.origin)) {
        caches.open(CACHE_NAME).then(cache=> cache.put(req, r.clone()));
      }
      return r;
    }).catch(()=> caches.match('./index.html')))
  );
});
