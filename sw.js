// Keel offline support. Always try the network first so updates arrive cleanly;
// fall back to the saved copy only when there's no signal.
const CACHE = "keel-v4";
self.addEventListener("install", () => {});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request.mode === "navigate" ? "/" : e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request.mode === "navigate" ? "/" : e.request).then((hit) => hit || Response.error()))
  );
});
