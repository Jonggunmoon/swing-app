// 인터넷이 되면 항상 새로 받고, 안 되면 마지막으로 받은 화면과 자료를 보여 준다.
const BOX = 'swing-app-v7';
const FILES = ['./', 'style.css', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'meta.json', 'data.bin'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== BOX && k.startsWith('swing-app-')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const box = await caches.open(BOX);
    try {
      const res = await fetch(request, { cache: 'no-cache' });
      if (res.ok) await box.put(request, res.clone());
      return res;
    } catch (err) {
      const old = await box.match(request, { ignoreSearch: true });
      if (old) return new Response(old.body, { status: 200, headers: { ...Object.fromEntries(old.headers), 'x-saved': '1' } });
      throw err;
    }
  })());
});
