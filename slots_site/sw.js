// Frontier Casino app shell: network first, cached copy when offline (spins always need the server)
const C = 'frontier-v20';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'play.html', 'slots.js', 'icon-192.png']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/slots/')) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request))); });
// money-landed notices (Dec 19 2026): the games server pushes "Deposit landed: $20.00" to a cash player who turned notices on
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Frontier Casino', { body: d.body || 'Money landed on your account', tag: d.tag || 'fc-money', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || '/slots/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || '/slots/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => { const w = list.find(c => new URL(c.url).pathname.startsWith('/slots/')); return w ? w.focus() : self.clients.openWindow(url); }));
});
