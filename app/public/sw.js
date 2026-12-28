// Zorgt dat de app zonder internet opent en meldingen kan tonen. Versie en bestandenlijst worden bij het bouwen ingevuld.
const V = 'ef-__V__', FILES = __FILES__;
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('ef-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /^\/(o|ics|mcp|lees)\//.test(u.pathname)) return;
  if (u.pathname.startsWith('/api/file/')) return e.respondWith(caches.open('files').then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok && r.headers.get('content-type')?.startsWith('image/')) c.put(e.request, r.clone()); return r; }))); if (u.pathname.startsWith('/api/')) return;
  // De pdf-lezer is groot en komt pas binnen bij de eerste pdf; daarna blijft hij bewaard.
  if (u.pathname.startsWith('/pdfjs/')) return e.respondWith(caches.open('pdfjs-4.10.38').then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  // Zo ook de kaartsoftware: pas bij de eerste keer dat je de grote kaart opent.
  if (u.pathname.startsWith('/maplibre/')) return e.respondWith(caches.open('maplibre-6.22.0').then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  if (e.request.mode === 'navigate') return e.respondWith(caches.match('/', { cacheName: V }).then((r) => r || fetch(e.request))); e.respondWith(caches.match(e.request, { cacheName: V, ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
self.addEventListener('push', (e) => e.waitUntil((async () => { let m = {}; try { m = await (await fetch('/api/push-last', { headers: { 'x-ef': '1' } })).json(); } catch { /* offline */ } await self.registration.showNotification(m.title || 'Nieuws in EnviroFlow', { body: m.body || '', icon: '/img/icon-192.png', badge: '/img/badge.png', data: { url: m.url || '/' }, tag: m.at || 'ef' }); })()));
self.addEventListener('notificationclick', (e) => { e.notification.close(); const url = e.notification.data?.url || '/'; e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => { const c = l[0]; if (c) { c.postMessage({ go: url }); return c.focus(); } return self.clients.openWindow(url); })); });
