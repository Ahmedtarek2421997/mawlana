// Keeps the app shell and the libraries on the phone so the page opens without internet.
// Data itself is handled by the page (saved copy + queue), not cached here.
const CACHE = 'mawlana-shell-v1';
const SHELL = ['./', './index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co')) return; // live data: never cached here

  e.respondWith(
    fetch(req).then(res => {
      const ok = res.ok || res.type === 'opaque';
      if (ok && (url.origin === self.location.origin || /jsdelivr|cdnjs|fonts\.g/.test(url.hostname))){
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
