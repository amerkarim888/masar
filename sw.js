/* مسار — service worker */
const CACHE = 'rehlti-v1.1.3';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './data.js',
  './app.js',
  './app2.js',
  './app3.js',
  './app4.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()).catch(() => {})
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504 });
      });
    })
  );
});

/* ---- تذكيرات ---- */
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    return clients.openWindow('./');
  })());
});

self.addEventListener('periodicsync', event => {
  if (event.tag !== 'rehlti-reminders') return;
  event.waitUntil((async () => {
    try {
      const cache = await caches.open('rehlti-meta');
      const res = await cache.match('./__reminder');
      if (!res) return;
      const st = await res.json();
      const todayStr = new Date().toISOString().slice(0, 10);
      if (!st.enabled || st.pending <= 0 || st.lastFired === todayStr) return;
      await self.registration.showNotification('رحلتي — فاضل ' + st.pending + ' مهمة النهاردة', {
        body: 'خطوة واحدة تكفي. افتح رحلتي وشوف اللي عليك.',
        icon: './icons/icon-192.png', badge: './icons/icon-192.png',
        tag: 'rehlti-daily', dir: 'rtl', lang: 'ar'
      });
      st.lastFired = todayStr;
      await cache.put('./__reminder', new Response(JSON.stringify(st), { headers: { 'Content-Type': 'application/json' } }));
    } catch (e) { /* تجاهل */ }
  })());
});
