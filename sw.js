/* Dusk Highway — オフライン動作用の Service Worker
   本体は index.html 1枚に全て内包しているので、これとアイコンを保存しておけば圏外でも遊べる。 */
var CACHE = "dusk-highway-v1";
var FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      /* 消すのは、このアプリの古い控え（dusk-highway-〜）だけ。同じ公開先（kiyotake1229.github.io）にあるほかのアプリの控えには触らない */
      return Promise.all(keys.filter(function (k) { return k.indexOf("dusk-highway-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* ネットワーク優先、失敗したらキャッシュ。CDN（three.js など）は素通し */
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () { return caches.match(e.request); })
  );
});
