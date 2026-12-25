/* 《中國歷史知多少：時空文物修復師》Service Worker v1.1.0
   同源資源：先網絡、後快取；離線時可繼續使用已載入的版本。 */
const VERSION = "1.1.0";
const CACHE = `shiguang-xiufu-v${VERSION}`;
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/css/app.css",
  "./assets/js/app.js",
  "./assets/js/content.js",
  "./assets/js/logic.js",
  "./assets/js/store.js",
  "./assets/js/icons.js",
  "./assets/js/art.js",
  "./assets/js/sharecard.js",
  "./assets/js/puzzle-shapes.js",
  "./assets/icons/favicon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/maskable-512.png",
  "./assets/photos/qin-terracotta.webp",
  "./assets/photos/han-wuzhu.webp",
  "./assets/photos/tang-sancai-horse.webp",
  "./assets/photos/song-movable-type.webp",
  "./assets/photos/ming-blue-white-vase.webp",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("shiguang-xiufu-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === "navigate") {
          const fallback = await caches.match("./index.html");
          if (fallback) return fallback;
        }
        return new Response("目前離線，請重新連線後再試。", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }),
  );
});
