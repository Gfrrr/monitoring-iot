const CACHE = "iot-v3";
const FILES = [
  "./", "./index.html", "./manifest.json",
  "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png",
  "./logo-kampus.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  // Data sensor Blynk jangan pernah di-cache
  if (req.method !== "GET" || req.url.includes("/external/api/") || !req.url.startsWith("http")) return;

  e.respondWith(
    fetch(req)
      .then(r => {
        if (r && (r.ok || r.type === "opaque")) {
          const salinan = r.clone();
          caches.open(CACHE).then(c => c.put(req, salinan));
        }
        return r;
      })
      .catch(() =>
        caches.match(req).then(hit =>
          hit || (req.mode === "navigate" ? caches.match("./index.html") : Response.error())
        )
      )
  );
});
