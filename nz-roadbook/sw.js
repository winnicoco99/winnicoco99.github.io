/* 离线缓存：页面文件先读网络、失败读缓存；看过的地图瓦片存下来，没信号时也能看 */
const VER = 'nz-roadbook-v4';
const CORE = ['./', './index.html', './data.js?v=4', './manifest.json', './icon-192.png',
  './vendor/leaflet.css', './vendor/leaflet.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(VER).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nz-roadbook') && k !== VER && k !== VER + '-tiles').map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (/nz-trip\/tiles\//.test(req.url) || /(tile\.openstreetmap\.org|google\.com\/vt|arcgisonline\.com\/.*\/tile)\//.test(req.url)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      const cp = r.clone(); caches.open(VER + '-tiles').then(c => c.put(req, cp)); return r;
    })));
    return;
  }
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); }
    return r;
  }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html'))));
});
