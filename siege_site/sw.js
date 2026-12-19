// Gulf Siege service worker: turn alerts only (Web Push from the games server). No caching.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Gulf Siege', { body: d.body || "It's your turn", tag: d.tag || 'siege', renotify: true, icon: 'icon-192.png', data: { code: d.code || null, url: d.url || './' } }));
});
// tap = straight into that game
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {}, url = new URL(d.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const w = list.find(c => c.url.startsWith(self.registration.scope));
    if (!w) return self.clients.openWindow(url);
    return Promise.resolve(w.focus ? w.focus() : w).then(() => w.postMessage({ type: 'gs-open', code: d.code }));
  }));
});
