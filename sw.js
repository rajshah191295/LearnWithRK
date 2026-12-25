/* RK Innovation · Learn With RK — service worker (offline use).
 *
 * - Pages (HTML): network first, so visitors always get the latest lesson; the cached copy is the
 *   fallback when offline.
 * - Scripts, styles, JSON data, fonts and images: stale-while-revalidate (fast from the cache,
 *   refreshed in the background).
 * - Only the shell is precached; everything else is cached as the visitor opens it, so a lesson
 *   that was opened once works offline afterwards.
 * Bump VERSION when the caching rules change: old caches are deleted on activate.
 */
'use strict';
var VERSION = 'rk-v4';
var SHELL = 'shell-' + VERSION, PAGES = 'pages-' + VERSION, ASSETS = 'assets-' + VERSION;
var MAX_PAGES = 400, MAX_ASSETS = 1200;
var PRECACHE = [
  './', 'index.html', 'manifest.webmanifest',
  'assets/js/rk.js', 'assets/js/site.ja.js', 'assets/css/rk.css', 'assets/css/hub.css', 'assets/css/schools.css', 'assets/css/learn.css', 'assets/js/site-schools.js', 'assets/js/site-learn.js',
  'courses/live-learning/assets/js/player.js', 'courses/live-learning/assets/css/style.css',
  'assets/img/icon-192.png',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) {
    // one missing file must not stop the install
    return Promise.all(PRECACHE.map(function (u) {
      return c.add(new Request(u, { cache: 'reload', mode: /^https?:/.test(u) ? 'no-cors' : 'same-origin' })).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  var keep = [SHELL, PAGES, ASSETS];
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return keep.indexOf(k) < 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function trim(name, max) {
  caches.open(name).then(function (c) {
    c.keys().then(function (keys) {
      if (keys.length > max) Promise.all(keys.slice(0, keys.length - max).map(function (k) { return c.delete(k); }));
    });
  });
}

function isPage(req) {
  return req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') >= 0;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var same = url.origin === self.location.origin;
  var font = /^https:\/\/fonts\.(googleapis|gstatic)\.com$/.test(url.origin);
  if (!same && !font) return;
  if (same && url.pathname.indexOf(new URL('./', self.location).pathname) !== 0) return;   // outside our scope

  if (same && isPage(req)) {
    // network first; the query (?lang=) does not change the HTML, so ignore it in the cache
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) {
        var copy = res.clone();
        caches.open(PAGES).then(function (c) { c.put(url.origin + url.pathname, copy); trim(PAGES, MAX_PAGES); });
      }
      return res;
    }).catch(function () {
      return caches.match(url.origin + url.pathname, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match(req, { ignoreSearch: true });
      }).then(function (hit) {
        return hit || new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline</title>' +
          '<div style="font:16px/1.6 system-ui,sans-serif;padding:32px;max-width:560px">' +
          '<p><b>You are offline</b> and this page has not been opened on this device yet. Pages you have opened before still work.</p>' +
          '<p lang="ja"><b>オフラインです。</b>このページはまだこの端末で開いたことがありません。一度開いたページはオフラインでも使えます。</p>' +
          '<p><a href="' + new URL('index.html', self.location).href + '">Home · ホーム</a></p></div>',
          { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      });
    }));
    return;
  }

  if (font || /\.(js|css|json|webmanifest|png|jpe?g|gif|svg|webp|ico|woff2?|ttf)$/i.test(url.pathname)) {
    // stale-while-revalidate
    e.respondWith(caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res.ok || res.type === 'opaque') {
          var copy = res.clone();
          caches.open(ASSETS).then(function (c) { c.put(req, copy); trim(ASSETS, MAX_ASSETS); });
        }
        return res;
      }).catch(function () { return hit; });
      if (hit) { e.waitUntil(net.then(function () {}, function () {})); return hit; }
      return net;
    }));
  }
});
