// Blob service worker: offline support with a versioned cache.
// Bump CACHE_VERSION to ship an update (the file change itself triggers the SW update).
var CACHE_VERSION = 'v14';
var CACHE_PREFIX = 'blob-cache-';
var CACHE = CACHE_PREFIX + CACHE_VERSION;
var CORE = ['./', './index.html', './manifest.json', './favicon.png', './words.js'];
var WORDS_URL = new URL('./words.js', self.location.href).href;
var OPTIONAL = ['./icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    var cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    // icons are nice-to-have: a missing one must not break installation
    await Promise.all(OPTIONAL.map(function (url) {
      return cache.add(url).catch(function () {});
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.map(function (key) {
      if (key.startsWith(CACHE_PREFIX) && key !== CACHE) return caches.delete(key);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    // network first so deployed updates arrive; cached page when offline
    event.respondWith((async function () {
      try {
        return await fetch(req);
      } catch (err) {
        var cache = await caches.open(CACHE);
        return (await cache.match(req)) || (await cache.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  // Revalidate words online so editing the list alone is enough to update it.
  var isWordList = req.url === WORDS_URL;
  event.respondWith((async function () {
    var cache = await caches.open(CACHE);
    var hit = await cache.match(req);
    if (hit && !isWordList) return hit;
    try {
      var res = await (isWordList ? fetch(req, { cache: 'no-cache' }) : fetch(req));
      if (res.ok && res.type === 'basic') {
        await cache.put(req, res.clone()).catch(function () {});
      }
      return res.ok ? res : hit || res;
    } catch (err) {
      return hit || Response.error();
    }
  })());
});
