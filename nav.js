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
        search: /^\/(privado|pdf|doc)\/$/.test(location.pathname) ? location.search : "",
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
            : location.pathname === "/doc/" ? "/doc/?f=" + new URLSearchParams(location.search).get("f")
            : location.pathname.replace(/\/?$/, "/");
    var seen = JSON.parse(localStorage.getItem("go-seen") || "[]");
    if (seen.indexOf(key) < 0) { seen.push(key); localStorage.setItem("go-seen", JSON.stringify(seen.slice(-800))); }
  } catch (e) {}


  // vindo da pesquisa dentro dos resumos: se o browser não saltou sozinho para o texto, procura-o e marca-o
  (function () {
    var f; try { f = JSON.parse(sessionStorage.getItem("rz-find") || "null"); sessionStorage.removeItem("rz-find"); } catch (e) { return; }
    if (!f || f.p !== location.pathname || Date.now() - f.t > 20000 || !document.createTreeWalker) return;
    setTimeout(function () {
      if ((window.scrollY || document.documentElement.scrollTop) > 30) return;   // já saltou (o browser encontrou o texto)
      var fold = function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
      var targets = [f.ph, f.w].filter(Boolean);
      for (var k = 0; k < targets.length; k++) {
        var w = fold(targets[k]);
        var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
        while ((n = tw.nextNode())) {
          var el = n.parentElement;
          if (!el || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(el.tagName) || !el.getClientRects().length) continue;
          var t = fold(n.data), i = t.indexOf(w);
          if (i < 0 || t.length !== n.data.length) continue;
          try {
            var r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + w.length);
            var mk = document.createElement("mark"); mk.className = "rz-hit"; r.surroundContents(mk);
            mk.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
            setTimeout(function () { mk.classList.add("off"); }, 2600);
          } catch (e) {}
          return;
        }
      }
    }, 900);
  })();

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
    "mark.rz-hit{background:rgba(255,214,10,.42);color:inherit;border-radius:3px;box-shadow:0 0 0 2px rgba(255,214,10,.42);transition:background-color 1.4s ease,box-shadow 1.4s ease}" +
    "mark.rz-hit.off{background:transparent;box-shadow:0 0 0 2px transparent}" +
    "#rz-back,#rz-top,#rz-find{position:fixed;z-index:2147483000;isolation:isolate;overflow:hidden;-webkit-tap-highlight-color:transparent;color:#f5f5f7;" +
    "background:rgba(28,28,30,.62);-webkit-backdrop-filter:blur(22px) saturate(180%) brightness(1.05);backdrop-filter:blur(22px) saturate(180%) brightness(1.05);" +
    "box-shadow:inset 0 1px .5px rgba(255,255,255,.42),inset 0 -1px .5px rgba(255,255,255,.1),inset 0 0 0 .5px rgba(255,255,255,.2),0 0 0 .5px rgba(0,0,0,.4),0 1px 3px rgba(0,0,0,.18),0 8px 24px rgba(0,0,0,.22);" +
    "transition:transform .45s cubic-bezier(.34,1.56,.64,1),opacity .25s,background-color .2s}" +
    /* reflexo: luz de cima-esquerda e um brilho fraco em baixo (a luz que atravessa o vidro) */
    "#rz-back::before,#rz-top::before,#rz-find::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;" +
    "background:radial-gradient(120% 85% at 25% -10%,rgba(255,255,255,.24),rgba(255,255,255,0) 58%),linear-gradient(to top,rgba(255,255,255,.07),rgba(255,255,255,0) 45%);transition:opacity .2s}" +
    /* ao tocar, o vidro acende um pouco (como o .interactive() do iOS) */
    "#rz-back::after,#rz-top::after,#rz-find::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;opacity:0;" +
    "background:radial-gradient(90% 120% at 50% 50%,rgba(255,255,255,.18),rgba(255,255,255,0) 70%);transition:opacity .25s}" +
    "#rz-back:active::after,#rz-top.on:active::after{opacity:1}" +
    /* resumos em modo claro: vidro claro e texto escuro */
    "html[data-theme=light] #rz-back,html[data-theme=light] #rz-top,html[data-theme=light] #rz-find{color:#1d1d1f;background:rgba(255,255,255,.7);" +
    "-webkit-backdrop-filter:blur(22px) saturate(180%) brightness(1.03);backdrop-filter:blur(22px) saturate(180%) brightness(1.03);" +
    "box-shadow:inset 0 1px .5px rgba(255,255,255,.95),inset 0 -1px .5px rgba(255,255,255,.45),inset 0 0 0 .5px rgba(255,255,255,.65),0 0 0 .5px rgba(0,0,0,.1),0 1px 3px rgba(0,0,0,.07),0 8px 24px rgba(0,0,0,.12)}" +
    "html[data-theme=light] #rz-back::before,html[data-theme=light] #rz-top::before,html[data-theme=light] #rz-find::before{background:radial-gradient(120% 85% at 25% -10%,rgba(255,255,255,.55),rgba(255,255,255,0) 58%),linear-gradient(to top,rgba(255,255,255,.25),rgba(255,255,255,0) 45%)}" +
    "html[data-theme=light] #rz-back::after,html[data-theme=light] #rz-top::after,html[data-theme=light] #rz-find::after{background:radial-gradient(90% 120% at 50% 50%,rgba(255,255,255,.5),rgba(255,255,255,0) 70%)}" +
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
    "@media (prefers-reduced-transparency:reduce){#rz-back,#rz-top,#rz-find{background:rgb(44,44,46)}html[data-theme=light] #rz-back,html[data-theme=light] #rz-top,html[data-theme=light] #rz-find{background:rgb(250,250,252)}}" +
    "@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#rz-back,#rz-top,#rz-find{background:rgba(44,44,46,.94)}html[data-theme=light] #rz-back,html[data-theme=light] #rz-top,html[data-theme=light] #rz-find{background:rgba(255,255,255,.94)}}" +
    "@media (prefers-contrast:more){#rz-back,#rz-top,#rz-find{box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),0 2px 8px rgba(0,0,0,.3)}html[data-theme=light] #rz-back,html[data-theme=light] #rz-top,html[data-theme=light] #rz-find{box-shadow:inset 0 0 0 1px rgba(0,0,0,.45),0 2px 8px rgba(0,0,0,.15)}}" +
    "@media print{#rz-back,#rz-top,#rz-find{display:none}}" +
    /* procurar neste resumo: lupa ao lado do «Resumos», abre numa barra (como o Procurar do Safari) */
    "#rz-find{bottom:calc(16px + env(safe-area-inset-bottom));height:42px;width:42px;border-radius:999px;display:flex;align-items:center;" +
    "transition:width .55s cubic-bezier(.34,1.25,.64,1),left .55s cubic-bezier(.34,1.25,.64,1),transform .45s cubic-bezier(.34,1.56,.64,1),opacity .25s,background-color .2s}" +
    "#rz-find.open{left:16px!important;width:min(440px,calc(100vw - 32px))}" +
    "#rz-find>*{position:relative;z-index:1}" +
    "#rz-find button{flex:none;border:0;background:none;color:inherit;padding:0;margin:0;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    "#rz-find .rz-fb{width:42px;height:42px;border-radius:50%}" +
    "#rz-find:not(.open):active{transform:scale(1.1)}" +
    "#rz-find input{flex:1;min-width:0;border:0;background:none;outline:none;color:inherit;padding:0;margin:0;opacity:0;-webkit-appearance:none;appearance:none;border-radius:0;" +
    "font:400 16px/1 -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter','Segoe UI',system-ui,sans-serif;letter-spacing:-.01em;transition:opacity .18s}" +
    "#rz-find input::placeholder{color:currentColor;opacity:.5}" +
    "#rz-find input::-webkit-search-decoration,#rz-find input::-webkit-search-cancel-button{-webkit-appearance:none;display:none}" +
    "#rz-find.open input{opacity:1;transition-delay:.12s}" +
    "#rz-find .rz-fc{flex:none;padding:0 6px;font:500 12px/1 -apple-system,BlinkMacSystemFont,'Inter',system-ui,sans-serif;opacity:.6;font-variant-numeric:tabular-nums;white-space:nowrap}" +
    "#rz-find .rz-fn{width:34px;height:34px;border-radius:50%;opacity:.85}" +
    "#rz-find .rz-fn:disabled{opacity:.3;cursor:default}" +
    "#rz-find .rz-fx{margin-right:4px}" +
    "@media (hover:hover){#rz-find .rz-fn:not(:disabled):hover{background:rgba(127,127,127,.18)}}" +
    "#rz-find:not(.open) .rz-fc,#rz-find:not(.open) .rz-fn{display:none}" +
    "#rz-find.rz-hide{opacity:0;pointer-events:none}" +
    "#rz-back.rz-under{opacity:0;pointer-events:none;transform:scale(.9)}" +
    "mark.rz-m{background:rgba(255,214,10,.32);color:inherit;border-radius:2px;padding:0}" +
    "mark.rz-m.cur{background:#ffd60a;color:#1d1d1f;box-shadow:0 0 0 2px #ffd60a}" +
    "@media (prefers-reduced-motion:reduce){#rz-find{transition:none}}";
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

  // ---------- procurar neste resumo (só neste) ----------
  var fb = null;
  if (!/^\/(pdf|doc|media)\//.test(location.pathname)) fb = setupFind();
  function setupFind() {
    var LUPA = '<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.6" cy="8.6" r="6.1"/><path d="m13.2 13.2 4.6 4.6"/></svg>';
    var box = document.createElement("div");
    box.id = "rz-find"; box.setAttribute("role", "search");
    box.innerHTML = '<button type="button" class="rz-fb" aria-label="Procurar neste resumo" title="Procurar neste resumo (/)" aria-expanded="false">' + LUPA + '</button>' +
      '<input type="search" tabindex="-1" placeholder="Procurar neste resumo" aria-label="Procurar neste resumo" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">' +
      '<span class="rz-fc" aria-live="polite"></span>' +
      '<button type="button" class="rz-fn" data-d="-1" aria-label="Anterior"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l5-5 5 5"/></svg></button>' +
      '<button type="button" class="rz-fn" data-d="1" aria-label="Seguinte"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6l5 5 5-5"/></svg></button>' +
      '<button type="button" class="rz-fn rz-fx" aria-label="Fechar"><svg width="13" height="13" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 2l8 8M10 2 2 10"/></svg></button>';
    document.body.appendChild(box);
    var btn = box.querySelector(".rz-fb"), inp = box.querySelector("input"), cnt = box.querySelector(".rz-fc"),
        prev = box.querySelector('[data-d="-1"]'), next = box.querySelector('[data-d="1"]'), x = box.querySelector(".rz-fx");
    var marks = [], cur = -1, timer = 0;
    function place() { if (!box.classList.contains("open")) box.style.left = (16 + a.offsetWidth + 8) + "px"; }
    place(); window.addEventListener("resize", place);
    var fold = function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
    function clear() {
      for (var i = 0; i < marks.length; i++) { var m = marks[i], p = m.parentNode; if (!p) continue; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); }
      marks = []; cur = -1;
    }
    function run() {
      clear();
      var w = fold(inp.value.trim()), hidden = 0;
      if (w.length < 2) { cnt.textContent = ""; prev.disabled = next.disabled = true; return; }
      var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = tw.nextNode())) {
        var el = n.parentElement;
        if (!el || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|OPTION|TITLE)$/.test(el.tagName) || el.closest("#rz-find,#rz-back,#rz-top,svg")) continue;
        var t = fold(n.data); if (t.indexOf(w) < 0 || t.length !== n.data.length) continue;
        if (!el.getClientRects().length) { hidden++; continue; }   // está num separador fechado
        nodes.push(n);
      }
      for (var k = 0; k < nodes.length && marks.length < 400; k++) {
        var node = nodes[k], f = fold(node.data), found = [], i = f.indexOf(w);
        while (i >= 0) { found.push(i); i = f.indexOf(w, i + w.length); }
        for (var j = found.length - 1; j >= 0; j--) {          // do fim para o início: os índices não mudam
          var mid = node.splitText(found[j]); mid.splitText(w.length);
          var mk = document.createElement("mark"); mk.className = "rz-m"; mid.parentNode.replaceChild(mk, mid); mk.appendChild(mid);
          marks.splice(marks.length - (found.length - 1 - j), 0, mk);
        }
      }
      if (!marks.length) { cnt.textContent = hidden ? "Noutro separador" : "Nada"; prev.disabled = next.disabled = true; return; }
      prev.disabled = next.disabled = marks.length < 2;
      go(0);
    }
    function go(i) {
      if (!marks.length) return;
      if (cur >= 0 && marks[cur]) marks[cur].classList.remove("cur");
      cur = (i + marks.length) % marks.length;
      marks[cur].classList.add("cur");
      cnt.textContent = (cur + 1) + " de " + marks.length;
      var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      try { marks[cur].scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); } catch (e) { marks[cur].scrollIntoView(); }
    }
    function open() {
      if (box.classList.contains("open")) { inp.focus(); return; }
      box.classList.add("open"); a.classList.add("rz-under"); up.classList.add("rz-hide"); btn.setAttribute("aria-expanded", "true");
      inp.tabIndex = 0; inp.focus({ preventScroll: true });
    }
    function close() {
      clear(); inp.value = ""; cnt.textContent = ""; inp.tabIndex = -1; inp.blur();
      box.classList.remove("open"); a.classList.remove("rz-under"); up.classList.remove("rz-hide"); btn.setAttribute("aria-expanded", "false"); place();
    }
    btn.onclick = open;
    x.onclick = close;
    prev.onclick = function () { go(cur - 1); }; next.onclick = function () { go(cur + 1); };
    [prev, next, x].forEach(function (b) { b.addEventListener("mousedown", function (e) { e.preventDefault(); }); });
    inp.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 160); });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); if (timer) { clearTimeout(timer); timer = 0; if (!marks.length) return run(); } go(cur + (e.shiftKey ? -1 : 1)); }
      else if (e.key === "Escape") { e.preventDefault(); close(); btn.focus(); }
    });
    document.addEventListener("keydown", function (e) {
      var t = document.activeElement, typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) { e.preventDefault(); open(); }
    });
    document.addEventListener("pointerdown", function (e) { if (box.classList.contains("open") && !box.contains(e.target) && !inp.value) close(); });
    // no telemóvel o teclado tapa o fundo do ecrã: a barra sobe com ele
    if (window.visualViewport) {
      var vv = window.visualViewport, lift = function () {
        var kb = Math.max(0, innerHeight - vv.height - vv.offsetTop);
        box.style.transform = box.classList.contains("open") && kb > 60 ? "translateY(" + (-kb) + "px)" : "";
      };
      vv.addEventListener("resize", lift); vv.addEventListener("scroll", lift);
    }
    return box;
  }

  // no telemóvel, esconde enquanto escreves (para não tapar o teclado/campos)
  document.addEventListener("focusin", function (e) {
    if (fb && fb.contains(e.target)) return;
    if (e.target.matches && e.target.matches("input,textarea,select,[contenteditable]") && innerWidth < 700) { a.classList.add("rz-hide"); up.classList.add("rz-hide"); if (fb) fb.classList.add("rz-hide"); }
  });
  document.addEventListener("focusout", function () { a.classList.remove("rz-hide"); if (!(fb && fb.classList.contains("open"))) up.classList.remove("rz-hide"); if (fb) fb.classList.remove("rz-hide"); });
})();
