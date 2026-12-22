// Opens instantly and survives a dropped connection. News itself always comes fresh from the network.
const C = "bb-1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(["/", "/logo.svg", "/icon-192.png"]))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const keep = (r) => { if (r.ok) { const copy = r.clone(); caches.open(C).then((c) => c.put(e.request.mode === "navigate" ? "/" : e.request, copy)); } return r; };
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).then(keep).catch(() => caches.match("/")));
  else if (u.pathname.startsWith("/assets/")) e.respondWith(caches.match(e.request, { ignoreVary: true }).then((r) => r || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request, { ignoreVary: true })));
});
