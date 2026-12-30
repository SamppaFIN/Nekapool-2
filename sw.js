/* Nekapool 2 -sovelluksen service worker.
 * Verkko ensin: tulokset, pöytäkirja ja vetokassa ovat aina tuoreita.
 * Jos verkkoa ei ole, näytetään viimeksi ladattu versio välimuistista.
 * Muiden palvelimien pyyntöihin (live-palvelin, fontit, three.js) ei kosketa. */
var CACHE = 'nekapool2-v2';
var PERUS = ['./', 'index.html', 'manifest.webmanifest', 'img/ikoni-192.png', 'img/ikoni-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PERUS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || (req.mode === 'navigate' ? caches.match('./') : Response.error());
    });
  }));
});
