// 角栓スポッ: keeps the game playable offline once installed.
// Page: network first (so updates arrive), files: cache first. Bump VER when files change.
const VER = 'kakusen-v2';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'skin.jpg', 'plug-long-ivory.png', 'plug-thick-ivory.png', 'plug-thin-ivory.png',
  'fx-cut-red.png', 'fx-cut-gold.png', 'fx-burst.jpg', 'fx-card-front.png', 'fx-card-back.jpg',
  'sfx-cutin.mp3', 'sfx-reach.mp3', 'sfx-jackpot.mp3', 'sfx-reveal.mp3',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const put = res => {
    if (res && (res.ok || res.type === 'opaque')) {
      const copy = res.clone();
      caches.open(VER).then(c => c.put(req, copy));
    }
    return res;
  };
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(put).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(put)));
});
