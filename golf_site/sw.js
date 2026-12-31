// Lone Star Links offline cache. build.js fills the precache list with every file in dist/ and stamps the version.
const V = 'lsl-myb81l3h';
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(["./","art/bay/booster.webp","art/bay/fire.webp","art/bay/flame.webp","art/bay/island.webp","art/bay/puff.webp","art/bay/rocket.webp","art/bay/site.webp","art/face.jpg","art/golfer.bin","art/head.bin","art/tex/cart_path.jpg","art/tex/grass_deep.jpg","art/tex/grass_fairway.jpg","art/tex/grass_rough.jpg","art/tex/green.jpg","art/tex/sand.jpg","art/tex/sky.jpg","art/trees/bush.webp","art/trees/forest.webp","art/trees/housea.webp","art/trees/houseb.webp","art/trees/leaves.webp","art/trees/maple.webp","art/trees/mesq_tidy.webp","art/trees/mesquite.webp","art/trees/oak.webp","art/trees/oakb.webp","art/trees/palm.webp","art/trees/pine.webp","art/trees/poplar.webp","art/trees/reedsp.webp","art/trees/shrubazalea.webp","art/trees/shrubbox.webp","art/trees/shrubflower.webp","art/trees/shrubtexas.webp","art/trees/skyline.webp","art/trees/topa.webp","art/trees/topb.webp","art/trees/topmesq.webp","art/trees/toppalm.webp","art/trees/treebark.webp","art/trees/young.webp","auto.js","bay.js","golf.js","golfer.js","head.js","howto.js","icon-192.png","icon-512.png","lobby.js","main.js","manifest.webmanifest","myface.js","net.js","oldgolfer.js","sfx.js","tex.js","three.module.min.js","trees3d.js","ui.js","venue.js","world.js"])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || /\/face\/[^/]+$|\/golf\/look\//.test(new URL(e.request.url).pathname)) return; /* the face finder and players' pictures: the browser's own cache */ e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./')))); });
// Turn alerts (Web Push from the games server): payload {title, body, code, url, tag, kind}
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Lone Star Links', { body: d.body || "It's your turn", tag: d.tag || 'lsl', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', data: { code: d.code || null, url: d.url || './' } }));
});
// tap = ONE click into that game (Dec 13 2026, Steve: "For new game alert. One click to the game."). The game to open is also left in a
// small cache entry, so a window that was asleep (iOS) still opens it the moment it comes back; a closed app opens straight at ?game=CODE.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {}, url = new URL(d.url || './', self.registration.scope).href;
  e.waitUntil((d.code ? caches.open('lsl-pending').then(c => c.put('/__lsl_open', new Response(JSON.stringify({ code: d.code, at: Date.now() })))).catch(() => {}) : Promise.resolve())
    .then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true })).then(list => {
      const w = list.find(c => c.url.startsWith(self.registration.scope));
      if (!w) return self.clients.openWindow(url);
      return Promise.resolve(w.focus ? w.focus() : w).then(() => w.postMessage({ type: 'lsl-open', code: d.code }), () => { w.postMessage({ type: 'lsl-open', code: d.code }); return self.clients.openWindow(url); });
    }));
});
