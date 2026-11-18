// Service worker: caches the whole app so it works offline.
const CACHE = "apothecary-582299fb93";
const FILES = [
  "./",
  "./.nojekyll",
  "./css/app.css",
  "./fonts/AtkinsonHyperlegible-Bold.ttf",
  "./fonts/AtkinsonHyperlegible-Regular.ttf",
  "./fonts/OFL.txt",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./img/cover.jpg",
  "./img/farm.jpg",
  "./img/frenchies.jpg",
  "./img/herbs/aloe-vera.jpg",
  "./img/herbs/arnica.jpg",
  "./img/herbs/boswellia.jpg",
  "./img/herbs/calendula.jpg",
  "./img/herbs/chamomile.jpg",
  "./img/herbs/dandelion.jpg",
  "./img/herbs/devils-claw.jpg",
  "./img/herbs/echinacea.jpg",
  "./img/herbs/garlic.jpg",
  "./img/herbs/ginger.jpg",
  "./img/herbs/lavender.jpg",
  "./img/herbs/lemon-balm.jpg",
  "./img/herbs/nettle.jpg",
  "./img/herbs/peppermint.jpg",
  "./img/herbs/rosemary.jpg",
  "./img/herbs/sage.jpg",
  "./img/herbs/st-johns-wort.jpg",
  "./img/herbs/thyme.jpg",
  "./img/herbs/turmeric.jpg",
  "./img/herbs/valerian.jpg",
  "./img/herbs/white-willow.jpg",
  "./index.html",
  "./js/app.js",
  "./js/art.js",
  "./js/herbs.js",
  "./js/photos.js",
  "./js/recipes.js",
  "./js/sources.js",
  "./manifest.webmanifest",
  "./tests/test_app.py"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match("./index.html"))));
});
