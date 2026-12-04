// nav.js — incluído em cada resumo de resumos.eu
// 1) botão flutuante "← Resumos" para voltar à página principal
//    e, no canto inferior direito, o botão "↑" para voltar ao topo (só aparece quando já desceste)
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
    if (window.top !== window.self) return;   // dentro da caixa isolada dos resumos privados não há app offline
    try { if (!("serviceWorker" in navigator) || !window.isSecureContext) return; } catch (e) { return; }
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
  var framed = window.top !== window.self, privBox = framed && location.protocol === "about:";   // resumo privado aberto na caixa isolada
  if (framed && !privBox) { try { window.top.location = window.self.location.href; } catch (e) {} }

  // ---------- botão "← Resumos" ----------
  if (document.getElementById("rz-back")) return;
  var css = document.createElement("style");
  css.textContent =
    /* Liquid Glass (como no iOS 26): vidro translúcido "regular" — desfoca e satura o que está atrás,
       reflexo especular em cima, orla fina mais escura por fora, sombra suave. Sem cores na orla. */
    "#rz-back,#rz-top{position:fixed;z-index:2147483000;isolation:isolate;overflow:hidden;-webkit-tap-highlight-color:transparent;color:#f5f5f7;" +
    "background:rgba(28,28,30,.62);-webkit-backdrop-filter:blur(22px) saturate(180%) brightness(1.05);backdrop-filter:blur(22px) saturate(180%) brightness(1.05);" +
    "box-shadow:inset 0 1px .5px rgba(255,255,255,.42),inset 0 -1px .5px rgba(255,255,255,.1),inset 0 0 0 .5px rgba(255,255,255,.2),0 0 0 .5px rgba(0,0,0,.4),0 1px 3px rgba(0,0,0,.18),0 8px 24px rgba(0,0,0,.22);" +
    "transition:transform .45s cubic-bezier(.34,1.56,.64,1),opacity .25s,background-color .2s}" +
    /* reflexo: luz de cima-esquerda e um brilho fraco em baixo (a luz que atravessa o vidro) */
    "#rz-back::before,#rz-top::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;" +
    "background:radial-gradient(120% 85% at 25% -10%,rgba(255,255,255,.24),rgba(255,255,255,0) 58%),linear-gradient(to top,rgba(255,255,255,.07),rgba(255,255,255,0) 45%);transition:opacity .2s}" +
    /* ao tocar, o vidro acende um pouco (como o .interactive() do iOS) */
    "#rz-back::after,#rz-top::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;opacity:0;" +
    "background:radial-gradient(90% 120% at 50% 50%,rgba(255,255,255,.18),rgba(255,255,255,0) 70%);transition:opacity .25s}" +
    "#rz-back:active::after,#rz-top.on:active::after{opacity:1}" +
    /* resumos em modo claro: vidro claro e texto escuro */
    "html[data-theme=light] #rz-back,html[data-theme=light] #rz-top{color:#1d1d1f;background:rgba(255,255,255,.7);" +
    "-webkit-backdrop-filter:blur(22px) saturate(180%) brightness(1.03);backdrop-filter:blur(22px) saturate(180%) brightness(1.03);" +
    "box-shadow:inset 0 1px .5px rgba(255,255,255,.95),inset 0 -1px .5px rgba(255,255,255,.45),inset 0 0 0 .5px rgba(255,255,255,.65),0 0 0 .5px rgba(0,0,0,.1),0 1px 3px rgba(0,0,0,.07),0 8px 24px rgba(0,0,0,.12)}" +
    "html[data-theme=light] #rz-back::before,html[data-theme=light] #rz-top::before{background:radial-gradient(120% 85% at 25% -10%,rgba(255,255,255,.55),rgba(255,255,255,0) 58%),linear-gradient(to top,rgba(255,255,255,.25),rgba(255,255,255,0) 45%)}" +
    "html[data-theme=light] #rz-back::after,html[data-theme=light] #rz-top::after{background:radial-gradient(90% 120% at 50% 50%,rgba(255,255,255,.5),rgba(255,255,255,0) 70%)}" +
    "#rz-back{left:16px;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:7px;height:42px;padding:0 16px 0 13px;border-radius:999px;text-decoration:none;" +
    "font:600 14px/1 -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter','Segoe UI',system-ui,sans-serif;letter-spacing:-.01em}" +
    "#rz-back svg,#rz-top svg{position:relative;z-index:1;flex-shrink:0}#rz-back span{position:relative;z-index:1}" +
    "@media (hover:hover){#rz-back:hover,#rz-top.on:hover{background-color:rgba(44,44,46,.7)}html[data-theme=light] #rz-back:hover,html[data-theme=light] #rz-top.on:hover{background-color:rgba(255,255,255,.8)}}" +
    "#rz-back:active{transform:scale(1.06)}" +
    "#rz-back.rz-hide{opacity:0;pointer-events:none}" +
    "#rz-top{right:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:42px;height:42px;border-radius:50%;border:0;padding:0;display:grid;place-items:center;cursor:pointer;" +
    "opacity:0;pointer-events:none;transform:translateY(8px)}" +
    "#rz-top.on{opacity:1;pointer-events:auto;transform:none}" +
    "#rz-top.on:active{transform:scale(1.1)}" +
    "#rz-top.rz-hide{opacity:0;pointer-events:none}" +
    "#rz-top.rz-raise{bottom:calc(72px + env(safe-area-inset-bottom))}" +
    "@media (prefers-reduced-transparency:reduce){#rz-back,#rz-top{background:rgb(44,44,46)}html[data-theme=light] #rz-back,html[data-theme=light] #rz-top{background:rgb(250,250,252)}}" +
    "@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#rz-back,#rz-top{background:rgba(44,44,46,.94)}html[data-theme=light] #rz-back,html[data-theme=light] #rz-top{background:rgba(255,255,255,.94)}}" +
    "@media (prefers-contrast:more){#rz-back,#rz-top{box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),0 2px 8px rgba(0,0,0,.3)}html[data-theme=light] #rz-back,html[data-theme=light] #rz-top{box-shadow:inset 0 0 0 1px rgba(0,0,0,.45),0 2px 8px rgba(0,0,0,.15)}}" +
    "@media print{#rz-back,#rz-top{display:none}}";
  document.head.appendChild(css);

  var a = document.createElement("a");
  a.id = "rz-back";
  a.href = "/";
  if (privBox) a.target = "_top";
  a.setAttribute("aria-label", "Voltar aos resumos");
  a.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3 5 8l5 5"/></svg><span>Resumos</span>';
  document.body.appendChild(a);

  // ---------- botão "↑" voltar ao topo ----------
  var up = document.createElement("button");
  up.id = "rz-top";
  up.type = "button";
  up.setAttribute("aria-label", "Voltar ao topo da página");
  up.title = "Voltar ao topo";
  up.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l5-5 5 5"/></svg>';
  up.onclick = function () {
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); } catch (e) { window.scrollTo(0, 0); }
  };
  document.body.appendChild(up);
  // nas páginas com a barra de pontuação em baixo, sobe para não tapar os botões dela
  if (document.querySelector(".qbar")) up.classList.add("rz-raise");
  var ticking = false;
  function showUp() { ticking = false; up.classList.toggle("on", (window.scrollY || document.documentElement.scrollTop) > Math.max(500, innerHeight * 0.9)); }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(showUp); } }, { passive: true });
  showUp();

  // no telemóvel, esconde enquanto escreves (para não tapar o teclado/campos)
  document.addEventListener("focusin", function (e) {
    if (e.target.matches && e.target.matches("input,textarea,select,[contenteditable]") && innerWidth < 700) { a.classList.add("rz-hide"); up.classList.add("rz-hide"); }
  });
  document.addEventListener("focusout", function () { a.classList.remove("rz-hide"); up.classList.remove("rz-hide"); });
})();
