// Service worker: guarda a app em cache para funcionar sem ligação à internet.
const VERSAO_CACHE = "caderno-ginastica-v1";
const FICHEIROS = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(VERSAO_CACHE).then(c => c.addAll(FICHEIROS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", ev => {
  ev.waitUntil(caches.keys()
    .then(chaves => Promise.all(chaves.filter(k => k !== VERSAO_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Rede primeiro (para receber atualizações), cache como alternativa sem ligação.
self.addEventListener("fetch", ev => {
  if (ev.request.method !== "GET") return;
  ev.respondWith(
    fetch(ev.request)
      .then(resp => {
        const copia = resp.clone();
        caches.open(VERSAO_CACHE).then(c => c.put(ev.request, copia));
        return resp;
      })
      .catch(() => caches.match(ev.request).then(r => r || caches.match("index.html")))
  );
});
