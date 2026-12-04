// contador.js — conta visitas com o GoatCounter (sem cookies, sem dados pessoais)
// Não conta: resumos privados, o admin, nem visitas feitas neste aparelho depois de entrares como admin.
(function () {
  try {
    var p = location.pathname, q = new URLSearchParams(location.search);
    if (p.indexOf("/privado") === 0) return;                    // privados nunca
    if (localStorage.getItem("skipgc") === "t") return;          // o teu aparelho
    if (p === "/" && (q.get("q") || q.get("nf"))) return;       // só um salto de pesquisa/atalho
    if (window.top !== window.self) return;
    var path = p === "/pdf/" ? "/pdf/" + (q.get("f") || "") : p === "/doc/" ? "/doc/" + (q.get("f") || "") : p.replace(/\/?$/, "/");
    var go = function (code) {
      if (!/^[a-z0-9][a-z0-9-]{1,49}$/.test(code || "")) return;
      if (localStorage.getItem("skipgc") === "t") return;
      var s = document.createElement("script");
      s.async = true; s.src = "/gc.js";
      s.setAttribute("data-goatcounter", "https://" + code + ".goatcounter.com/count");
      // de onde veio: só o site (ex.: whatsapp.com), nunca pesquisas nem caminhos internos
      var ref = "";
      try { var u = new URL(document.referrer); if (u.origin !== location.origin) ref = u.origin; } catch (e) {}
      s.setAttribute("data-goatcounter-settings", JSON.stringify({ path: path, referrer: ref, no_events: true }));
      document.head.appendChild(s);
    };
    var cached = null;
    try { var l = JSON.parse(localStorage.getItem("go-links") || "null"); cached = l && l.data && l.data.contador; } catch (e) {}
    if (cached) return go(cached);
    fetch("/links.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d) go(d.contador); }).catch(function () {});
  } catch (e) {}
})();
