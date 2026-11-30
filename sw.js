/* सावळी GP app shell. Caches only the shell. Portal data is never cached. */
var V = 'sawali-shell-v3';
var SHELL = ['./', 'index.html', 'offline.html', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(function () { return caches.match('offline.html'); })); return; }
  e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request); }));
});
/* Push is ready for later: when a push service is added, the server sends {title, body, url}. */
self.addEventListener('push', function (e) {
  var d = {}; try { var j = e.data ? e.data.json() : {}; d = j.data || j.notification || j; } catch (x) { d = { title: 'सावळी ग्रामपंचायत', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'सावळी ग्रामपंचायत', { body: d.body || '', icon: 'tp-192.png', badge: 'tp-192.png', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (cs) { if (cs.length) return cs[0].focus(); return self.clients.openWindow((e.notification.data && e.notification.data.url) || './'); }));
});
