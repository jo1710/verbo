// Service worker: guarda os arquivos do site para abrir rápido e permitir
// instalar como aplicativo no celular. As consultas à Bíblia vão sempre à internet,
// com o que já foi visto servindo de reserva quando a conexão falha.
const VERSAO = "verbo-v3";
const ARQUIVOS = [
  "./", "index.html", "manifest.webmanifest",
  "assets/css/estilo.css", "assets/js/app.js", "assets/js/api.js", "assets/js/fontes.js", "assets/js/livros.js", "assets/js/config.js",
  "assets/img/icone.svg", "assets/img/icone-192.png", "assets/img/icone-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // arquivos do site: rede primeiro (para pegar atualizações), cache se estiver sem internet
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSAO).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req)));
  } else if (url.hostname === "bolls.life") {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSAO + "-dados").then(x => x.put(req, c)); return r; }).catch(() => caches.match(req)));
  }
});
