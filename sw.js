// Service worker de Valdora: permite instalar el juego y jugar sin conexión.
// Estrategia: primero la red (así cada publicación llega enseguida) y, si no hay
// conexión, la copia guardada. Al instalarse guarda index.html y todo lo que carga,
// leyendo la lista de scripts del propio index.html (no hay que mantenerla a mano).
const CACHE = "valdora-v1";
const BASE = ["./", "index.html", "css/style.css", "manifest.webmanifest", "icons/icono.svg", "icons/icono-192.png", "icons/icono-512.png"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(BASE);
    try {
      const html = await (await fetch("index.html", { cache: "no-store" })).text();
      const js = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
      await c.addAll(js);
    } catch (err) { /* sin red: se completa al usar */ }
    self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const r = await fetch(req);
      if (r && r.ok) { const c = await caches.open(CACHE); c.put(req, r.clone()); }
      return r;
    } catch (err) {
      const c = await caches.match(req, { ignoreSearch: true });
      if (c) return c;
      if (req.mode === "navigate") return caches.match("index.html");
      throw err;
    }
  })());
});
