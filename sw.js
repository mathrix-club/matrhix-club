/*
 * Offline copy of the site, so the Study Hub and both sandboxes open with no connection.
 * Pages and data/*.json come from the network first (the cache is the fallback);
 * every other file of this site comes from the cache first. Other sites (Drive, YouTube, the form) are never cached.
 * Only files a visit already loaded are saved, so this costs no extra data.
 * When a file with a new ?v= number is cached, the old copy of that file is deleted.
 */
var CACHE = 'mathrix-site';

// the page itself is saved on install; the page then sends the list of files it loaded (see js/app.js)
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.add('./'); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('message', function (e) {
  var urls = (e.data && e.data.cache) || [];
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(urls.filter(function (u) { return new URL(u).origin === location.origin; }).map(function (u) {
      return c.match(u).then(function (hit) { return hit || fetch(u).then(function (res) { if (res.ok) put(new Request(u), res); }); }).catch(function () {});
    }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function put(req, res) {
  caches.open(CACHE).then(function (c) {
    var u = new URL(req.url);
    if (u.search) c.keys().then(function (ks) {
      ks.forEach(function (k) { var o = new URL(k.url); if (o.pathname === u.pathname && o.search !== u.search) c.delete(k); });
    });
    c.put(req, res);
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate' || /\.json$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) put(req, res.clone());
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('./'); });
    }));
  } else {
    e.respondWith(caches.match(req).then(function (r) {
      return r || fetch(req).then(function (res) { if (res.ok) put(req, res.clone()); return res; });
    }));
  }
});
