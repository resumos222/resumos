// nav.js — incluído em cada resumo de resumos.eu
// 1) botão flutuante "← Resumos" para voltar à página principal
// 2) guarda o último resumo aberto (e o separador) para o "Continuar onde paraste"
(function () {
  // ---------- guardar onde estás ----------
  function save() {
    try {
      var t = (document.title || "").split("·")[0].trim();
      localStorage.setItem("go-last", JSON.stringify({
        path: location.pathname,
        search: (location.pathname === "/privado/" || location.pathname === "/pdf/") ? location.search : "",
        hash: location.hash,
        title: t,
        t: Date.now()
      }));
    } catch (e) {}
  }
  var isTool = location.pathname.indexOf("/media") === 0; // a calculadora não entra no "Continuar onde paraste"
  if (!isTool) { save(); window.addEventListener("hashchange", save); }

  // marca este resumo como visto (tira a etiqueta "Novo" na página principal)
  try {
    var key = location.pathname === "/privado/" ? "/privado/?r=" + new URLSearchParams(location.search).get("r")
            : location.pathname === "/pdf/" ? "/pdf/?f=" + new URLSearchParams(location.search).get("f")
            : location.pathname.replace(/\/?$/, "/");
    var seen = JSON.parse(localStorage.getItem("go-seen") || "[]");
    if (seen.indexOf(key) < 0) { seen.push(key); localStorage.setItem("go-seen", JSON.stringify(seen.slice(-800))); }
  } catch (e) {}

  // ---------- app offline + atualizações ----------
  (function () {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
    var hadController = !!navigator.serviceWorker.controller, reloading = false;
    // quando entra uma versão nova, recarrega uma vez (só se já havia uma versão antiga a correr)
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!hadController || reloading) return;
      reloading = true; location.reload();
    });
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then(function (reg) {
      reg.update().catch(function () {});
      // a app no iPhone é "retomada" em vez de reaberta: procura atualizações sempre que volta ao ecrã
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") reg.update().catch(function () {});
      });
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      if (reg && reg.active && window.__cacheResumos) reg.active.postMessage({ type: "cache-resumos" });
    }).catch(function () {});
  })();

  // resumo privado: depois de bloquear, o botão "voltar" do browser não o volta a mostrar
  if (location.pathname === "/privado/") {
    window.addEventListener("pageshow", function (e) {
      if (e.persisted && !(sessionStorage.getItem("go-mk") || localStorage.getItem("go-mk"))) location.reload();
    });
  }
  // contador de visitas (nunca nos privados)
  if (location.pathname.indexOf("/privado") !== 0) {
    var gc = document.createElement("script"); gc.src = "/contador.js"; gc.defer = true; document.head.appendChild(gc);
  }
  // não deixa meter os resumos dentro de um iframe noutro site
  if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch (e) {} }

  // ---------- botão "← Resumos" ----------
  if (document.getElementById("rz-back")) return;
  var css = document.createElement("style");
  css.textContent =
    "#rz-back{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:7px;" +
    "height:42px;padding:0 16px 0 13px;border-radius:999px;text-decoration:none;" +
    "font:600 14px/1 -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter','Segoe UI',system-ui,sans-serif;letter-spacing:-.01em;" +
    "color:#f5f5f7;background:rgba(44,44,46,.72);-webkit-backdrop-filter:blur(14px) saturate(170%);backdrop-filter:blur(14px) saturate(170%);" +
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 0 0 1px rgba(255,255,255,.12),0 6px 20px rgba(0,0,0,.28);" +
    "-webkit-tap-highlight-color:transparent;transition:transform .2s cubic-bezier(.32,.72,0,1),background .15s,opacity .2s}" +
    "@media (hover:hover){#rz-back:hover{background:rgba(58,58,60,.85);transform:translateY(-1px)}}" +
    "#rz-back:active{transform:scale(.96)}" +
    "#rz-back svg{flex-shrink:0}" +
    "#rz-back.rz-hide{opacity:0;pointer-events:none}" +
    "@media print{#rz-back{display:none}}";
  document.head.appendChild(css);

  var a = document.createElement("a");
  a.id = "rz-back";
  a.href = "/";
  a.setAttribute("aria-label", "Voltar aos resumos");
  a.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3 5 8l5 5"/></svg>Resumos';
  document.body.appendChild(a);

  // no telemóvel, esconde enquanto escreves (para não tapar o teclado/campos)
  document.addEventListener("focusin", function (e) {
    if (e.target.matches && e.target.matches("input,textarea,select,[contenteditable]") && innerWidth < 700) a.classList.add("rz-hide");
  });
  document.addEventListener("focusout", function () { a.classList.remove("rz-hide"); });
})();
