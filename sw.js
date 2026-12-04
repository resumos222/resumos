// sw.js — faz o resumos.eu funcionar como app e offline
// Para forçar todos os telemóveis a atualizar a app, muda o número da versão.
const VERSION = "v12";
const CACHE = "resumos-" + VERSION;
const CORE = ["/", "/index.html", "/links.json", "/nav.js", "/tema.css", "/tema.js", "/contador.js", "/gc.js", "/manifest.webmanifest",
              "/favicon.ico", "/favicon-32.png", "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png",
              "/fonts/inter-latin-wght-normal.woff2", "/fonts/inter-latin-ext-wght-normal.woff2", "/privacidade/", "/privado/"];

// guarda todos os resumos que estão na lista (links.json)
async function cacheResumos(cache) {
  try {
    const r = await fetch("/links.json", { cache: "no-store" });
    if (!r.ok) return;
    const data = await r.json();
    const urls = [];
    for (const c of data.categorias || []) for (const l of c.links || []) {
      try { const u = new URL(l.url, self.location.origin); if (u.origin === self.location.origin) urls.push(u.pathname); } catch (e) {}
    }
    await Promise.all(urls.map(u => cache.add(u).catch(() => {})));
  } catch (e) {}
}

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map(u => cache.add(u).catch(() => {})));
    await cacheResumos(cache);
    self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// a página principal pede para guardar resumos novos sempre que abre
self.addEventListener("message", e => {
  if (e.data && e.data.type === "cache-resumos") e.waitUntil(caches.open(CACHE).then(cacheResumos));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "api.github.com") return;                 // admin: sempre online

  // fontes e bibliotecas externas (Google Fonts, KaTeX): guardar e reutilizar
  if (url.origin !== self.location.origin) {
    if (/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(url.hostname)) {
      e.respondWith(caches.open(CACHE).then(async cache => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
        return res;
      }));
    }
    return;
  }

  // tudo do próprio site: internet primeiro (vês sempre a versão nova), cópia guardada só quando estás offline
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const isPage = req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith(".html");
    try {
      const res = await fetch(req, { cache: "no-store" });
      if (res.ok) cache.put(isPage && url.pathname === "/index.html" ? "/" : (isPage ? url.pathname : req), res.clone());
      return res;
    } catch (err) {
      const hit = (await cache.match(isPage ? url.pathname : req, { ignoreSearch: true })) ||
                  (isPage && await cache.match(url.pathname.replace(/\/?$/, "/"), { ignoreSearch: true })) ||
                  (isPage && await cache.match("/"));
      return hit || new Response("Sem internet e isto ainda não foi guardado.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
  })());
});
