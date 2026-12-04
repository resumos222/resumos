// painel.js — painel de admin do resumos.eu (só é carregado quando entras no admin)
// Usa as funções e o estado do index.html (data, draft, privDraft, privList, save, commitFiles, …).
(function () {
  "use strict";
  const Q = (s, r = document) => r.querySelector(s), QA = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = n => String(n).padStart(2, "0");
  const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseIso = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const todayIso = () => isoOf(new Date());
  const fmtN = n => (n == null ? "—" : Number(n).toLocaleString("pt-PT"));
  const NAME = "João";

  // ---------- ícones ----------
  const sv = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const LOCK = open => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path class="shk" d="M8 11V7.5a4 4 0 0 1 8 0V11"${open ? ' transform="translate(0 -1.5) rotate(-24 8 11)"' : ""}/><rect x="4.5" y="11" width="15" height="10.5" rx="3.2" fill="currentColor" stroke="none"/><circle cx="12" cy="16" r="1.6" fill="rgba(0,0,0,.55)" stroke="none"/></svg>`;
  const I = {
    home: sv('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
    list: sv('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>'),
    cal: sv('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', 1.8),
    site: sv('<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    out: sv('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>'),
    cloud: sv('<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18"/><path d="M12 12v8M9 15l3-3 3 3"/>'),
    check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6),
    left: sv('<path d="M15 5l-7 7 7 7"/>', 2.4), right: sv('<path d="M9 5l7 7-7 7"/>', 2.4),
    x: sv('<path d="M6 6l12 12M18 6L6 18"/>', 2.4),
    plus: sv('<path d="M12 5v14M5 12h14"/>', 2.4),
    swap: sv('<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.6M20 4v4.6h-4.6M20 12a8 8 0 0 1-13.7 5.6L4 15.4M4 20v-4.6h4.6"/>'),
    open: sv('<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'),
    trash: sv('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>'),
    up: sv('<path d="M12 19V5M6 11l6-6 6 6"/>', 2.2), down: sv('<path d="M12 5v14M6 13l6 6 6-6"/>', 2.2),
  };
  const DOC = `<svg viewBox="0 0 36 44"><path d="M4 2h20l10 10v28a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#f5f5f7"/><path d="M24 2v8a2 2 0 0 0 2 2h8" fill="#d2d2d7"/><rect x="7" y="17" width="16" height="2.2" rx="1.1" fill="#c7c7cc"/><rect x="7" y="22" width="20" height="2.2" rx="1.1" fill="#c7c7cc"/><rect x="0" y="29" width="17" height="9" rx="2.5" fill="#fa2d48"/><text x="8.5" y="35.8" font-size="6.2" font-weight="800" text-anchor="middle" fill="#fff" font-family="Inter,Arial">PDF</text></svg>`;

  // cor de cada disciplina (igual à dos resumos)
  const SUBJ = [[/mat/, "#3ecf8e"], [/geo/, "#ffb13b"], [/port/, "#5bafF9"], [/econ/, "#ff6b8a"], [/filo/, "#b88be8"]];
  const colorOf = n => { const f = fold(n); for (const [r, c] of SUBJ) if (r.test(f)) return c; return "#8e8e93"; };
  const nice = s => { s = String(s || ""); return s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s; };

  let root, main, sec = "home", chartMode = "30", listMode = "pub", listQ = "";
  let V = null, vLoading = null;              // visitas
  let T = null, tLoading = null;              // testes (calendário)
  let calM = null, calSel = null, calForm = null;
  let opening = false;

  // ---------- abrir / fechar ----------
  async function open(fromRect) {
    if (root || opening) return;
    opening = true; introDone = false;
    closeModal();
    draft = clone(data); privDraft = privList ? clone(privList) : null;
    const d = new Date(); calM = new Date(d.getFullYear(), d.getMonth(), 1);
    document.body.classList.add("pn-on");
    root = document.createElement("div"); root.className = "pn"; root.id = "pn";
    root.innerHTML = `
      <nav class="pn-side" aria-label="Admin">
        <div class="pn-logo" id="pnLogo" title="Admin">${LOCK(true)}</div>
        ${nav("home", I.home, "Painel")}${nav("list", I.list, "Resumos")}${nav("cal", I.cal, "Calendário")}${nav("set", I.gear, "Definições")}
        <div class="pn-sp"></div>
        <button class="pn-nav" data-go="site" aria-label="Ver site">${I.site}<i class="tip">Ver site</i></button>
        <button class="pn-nav" data-go="out" aria-label="Terminar sessão">${I.out}<i class="tip">Terminar sessão</i></button>
        <span class="pn-notch"></span>
      </nav>
      <main class="pn-main" id="pnMain"></main>
      <div class="pn-save" id="pnSave"><span id="editMsg">Alterações por guardar</span>
        <button class="pn-btn ghost" data-go="discard">Descartar</button><button class="pn-btn pri" data-go="save">Guardar</button></div>
      <input type="file" id="pnFile" hidden accept=".html,.htm,text/html,.pdf,application/pdf">`;
    document.body.appendChild(root);
    main = Q("#pnMain", root);
    wire();
    render(false);
    try { history.pushState({ pn: 1 }, ""); } catch {}
    await intro(fromRect);
    opening = false;
    refresh();
  }
  const nav = (k, ic, t) => `<button class="pn-nav" data-sec="${k}" aria-label="${t}">${ic}<i class="tip">${t}</i></button>`;

  // dados mais recentes (GitHub) depois de abrir, sem atrasar a animação
  async function refresh() {
    if (!token) return;
    try {
      const txt = await ghRead("links.json");
      if (txt) {
        const fresh = norm(JSON.parse(txt));
        if (JSON.stringify(fresh) !== JSON.stringify(data)) {
          const clean = !dirty();
          data = fresh; localStorage.setItem("go-links", JSON.stringify({ savedAt: Date.now(), data }));
          if (clean) { draft = clone(data); render(false); }
        }
      }
    } catch {}
    if (await mkFromStorage()) {
      const before = privList ? JSON.stringify(privList) : null;
      try { await loadPrivate(); } catch {}
      if (!privDraft || JSON.stringify(privDraft) === before) privDraft = privList ? clone(privList) : null;
      if (sec === "list" && listMode === "priv") render(false);
    }
  }

  function close(force) {
    if (!root) return;
    if (!force && dirty() && !confirm("Tens alterações por guardar. Sair sem guardar?")) { try { history.pushState({ pn: 1 }, ""); } catch {} return false; }
    root.remove(); root = null; main = null;
    QA(".pn-sheet").forEach(s => s.remove());
    document.body.classList.remove("pn-on");
    window.pnProgress = null;
    draft = null; privDraft = null;
    renderView();
    return true;
  }
  function leave(force) {   // botão «Ver site»: fecha (e tira o passo do histórico)
    if (!root) return;
    if (!force && dirty() && !confirm("Tens alterações por guardar. Sair sem guardar?")) return;
    if (history.state && history.state.pn) { pendingForce = true; history.back(); } else close(true);
  }
  let pendingForce = false;
  addEventListener("popstate", () => { if (!root) return; const f = pendingForce; pendingForce = false; close(f); });

  const dirty = () => !!draft && (JSON.stringify(draft) !== JSON.stringify(data) ||
    (!!privDraft && !!privList && JSON.stringify(privDraft) !== JSON.stringify(privList)));
  function updSave() {
    const b = Q("#pnSave", root); if (!b) return;
    const on = dirty();
    b.classList.toggle("on", on);
    if (on && !/A guardar|err/.test(Q("#editMsg", b).innerHTML)) Q("#editMsg", b).textContent = "Alterações por guardar";
  }

  // ---------- eventos ----------
  function wire() {
    root.addEventListener("click", e => {
      const s = e.target.closest("[data-sec]"); if (s) return go(s.dataset.sec);
      const g = e.target.closest("[data-go]"); if (!g) return;
      const k = g.dataset.go;
      if (k === "site") return leave();
      if (k === "out") { if (dirty() && !confirm("Tens alterações por guardar. Terminar sessão sem guardar?")) return;
        clearAuth(); token = null; leave(true); toast("Sessão terminada neste aparelho"); return; }
      if (k === "discard") { draft = clone(data); privDraft = privList ? clone(privList) : null; render(false); updSave(); return; }
      if (k === "save") return doSave();
      if (k === "upload") return openUpload(null);
      if (k === "classic") { if (!leaveFor()) return; return startEdit(); }
    });
    // arrastar ficheiros para qualquer sítio do painel
    let dc = 0;
    const pill = () => (U && U.pill) || homePill;
    root.addEventListener("dragenter", e => { if (!hasFiles(e)) return; e.preventDefault(); dc++; });
    root.addEventListener("dragover", e => { if (!hasFiles(e)) return; e.preventDefault(); pill()?.drag(e.clientX, e.clientY); });
    root.addEventListener("dragleave", () => { if (--dc <= 0) { dc = 0; pill()?.drag(null); } });
    root.addEventListener("drop", e => {
      if (!hasFiles(e)) return; e.preventDefault(); dc = 0;
      const fs = [...e.dataTransfer.files]; if (!fs.length) { pill()?.drag(null); return; }
      if (Q(".pn-sheet[data-up]")) return upFiles(fs);
      if (homePill && Q("#upHome", main)) {   // o ficheiro cai na cápsula e só depois abre a janela
        homePill.file(fs.length > 1 ? `${fs.length} ficheiros` : fs[0].name, typeOf(fs[0]));
        setTimeout(() => { openUpload(null, fs); homePill && homePill.idle(); }, 650);
      } else openUpload(null, fs);
    });
  }
  const typeOf = f => isPdfFile(f) ? "PDF" : "HTML";
  let homePill = null;
  const hasFiles = e => [...(e.dataTransfer?.types || [])].includes("Files");
  function leaveFor() {   // fecha o painel para abrir o editor clássico
    if (dirty() && !confirm("Tens alterações por guardar. Continuar sem guardar?")) return false;
    root.remove(); root = null; document.body.classList.remove("pn-on");
    try { if (history.state && history.state.pn) history.replaceState(null, ""); } catch {}
    return true;
  }

  async function doSave(extra, msg) {
    const b = Q("#pnSave", root); if (!extra) b.classList.add("on");
    const snapP = privDraft;
    await save(extra || [], msg || "Atualizar resumos");
    if (!draft) {           // guardou
      Q("#editMsg", root).textContent = "Alterações por guardar";
      draft = clone(data); privDraft = privList ? clone(privList) : (snapP ? null : null);
      document.body.classList.add("pn-on");
      render(false); updSave();
      return true;
    }
    return false;           // a mensagem de erro fica na barra
  }

  // ---------- secções ----------
  function go(s) {
    if (s === sec) { main.scrollTo({ top: 0, behavior: "smooth" }); return; }
    sec = s;
    if (RM()) return render(false);
    root.classList.add("pn-out");
    setTimeout(() => { root.classList.remove("pn-out"); render(true); main.scrollTop = 0; }, 170);
  }
  function render(swap) {
    QA(".pn-nav[data-sec]", root).forEach(b => b.classList.toggle("on", b.dataset.sec === sec));
    moveNotch();
    calForm = null;
    if (sec === "home") main.innerHTML = head() + `<div class="pn-grid">
        <section class="pn-card g-up" style="--i:0">${upCard()}</section>
        <section class="pn-card g-stats" style="--i:1" id="pnStats">${statsCard()}</section>
        <section class="pn-card g-chart" style="--i:2" id="pnChart">${chartCard()}</section>
        <section class="pn-card g-cal" style="--i:3" id="pnCal"></section>
        <section class="pn-card g-list" style="--i:4" id="pnList"></section></div>`;
    else if (sec === "list") main.innerHTML = head() + `<section class="pn-card" style="--i:0" id="pnList"></section>`;
    else if (sec === "cal") main.innerHTML = head() + `<section class="pn-card" style="--i:0;max-width:760px" id="pnCal"></section>`;
    else main.innerHTML = head() + setCard();
    QA("[data-roll]", main).forEach(roll);
    if (Q("#pnCal", main)) drawCal();
    if (Q("#pnList", main)) drawList();
    if (sec === "home") { wireUp(); requestAnimationFrame(() => growBars()); loadViews(); }
    if (sec === "list") loadViews();
    if (sec === "set") wireSet();
    if (swap) { root.classList.remove("pn-swap"); void root.offsetWidth; root.classList.add("pn-swap"); setTimeout(() => root && root.classList.remove("pn-swap"), 1400); }
    updSave();
  }
  function moveNotch() {
    const on = Q(".pn-nav.on", root), n = Q(".pn-notch", root); if (!on || !n) return;
    n.style.transform = `translateY(${on.offsetTop + on.offsetHeight / 2 - 9}px)`;
  }
  addEventListener("resize", () => root && moveNotch());

  function head() {
    const day = new Date().toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" });
    const T2 = { home: "Painel", list: "Resumos", cal: "Testes", set: "Definições" }[sec];
    const sub = { home: day.charAt(0).toUpperCase() + day.slice(1), list: "As alterações só vão para o site quando carregas em Guardar",
      cal: "Guardados cifrados, só tu os vês", set: "Título, contador de visitas e sessão" }[sec];
    return `<header class="pn-head"><div class="tl"><div class="pn-logoM" id="pnLogoM">${LOCK(true)}</div><div><h1>${T2}</h1><p>${esc(sub)}</p></div></div>
      <div class="r"><button class="pn-btn" data-go="site">${I.site}<span>Ver site</span></button>${sec !== "set" ? `<button class="pn-btn pri" data-go="upload">${I.plus}<span>Carregar resumo</span></button>` : ""}</div></header>`;
  }

  // ---------- cartão carregar ----------
  const upCard = () => `<div class="pn-ct"><h3>Carregar resumo</h3><span class="pn-sub">HTML ou PDF</span></div>
    <div class="up-zone"><div id="upHome"></div></div>
    <div class="up-hint">${matchMedia("(hover:none)").matches ? "HTML ou PDF, até " + MAX_MB + " MB" : "Ou larga em qualquer sítio do painel"}</div>`;
  function wireUp() {
    const h = Q("#upHome", main); homePill = null; if (!h) return;
    homePill = UpPill(h, { idle: matchMedia("(hover:none)").matches ? "Toca para escolher" : "Larga o ficheiro aqui" });
    homePill.onPick(() => openUpload(null, null, true));
  }

  // ---------- visitas ----------
  function statsCard() {
    if (!data.contador) return `<div class="pn-ct"><h3>Visitas</h3></div><p class="st-off">O contador de visitas não está ligado. Põe o código do GoatCounter em Definições.</p>`;
    if (V && V.err) return `<div class="pn-ct"><h3>Visitas</h3></div><p class="st-off">Não foi possível ler as visitas. No GoatCounter, em Settings, liga «Allow adding visitor counts on your website». Os números chegam com até 4 horas de atraso.
      <a href="https://${esc(data.contador)}.goatcounter.com" target="_blank" rel="noopener">Abrir o GoatCounter</a></p>`;
    const best = V && Object.values(V.per).sort((a, b) => b.all - a.all)[0];
    return `<div class="st">
      <div class="st-box"><span class="l">Visitas</span><b ${V ? `data-roll="${fmtN(V.total)}"` : ""}>${V ? fmtN(V.total) : "—"}</b><span class="s">${V ? "+" + fmtN(V.total30) + " nos últimos 30 dias" : "A contar"}</span></div>
      <div class="st-box"><span class="l">Mais visto de sempre</span>
        <div class="nm">${best && best.all ? `<span class="dot" style="background:${colorOf(best.cat)}"></span><span class="t">${esc(best.nome)}</span>` : (V ? "Ainda sem visitas" : "—")}</div>
        <span class="s">${best && best.all ? fmtN(best.all) + " visitas" : ""}</span></div></div>`;
  }
  function chartCard() {
    const head = `<div class="pn-ct"><h3>Mais vistos</h3>
      <div class="seg2"><button data-cm="30" class="${chartMode === "30" ? "on" : ""}">30 dias</button><button data-cm="all" class="${chartMode === "all" ? "on" : ""}">Sempre</button></div></div>`;
    if (!data.contador || (V && V.err)) return head + `<div class="chart-msg">O gráfico aparece quando o contador de visitas estiver ligado.</div>`;
    if (!V) return head + `<div class="chart-msg">A contar as visitas</div>`;
    const k = chartMode === "30" ? "d30" : "all";
    const rows = Object.values(V.per).filter(r => r[k] > 0).sort((a, b) => b[k] - a[k]).slice(0, matchMedia("(max-width:760px)").matches ? 6 : 8);
    if (!rows.length) return head + `<div class="chart-msg">Ainda não há visitas neste período</div>`;
    const max = rows[0][k];
    chartRows = rows.map(r => ({ nome: r.nome, cat: nice(r.cat), n: r[k] }));
    return head + `<div class="bars">${rows.map((r, i) => `<button class="cbar${i === 0 ? " top sel" : ""}" data-i="${i}" aria-label="${esc(r.nome)}, ${fmtN(r[k])} visitas">
      <span class="trk"><span class="f" data-h="${Math.max(4, Math.round(r[k] / max * 100))}"><span class="v">${fmtN(r[k])}</span></span></span>
      <span class="dot" style="background:${colorOf(r.cat)}"></span><span class="lb">${esc(short(r.nome))}</span></button>`).join("")}</div>
      <div class="ch-cap" id="chCap">${capHTML(0)}</div>`;
  }
  let chartRows = [];
  const capHTML = i => { const r = chartRows[i]; return r ? `<span class="dot" style="background:${colorOf(r.cat)}"></span><b>${esc(r.nome)}</b><span>${esc(r.cat)} · ${fmtN(r.n)} visitas ${chartMode === "30" ? "nos últimos 30 dias" : "desde o início"}</span>` : ""; };
  const short = n => { n = String(n).replace(/\s*\(.*?\)\s*/g, " ").replace(/^(Ficha [A-Z]|Teste-modelo|Gramática):\s*/i, "$1 ").trim(); return n.length > 22 ? n.slice(0, 20).trim() + "…" : n; };
  function growBars() {
    const c = Q("#pnChart", main); if (!c || !introDone) return;
    QA(".cbar .f", c).forEach((f, i) => setTimeout(() => { f.style.height = f.dataset.h + "%"; }, RM() ? 0 : 250 + i * 60));
    QA("[data-cm]", c).forEach(b => b.onclick = () => { chartMode = b.dataset.cm; c.innerHTML = chartCard(); growBars(); });
    const pick = b => { QA(".cbar.sel", c).forEach(x => x.classList.remove("sel")); b.classList.add("sel"); const cap = Q("#chCap", c); if (cap) cap.innerHTML = capHTML(+b.dataset.i); };
    QA(".cbar", c).forEach(b => { b.onclick = () => pick(b); b.onmouseenter = () => pick(b); b.onfocus = () => pick(b); });
  }
  function ownItems() {
    const out = [];
    (data.categorias || []).forEach(c => c.links.forEach(l => {
      const s = ownPath(l.url), p = ownPdf(l.url);
      if (s) out.push({ nome: l.nome, cat: c.nome, path: "/" + s + "/", url: l.url });
      else if (p) out.push({ nome: l.nome, cat: c.nome, path: "/pdf/" + p, url: l.url });
    }));
    return out;
  }
  async function loadViews(force) {
    const code = data.contador; if (!code) return;
    const key = "pn-views-" + code;
    if (!V && !force) { try { const c = JSON.parse(sessionStorage.getItem(key) || "null"); if (c && Date.now() - c.t < 30 * 60e3) { V = c.v; paintViews(); } } catch {} }
    if (V && !force) return;
    if (vLoading) return vLoading;
    vLoading = (async () => {
      const start = isoOf(new Date(Date.now() - 30 * 864e5));
      const url = (p, s) => `https://${code}.goatcounter.com/counter/${p === "TOTAL" ? "TOTAL" : encodeURIComponent(p)}.json` + (s ? "?start=" + s : "");
      const get = async (p, s) => {
        const r = await fetch(url(p, s), { cache: "no-store" });
        if (r.status === 404) return 0;
        if (!r.ok) throw new Error(r.status);
        const j = await r.json(); return +String(j.count ?? 0).replace(/\D/g, "") || 0;
      };
      try {
        const total = await get("TOTAL"), total30 = await get("TOTAL", start);
        const items = ownItems(), per = {};
        let i = 0;
        const worker = async () => { while (i < items.length) { const it = items[i++]; let all = 0, d30 = 0; try { [all, d30] = await Promise.all([get(it.path), get(it.path, start)]); } catch {} per[it.path] = { ...it, all, d30 }; } };
        await Promise.all(Array.from({ length: 5 }, worker));
        V = { total, total30, per };
        try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v: V })); } catch {}
      } catch { V = { err: true, per: {} }; }
      vLoading = null; paintViews();
    })();
    return vLoading;
  }
  function paintViews() {
    if (!root) return;
    const s = Q("#pnStats", main), c = Q("#pnChart", main);
    if (s) { s.innerHTML = statsCard(); QA("[data-roll]", s).forEach(roll); }
    if (c) { c.innerHTML = chartCard(); growBars(); }
    QA(".ls-row[data-path]", main).forEach(r => { const v = V && V.per[r.dataset.path]; const el = Q(".vw", r); if (el) el.textContent = v ? fmtN(v.d30) + " visitas" : ""; });
  }

  // ---------- calendário de testes ----------
  async function loadTests() {
    if (T) return T;
    if (tLoading) return tLoading;
    tLoading = (async () => {
      if (!await mkFromStorage()) return null;
      let txt = null, ok = false;
      if (token) { try { txt = await ghRead("privado/testes.json"); ok = true; } catch {} }
      if (!ok) { try { const r = await fetch("/privado/testes.json?t=" + Date.now(), { cache: "no-store" }); txt = r.ok ? await r.text() : null; } catch {} }
      try { T = txt ? JSON.parse(await decMK(JSON.parse(txt))) : []; } catch { T = []; }
      return T;
    })();
    try { return await tLoading; } finally { tLoading = null; }
  }
  async function saveTests(list) {
    await commitFiles([{ path: "privado/testes.json", content: JSON.stringify(await encMK(JSON.stringify(list))) + "\n" }], "Atualizar calendário");
    T = list;
  }
  const discs = () => [...new Set([...(data.categorias || []).map(c => nice(c.nome)), ...(T || []).map(t => t.disc)])].filter(Boolean);
  function countdown(iso) {
    const n = Math.round((parseIso(iso) - parseIso(todayIso())) / 864e5);
    if (n === 0) return ["Hoje", true]; if (n === 1) return ["Amanhã", true];
    if (n > 1) return [`Faltam ${n} dias`, n <= 3];
    return [n === -1 ? "Ontem" : `Há ${-n} dias`, false];
  }
  async function drawCal() {
    const box = Q("#pnCal", main); if (!box) return;
    const big = sec === "cal";
    if (!T) {
      box.innerHTML = `<div class="pn-ct"><h3>Testes</h3></div><div class="cal-empty">A abrir</div>`;
      const r = await loadTests();
      if (!Q("#pnCal", main)) return;
      if (r === null) {
        box.innerHTML = `<div class="pn-ct"><h3>Testes</h3></div><div class="cal-empty">Os testes ficam cifrados com a tua password<br><br>
          <button class="pn-btn pri" id="calUnlock">Desbloquear</button></div>`;
        Q("#calUnlock", box).onclick = async () => { try { await ensureMK(); closeModal(); T = null; drawCal(); } catch {} };
        return;
      }
    }
    const y = calM.getFullYear(), m = calM.getMonth();
    const first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, start = new Date(y, m, 1 - off);
    const td = todayIso(), byDay = {};
    T.forEach(t => (byDay[t.data] ||= []).push(t));
    let cells = "";
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), iso = isoOf(d);
      if (i >= 35 && d.getMonth() !== m) break;
      const ts = byDay[iso] || [];
      cells += `<button class="cal-d${d.getMonth() !== m ? " out" : ""}${iso < td ? " past" : ""}${iso === td ? " today" : ""}${iso === calSel ? " sel" : ""}" data-d="${iso}">
        ${d.getDate()}<span class="dots">${ts.slice(0, 3).map(t => `<i style="background:${colorOf(t.disc)}"></i>`).join("")}</span></button>`;
    }
    const mName = first.toLocaleDateString("pt-PT", { month: "long", year: "numeric" }).replace(" de ", " ");
    const up = T.filter(t => t.data >= td).sort((a, b) => a.data.localeCompare(b.data));
    const dayList = calSel ? T.filter(t => t.data === calSel) : null;
    const list = dayList && dayList.length ? dayList : up.slice(0, big ? 50 : 6);
    const recent = big ? T.filter(t => t.data < td).sort((a, b) => b.data.localeCompare(a.data)).slice(0, 5) : [];
    box.innerHTML = `<div class="pn-ct"><h3>Testes</h3><span class="pn-sub">${up.length ? up.length + " a seguir" : ""}</span></div>
      <div class="cal-top"><b>${esc(mName)}</b><div class="cal-nav"><button data-cm="-1" aria-label="Mês anterior">${I.left}</button><button data-cm="1" aria-label="Mês seguinte">${I.right}</button></div></div>
      <div class="cal-g">${["S", "T", "Q", "Q", "S", "S", "D"].map(w => `<span class="wd">${w}</span>`).join("")}${cells}</div>
      <div class="cal-list">
        <h4><span>${dayList && dayList.length ? "Neste dia" : "A seguir"}</span>${calSel ? `<button class="pn-sub" data-cs="x">Ver todos</button>` : ""}</h4>
        ${list.length ? list.map(tstRow).join("") : `<div class="cal-empty">${T.length ? "Nenhum teste marcado a partir de hoje" : "Ainda não há testes marcados. Toca num dia para adicionar"}</div>`}
        ${recent.length ? `<h4><span>Já passaram</span></h4>${recent.map(tstRow).join("")}` : ""}
        <div id="calF"></div>
        <button class="pn-btn cal-add" data-ca="1">${I.plus} Adicionar teste</button>
      </div>`;
    QA("[data-cm]", box).forEach(b => b.onclick = () => { calM = new Date(y, m + +b.dataset.cm, 1); drawCal(); });
    QA(".cal-d", box).forEach(b => b.onclick = () => {
      const iso = b.dataset.d;
      if (calSel === iso) { calSel = null; drawCal(); return; }
      calSel = iso; const has = (byDay[iso] || []).length;
      drawCal().then(() => { if (!has) showTestForm({ data: iso }); });
    });
    const cs = Q("[data-cs]", box); if (cs) cs.onclick = () => { calSel = null; drawCal(); };
    Q("[data-ca]", box).onclick = () => showTestForm({ data: calSel || "" });
    QA(".tst", box).forEach(b => b.onclick = () => showTestForm(T.find(t => t.id === b.dataset.id)));
  }
  function tstRow(t) {
    const [cd, hot] = countdown(t.data);
    const dt = parseIso(t.data).toLocaleDateString("pt-PT", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
    return `<button class="tst${t.data < todayIso() ? " past" : ""}" data-id="${esc(t.id)}"><span class="bd" style="background:${colorOf(t.disc)}"></span>
      <span class="tx"><b>${esc(t.disc)}${t.nome ? " · " + esc(t.nome) : ""}</b><span>${esc(dt)}${t.nota ? " · " + esc(t.nota) : ""}</span></span><span class="cd${hot ? " hot" : ""}">${cd}</span></button>`;
  }
  function showTestForm(t) {
    const f = Q("#calF", main); if (!f) return;
    const edit = !!(t && t.id);
    const ds = discs();
    const disc = t && t.disc || "";
    f.innerHTML = `<div class="cal-form">
      <div class="row"><select class="pn-in" id="tfD">${ds.map(d => `<option ${d === disc ? "selected" : ""}>${esc(d)}</option>`).join("")}<option value="__new">+ Outra…</option></select>
        <input class="pn-in" type="date" id="tfDt" value="${esc(t && t.data || "")}"></div>
      <input class="pn-in hidden" id="tfDn" placeholder="Nome da disciplina">
      <input class="pn-in" id="tfN" placeholder="Matéria (ex.: Trigonometria, Lusíadas…)" value="${esc(t && t.nome || "")}" maxlength="80">
      <input class="pn-in" id="tfO" placeholder="Nota (opcional — ex.: sala 12, levar calculadora)" value="${esc(t && t.nota || "")}" maxlength="120">
      <div class="cal-msg" id="tfM"></div>
      <div class="act">${edit ? `<button class="pn-btn del" id="tfX">Apagar</button>` : ""}<button class="pn-btn ghost" id="tfC">Cancelar</button><button class="pn-btn pri" id="tfS">${edit ? "Guardar" : "Adicionar"}</button></div></div>`;
    if (!ds.length) Q("#tfD", f).value = "__new";
    const sel = Q("#tfD", f), dn = Q("#tfDn", f);
    const sync = () => dn.classList.toggle("hidden", sel.value !== "__new"); sync(); sel.onchange = sync;
    f.scrollIntoView({ block: "nearest", behavior: RM() ? "auto" : "smooth" });
    Q("#tfC", f).onclick = () => { f.innerHTML = ""; };
    const run = async list => {
      QA("button", f).forEach(b => b.disabled = true); Q("#tfM", f).textContent = "A guardar…";
      try { await saveTests(list); toast("Calendário atualizado"); drawCal(); }
      catch (err) { QA("button", f).forEach(b => b.disabled = false); Q("#tfM", f).textContent = err.message; }
    };
    if (edit) Q("#tfX", f).onclick = () => { if (confirm("Apagar este teste do calendário?")) run(T.filter(x => x.id !== t.id)); };
    Q("#tfS", f).onclick = () => {
      const d = sel.value === "__new" ? dn.value.trim() : sel.value, dt = Q("#tfDt", f).value;
      if (!d) return Q("#tfM", f).textContent = "Escolhe a disciplina.";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dt)) return Q("#tfM", f).textContent = "Escolhe a data do teste.";
      const it = { id: edit ? t.id : Math.random().toString(36).slice(2, 10), disc: d, data: dt, nome: Q("#tfN", f).value.trim(), nota: Q("#tfO", f).value.trim() };
      if (!it.nota) delete it.nota;
      calSel = dt; calM = new Date(+dt.slice(0, 4), +dt.slice(5, 7) - 1, 1);
      run(edit ? T.map(x => x.id === t.id ? it : x) : [...T, it]);
    };
  }

  // ---------- lista de resumos ----------
  function drawList() {
    const box = Q("#pnList", main); if (!box) return;
    const q = fold(listQ), hit = n => !q || fold(n).includes(q);
    const top = `<div class="ls-top"><h3>Resumos</h3>
      <input class="pn-in ls-q" id="lsQ" type="search" placeholder="Procurar" value="${esc(listQ)}">
      <div class="seg2"><button data-lm="pub" class="${listMode === "pub" ? "on" : ""}">Públicos</button><button data-lm="priv" class="${listMode === "priv" ? "on" : ""}">Só para mim</button></div></div>`;
    let body = "";
    if (listMode === "pub") {
      const cats = draft.categorias;
      const opts = sel => cats.map((c, i) => `<option value="${i}" ${i === sel ? "selected" : ""}>${esc(nice(c.nome))}</option>`).join("");
      body = cats.map((c, ci) => {
        const rows = c.links.map((l, li) => {
          if (!hit(l.nome) && !hit(c.nome)) return "";
          const own = ownPath(l.url), pdf = ownPdf(l.url), path = own ? "/" + own + "/" : pdf ? "/pdf/" + pdf : "";
          const v = V && V.per && V.per[path];
          return `<div class="ls-row" data-c="${ci}" data-l="${li}" ${path ? `data-path="${esc(path)}"` : ""}>
            <input class="nm" data-k="nome" value="${esc(l.nome)}" placeholder="Nome" aria-label="Nome">
            ${!own && !pdf ? `<input class="pn-in url" data-k="url" value="${esc(l.url)}" placeholder="https://…" aria-label="Link">` : ""}
            ${pdf ? '<span class="tag">PDF</span>' : ""}
            <span class="vw" title="Visitas nos últimos 30 dias">${v ? fmtN(v.d30) + " visitas" : ""}</span>
            <select class="pn-in mv" data-k="cat" aria-label="Disciplina">${opts(ci)}</select>
            ${l.url ? `<button class="nv${novoOn(l, !savedKeys().has(linkKey(l.url))) ? " on" : ""}" data-a="novo" title="Etiqueta «Novo» para quem ainda não abriu">Novo</button>` : ""}
            <button class="ib" data-a="up" title="Subir">${I.up}</button><button class="ib" data-a="down" title="Descer">${I.down}</button>
            ${own || pdf ? `<button class="ib" data-a="rep" title="Substituir o ficheiro">${I.swap}</button>` : ""}
            ${l.url ? `<a class="ib" href="${esc(l.url)}" target="_blank" rel="noopener" title="Abrir">${I.open}</a>` : ""}
            <button class="ib dl" data-a="del" title="Apagar">${I.trash}</button></div>`;
        }).join("");
        if (q && !rows) return "";
        return `<div class="ls-cat" data-c="${ci}"><div class="ls-ch"><span class="sw" style="background:${colorOf(c.nome)}"></span>
          <input data-k="cat-nome" value="${esc(nice(c.nome))}" aria-label="Nome da disciplina">
          <button class="ib" data-a="cat-up" title="Mover para cima">${I.up}</button>
          ${!c.links.length ? `<button class="ib dl" data-a="cat-del" title="Apagar disciplina">${I.trash}</button>` : ""}
          <button class="ib" data-a="link-add" title="Adicionar link externo">${I.plus}</button></div>${rows || `<div class="ls-empty">Sem resumos</div>`}</div>`;
      }).join("") || `<div class="ls-empty">Nada encontrado.</div>`;
      body += `<div class="ls-add"><button class="pn-btn" data-a="cat-add">${I.plus} Nova disciplina</button><button class="pn-btn pri" data-go="upload">${I.cloud} Carregar resumo</button></div>`;
    } else {
      if (!privDraft) body = `<div class="ls-empty">Os teus resumos privados estão cifrados.<br><br><button class="pn-btn pri" data-a="p-unlock">Desbloquear</button></div>`;
      else {
        const cs = [...new Set([...draft.categorias.map(c => c.nome), ...privDraft.map(p => p.cat || "OUTROS"), "OUTROS"])];
        body = privDraft.map((p, i) => hit(p.nome) ? `<div class="ls-row" data-p="${i}"><span class="sw" style="width:8px;height:8px;border-radius:50%;flex:none;background:${colorOf(p.cat)}"></span>
          <input class="nm" data-k="p-nome" value="${esc(p.nome)}" aria-label="Nome">${p.tipo === "pdf" ? '<span class="tag">PDF</span>' : ""}
          <select class="pn-in mv" data-k="p-cat">${cs.map(c => `<option ${c === (p.cat || "OUTROS") ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
          <button class="nv${novoOn(p, false) ? " on" : ""}" data-a="p-novo">Novo</button>
          <a class="ib" href="/privado/?r=${esc(p.id)}" target="_blank" rel="noopener" title="Abrir">${I.open}</a>
          <button class="ib dl" data-a="p-del" title="Apagar">${I.trash}</button></div>` : "").join("") || `<div class="ls-empty">${privDraft.length ? "Nada encontrado." : "Ainda não tens resumos privados. Carrega um e escolhe «Só para mim»."}</div>`;
      }
    }
    box.innerHTML = top + `<div id="lsBody">${body}</div>`;
    const qi = Q("#lsQ", box);
    qi.oninput = () => { listQ = qi.value; const pos = qi.selectionStart; drawList(); const n = Q("#lsQ", main); n.focus(); try { n.setSelectionRange(pos, pos); } catch {} };
    QA("[data-lm]", box).forEach(b => b.onclick = () => { listMode = b.dataset.lm; drawList(); });
    box.oninput = e => {
      const t = e.target, k = t.dataset.k; if (!k) return;
      const r = t.closest(".ls-row"), cat = t.closest(".ls-cat");
      if (k === "nome" || k === "url") draft.categorias[+r.dataset.c].links[+r.dataset.l][k] = k === "url" ? t.value.trim() : t.value;
      else if (k === "cat-nome") draft.categorias[+cat.dataset.c].nome = t.value;
      else if (k === "p-nome") privDraft[+r.dataset.p].nome = t.value;
      else return;
      updSave();
    };
    box.onchange = e => {
      const t = e.target, k = t.dataset.k, r = t.closest(".ls-row"); if (!k || !r) return;
      if (k === "cat") { const ci = +r.dataset.c, li = +r.dataset.l, to = +t.value; const [it] = draft.categorias[ci].links.splice(li, 1); draft.categorias[to].links.push(it); drawList(); }
      if (k === "p-cat") { privDraft[+r.dataset.p].cat = t.value; drawList(); }
      updSave();
    };
    box.onclick = async e => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      const a = b.dataset.a, r = b.closest(".ls-row"), cat = b.closest(".ls-cat");
      const ci = r ? +r.dataset.c : cat ? +cat.dataset.c : -1, li = r ? +r.dataset.l : -1, cats = draft.categorias;
      switch (a) {
        case "novo": toggleNovo(cats[ci].links[li]); break;
        case "up": swap(cats[ci].links, li, li - 1); break;
        case "down": swap(cats[ci].links, li, li + 1); break;
        case "del": if (!confirm(`Tirar “${cats[ci].links[li].nome}” do site?\n(Só fica apagado quando carregares em Guardar.)`)) return; cats[ci].links.splice(li, 1); break;
        case "rep": return openUpload({ ci, li });
        case "cat-up": swap(cats, ci, ci - 1); break;
        case "cat-del": cats.splice(ci, 1); break;
        case "cat-add": cats.push({ nome: "NOVA DISCIPLINA", links: [] }); break;
        case "link-add": cats[ci].links.push({ nome: "", url: "", atalho: "" }); break;
        case "p-novo": toggleNovo(privDraft[+r.dataset.p]); break;
        case "p-del": if (!confirm(`Apagar “${privDraft[+r.dataset.p].nome}”? (só quando carregares em Guardar)`)) return; privDraft.splice(+r.dataset.p, 1); break;
        case "p-unlock": try { await ensureMK(); closeModal(); await loadPrivate(); privDraft = privList ? clone(privList) : []; } catch {} break;
        default: return;
      }
      drawList(); updSave();
      if (a === "cat-add") { const ins = QA(".ls-ch input", main); ins[ins.length - 1]?.select(); }
      if (a === "link-add") { const rs = QA(`.ls-cat[data-c="${ci}"] .ls-row .nm`, main); rs[rs.length - 1]?.focus(); }
    };
  }

  // ---------- definições ----------
  function setCard() {
    return `<div class="set-g">
      <section class="pn-card" style="--i:0"><div class="pn-ct"><h3>Site</h3></div>
        <label class="pn-sub">Título da página inicial</label><input class="pn-in" id="stT" value="${esc(draft.titulo || "")}" style="margin:6px 0 14px">
        <label class="pn-sub">Contador de visitas · código do GoatCounter</label><input class="pn-in" id="stC" value="${esc(draft.contador || "")}" placeholder="ex.: resumos" autocapitalize="off" spellcheck="false" style="margin-top:6px">
        <p style="margin-top:10px">Para os números aparecerem no painel, liga «Allow adding visitor counts on your website» nas Settings do GoatCounter.</p></section>
      <section class="pn-card" style="--i:1"><div class="pn-ct"><h3>Sessão</h3></div>
        <p>${remember() ? "Este aparelho está lembrado durante 30 dias." : "Esta sessão acaba quando fechares o browser."} O cadeado e o «Ver site» não terminam a sessão.</p>
        <button class="pn-btn" data-go="out">${I.out} Terminar sessão neste aparelho</button></section>
      <section class="pn-card" style="--i:2"><div class="pn-ct"><h3>Editor clássico</h3></div>
        <p>O editor antigo, com atalhos e links tal como aparecem na página inicial.</p>
        <button class="pn-btn" data-go="classic">Abrir editor clássico</button></section></div>`;
  }
  function wireSet() {
    const t = Q("#stT", main), c = Q("#stC", main);
    t.oninput = () => { draft.titulo = t.value; updSave(); };
    c.oninput = () => {
      const v = c.value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\.goatcounter\.com.*$/, "").replace(/\/.*$/, "");
      if (v) draft.contador = v; else delete draft.contador; V = null; updSave();
    };
  }

  // ---------- carregar (folha) ----------
  let U = null;
  function openUpload(target, files, pick) {
    QA(".pn-sheet").forEach(s => s.remove());
    const rep = target ? draft.categorias[target.ci].links[target.li] : null;
    U = { target, rep, html: "", pdf: null, risky: [], keyFix: null, priv: false, files: [], slugTouched: false };
    const sh = document.createElement("div"); sh.className = "pn-sheet"; sh.dataset.up = "1";
    const cats = draft.categorias.map((c, i) => `<option value="${i}">${esc(nice(c.nome))}</option>`).join("");
    sh.innerHTML = `<div class="shbox" role="dialog" aria-modal="true">
      <div class="hd"><h3>${rep ? "Substituir resumo" : "Carregar resumo"}</h3><button class="x" id="uX" aria-label="Fechar">${I.x}</button></div>
      <div class="up-zone"><div id="uPillHost"></div></div>
      <div class="fields">
        ${rep ? `<p class="pn-sub" style="text-align:center;margin:0">Nova versão de <b>${esc(rep.nome)}</b> — o endereço e o progresso ficam iguais.</p>` :
          `<div class="seg3"><button class="on" id="uPub">Público</button><button id="uPriv">Só para mim</button></div>
          <div id="uPubF"><label class="f">Título</label><input class="pn-in" id="uTitle" placeholder="Ex.: Inflação e taxas de juro">
          <label class="f">Disciplina</label><select class="pn-in" id="uCat">${cats}<option value="new">+ Nova disciplina…</option></select>
          <input class="pn-in hidden" id="uNewCat" placeholder="Nome da nova disciplina" style="margin-top:6px">
          <label class="f">Endereço</label><div class="slug"><span>${esc(location.host)}/</span><input id="uSlug" placeholder="economia-inflacao" autocapitalize="off" spellcheck="false"></div></div>
          <label class="chk"><input type="checkbox" id="uNovo" checked> Mostrar «Novo» a quem ainda não abriu</label>`}
        <div class="note" id="uNote"></div></div>
      <div class="msg" id="uMsg"></div>
      <div class="act"><button class="pn-btn ghost" id="uC">Cancelar</button><button class="pn-btn pri" id="uGo">${rep ? "Substituir" : "Publicar"}</button></div></div>`;
    root.appendChild(sh);
    const fi = Q("#pnFile", root);
    const closeSh = () => { if (U && U.busy) return; sh.remove(); U = null; };
    Q("#uX", sh).onclick = closeSh; Q("#uC", sh).onclick = closeSh;
    sh.addEventListener("click", e => { if (e.target === sh) closeSh(); });
    sh.addEventListener("keydown", e => { if (e.key === "Escape") closeSh(); });
    U.pill = UpPill(Q("#uPillHost", sh), { idle: matchMedia("(hover:none)").matches ? "Toca para escolher" : "Larga o ficheiro aqui" });
    U.pill.onPick(() => { if (U.busy || U.done) return; fi.multiple = U.priv; fi.accept = rep ? (ownPdf(rep.url) ? ".pdf,application/pdf" : ".html,.htm,text/html") : ".html,.htm,text/html,.pdf,application/pdf"; fi.value = ""; fi.click(); });
    fi.onchange = () => { if (fi.files.length) upFiles([...fi.files]); };
    if (!rep) {
      const setMode = p => {
        U.priv = p; Q("#uPub", sh).classList.toggle("on", !p); Q("#uPriv", sh).classList.toggle("on", p);
        Q("#uPubF", sh).classList.toggle("hidden", p); Q("#uGo", sh).textContent = p ? "Guardar privado" : "Publicar";
        Q("#uNote", sh).innerHTML = p ? "Ficam cifrados com a tua password. No GitHub só há texto ilegível e só tu os vês. Podes escolher vários ficheiros de uma vez." : "";
        if (U.files.length) upFiles(U.files);
      };
      Q("#uPub", sh).onclick = () => setMode(false); Q("#uPriv", sh).onclick = () => setMode(true);
      Q("#uCat", sh).onchange = () => { Q("#uNewCat", sh).classList.toggle("hidden", Q("#uCat", sh).value !== "new"); autoSlug(); };
      Q("#uSlug", sh).oninput = () => { U.slugTouched = true; };
      Q("#uTitle", sh).oninput = autoSlug;
    }
    Q("#uGo", sh).onclick = publish;
    if (files && files.length) upFiles(files);
    else if (pick) { fi.multiple = false; fi.value = ""; fi.click(); }
  }
  function autoSlug() {
    if (U.slugTouched) return;
    const c = Q("#uCat").value;
    Q("#uSlug").value = slugify((c !== "new" ? draft.categorias[+c].nome + " " : "") + Q("#uTitle").value);
  }
  const uMsg = (t, ok) => { const m = Q("#uMsg"); if (m) { m.textContent = t || ""; m.classList.toggle("ok", !!ok); } };
  function pillFile(name, chip) { if (U && U.pill) U.pill.file(name, chip || "HTML"); }
  async function upFiles(fs) {
    if (!U || U.busy) return;
    U.files = fs; U.html = ""; U.pdf = null; U.risky = []; U.keyFix = null; uMsg("");
    const note = Q("#uNote"), rep = U.rep;
    if (U.priv) {
      const big = fs.find(f => f.size / 1048576 > MAX_MB);
      pillFile(fs.length > 1 ? `${fs.length} ficheiros` : fs[0].name, typeOf(fs[0]));
      note.innerHTML = big ? `<span class="bad">“${esc(big.name)}” tem mais de ${MAX_MB} MB. Comprime-o primeiro.</span>` : "Vão ficar cifrados com a tua password. O título e a disciplina são lidos de cada ficheiro.";
      return;
    }
    const f = fs[0];
    pillFile(f.name, isPdfFile(f) ? "PDF" : "HTML");
    const notes = [];
    if (isPdfFile(f)) {
      const mb = f.size / 1048576;
      if (mb > MAX_MB) { note.innerHTML = `<span class="bad">Este PDF tem ${mb.toFixed(0)} MB — o máximo é ${MAX_MB} MB. Comprime-o primeiro (ex.: ilovepdf.com → Comprimir).</span>`; return; }
      if (rep && !ownPdf(rep.url)) { note.innerHTML = '<span class="bad">Este item é um HTML; escolhe um ficheiro HTML.</span>'; return; }
      U.pdf = new Uint8Array(await f.arrayBuffer());
      if (mb > 15) notes.push(`<span class="warn">${mb.toFixed(1)} MB é grande — vai demorar a abrir no telemóvel.</span>`);
      if (!rep) {
        const meta = guessMetaName(f.name);
        if (!Q("#uTitle").value) Q("#uTitle").value = meta.nome;
        const gi = draft.categorias.findIndex(c => c.nome === meta.cat); if (gi >= 0) Q("#uCat").value = String(gi);
        autoSlug();
      }
      notes.push("Abre no leitor de PDF do site, com o botão “Resumos” para voltar.");
      note.innerHTML = notes.join("<br>"); return;
    }
    if (rep && ownPdf(rep.url)) { note.innerHTML = '<span class="bad">Este item é um PDF; escolhe um ficheiro PDF.</span>'; return; }
    const html = await f.text(); U.html = html;
    U.risky = riskyHTML(html);
    if (U.risky.length) notes.push(`<span class="bad">Cuidado: este ficheiro ${U.risky.map(esc).join("; ")}. Um HTML corre com os mesmos acessos que tu no site. Só o carregues se souberes exatamente de onde vem.</span><label class="chk"><input type="checkbox" id="upRisk"> Sei de onde vem este ficheiro e quero carregá-lo</label>`);
    if (!/<html|<body|<!doctype/i.test(html)) notes.push('<span class="warn">Isto não parece um ficheiro HTML completo.</span>');
    if (!rep) {
      let t = titleFromHTML(html); const ft = fold(t);
      const guess = draft.categorias.findIndex(c => ft.includes(fold(c.nome)));
      if (guess >= 0) {
        Q("#uCat").value = String(guess);
        const parts = t.split(/\s+[—–-]\s+/);
        if (parts.length > 1 && fold(parts[0]).includes(fold(draft.categorias[guess].nome))) t = parts.slice(1).join(" — ");
      }
      if (t && !Q("#uTitle").value) Q("#uTitle").value = t.charAt(0).toUpperCase() + t.slice(1);
      autoSlug();
    }
    const mine = storageKeys(html);
    if (mine.size) {
      uMsg("A verificar…", true);
      const others = await existingKeys(rep ? ownPath(rep.url) : null);
      uMsg("");
      const clash = [...mine].filter(k => others.has(k));
      if (clash.length) { U.keyFix = clash; notes.push(`<span class="warn">Guarda o progresso com o mesmo nome que “${esc(others.get(clash[0]))}”. Vou mudar esse nome sozinho para não se misturarem.</span>`); }
    }
    notes.push("O botão “Resumos” e o “Continuar onde paraste” são acrescentados sozinhos.");
    note.innerHTML = notes.join("<br>");
  }

  // progresso real (commitFiles chama window.pnProgress) + animação suave
  // progresso suave como no vídeo: anda sempre de forma contínua (mín. ~2 s), segue o envio real e abranda perto do fim
  function startProgress() {
    const pill = U.pill;
    let goal = .03, shown = 0, done = false, raf, t0 = performance.now(), last = t0;
    window.pnProgress = f => { goal = Math.max(goal, f); };
    const tick = now => {
      const dt = Math.min(.05, (now - last) / 1000), t = (now - t0) / 1000; last = now;
      const soft = .93 * (1 - Math.exp(-t / 2.4));
      const target = done ? 1 : Math.min(.96, Math.max(goal * .97, Math.min(soft, goal + .3)));
      const step = Math.max(0, target - shown) * Math.min(1, dt * (done ? 5 : 3.2));
      shown = Math.min(1, shown + Math.min(step, (done ? 1 : .5) * dt));
      pill.progress(shown);
      if (done && shown > .997) return;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return {
      finish: word => new Promise(res => { done = true; const w = () => { if (shown > .997) { cancelAnimationFrame(raf); pill.progress(1); pill.done(word).then(res); } else requestAnimationFrame(w); }; w(); }),
      fail: () => { cancelAnimationFrame(raf); window.pnProgress = null; const f = U.files[0]; pill.idle(); if (f) pill.file(U.files.length > 1 ? `${U.files.length} ficheiros` : f.name, typeOf(f)); },
    };
  }
  async function publish() {
    if (!U || U.busy) return;
    const sh = Q(".pn-sheet[data-up]"), rep = U.rep;
    if (!U.files.length) return uMsg("Escolhe o ficheiro primeiro.");
    if (U.priv) return publishPrivate();
    if (!U.html && !U.pdf) return uMsg("Este ficheiro não pode ser usado — vê o aviso em cima.");
    if (U.html && U.risky.length && !(Q("#upRisk") && Q("#upRisk").checked)) return uMsg("Este ficheiro tem código suspeito. Confirma que sabes de onde vem, ou não o carregues.");
    const taken = new Set(); draft.categorias.forEach(c => c.links.forEach(l => { const s = ownPath(l.url) || ownPdf(l.url); if (s) taken.add(s); }));
    const snap = clone(draft);
    let slug, ci, title;
    if (rep) slug = ownPath(rep.url) || ownPdf(rep.url);
    else {
      title = Q("#uTitle").value.trim(); if (!title) return uMsg("Falta o título.");
      if (Q("#uCat").value === "new") { const n = Q("#uNewCat").value.trim(); if (!n) return uMsg("Falta o nome da nova disciplina."); draft.categorias.push({ nome: n.toUpperCase(), links: [] }); ci = draft.categorias.length - 1; }
      else ci = +Q("#uCat").value;
      slug = slugify(Q("#uSlug").value || title);
      if (taken.has(slug) || RESERVED.has(slug)) { draft = snap; return uMsg(`O endereço /${slug} já está a ser usado. Escolhe outro.`); }
    }
    let out = U.pdf || prepareHTML(U.html);
    if (U.keyFix && !U.pdf) for (const k of U.keyFix) out = out.split(`"${k}"`).join(`"${k}-${slug}"`).split(`'${k}'`).join(`'${k}-${slug}'`).split("`" + k + "`").join("`" + k + "-" + slug + "`");
    const today = new Date().toISOString().slice(0, 10);
    if (!rep) draft.categorias[ci].links.push(U.pdf
      ? { nome: title, url: `${location.origin}/pdf/?f=${slug}`, atalho: "", tipo: "pdf", adicionado: today, ...(Q("#uNovo").checked ? {} : { novo: false }) }
      : { nome: title, url: `${location.origin}/${slug}/`, atalho: "", adicionado: today, ...(Q("#uNovo").checked ? {} : { novo: false }) });
    else { const L = draft.categorias[U.target.ci].links[U.target.li]; L.atualizado = today; }
    U.busy = true; sh.classList.add("busy"); uMsg(""); QA(".act button", sh).forEach(b => b.disabled = true);
    const pr = startProgress();
    const ok = await doSave([{ path: U.pdf ? `pdfs/${slug}.pdf` : `${slug}/index.html`, content: out }], (rep ? "Atualizar " : "Novo ") + slug);
    if (!ok) {
      pr.fail(); U.busy = false; sh.classList.remove("busy"); QA(".act button", sh).forEach(b => b.disabled = false);
      draft = snap; render(false); updSave();
      uMsg(Q("#editMsg").textContent || "Não foi possível publicar."); return;
    }
    await pr.finish(rep ? "Atualizado" : "Publicado"); window.pnProgress = null;
    success( rep ? "Resumo atualizado. Aparece no site daqui a 1 minuto" : `Publicado em ${location.host}/${slug}. Aparece daqui a 1 minuto`);
  }
  async function publishPrivate() {
    const sh = Q(".pn-sheet[data-up]"), fs = U.files;
    if (fs.some(f => f.size / 1048576 > MAX_MB)) return uMsg(`Há um ficheiro com mais de ${MAX_MB} MB.`);
    U.busy = true; QA(".act button", sh).forEach(b => b.disabled = true);
    try { await ensureMK(); closeModal(); } catch (e) { U.busy = false; QA(".act button", sh).forEach(b => b.disabled = false); return uMsg(e.message === "cancelado" ? "" : e.message); }
    sh.classList.add("busy"); uMsg("");
    const pr = startProgress();
    try {
      const list = clone((await loadPrivate()) || []), out = [], today = new Date().toISOString().slice(0, 10), novo = Q("#uNovo").checked;
      for (const f of fs) {
        const id = b64e(crypto.getRandomValues(new Uint8Array(9))).replace(/[+/=]/g, c => ({ "+": "a", "/": "b", "=": "" }[c]));
        if (isPdfFile(f)) {
          const meta = guessMetaName(f.name);
          out.push({ path: `privado/${id}.json`, content: JSON.stringify(await encMK(new Uint8Array(await f.arrayBuffer()), "pdf")) + "\n" });
          list.push({ id, nome: meta.nome, cat: meta.cat, tipo: "pdf", adicionado: today, ...(novo ? {} : { novo: false }) });
        } else {
          const raw = prepareHTML(await f.text()), meta = guessMeta(raw);
          out.push({ path: `privado/${id}.json`, content: JSON.stringify(await encMK(raw)) + "\n" });
          list.push({ id, nome: meta.nome, cat: meta.cat, adicionado: today, ...(novo ? {} : { novo: false }) });
        }
      }
      out.push(await privListFile(list));
      await commitFiles(out, "Atualizar");
      const hadEdits = privDraft && privList && JSON.stringify(privDraft) !== JSON.stringify(privList);
      privListSaved(list);
      if (!hadEdits) privDraft = clone(list); else privDraft.push(...list.filter(x => !privDraft.some(y => y.id === x.id)));
      await pr.finish("Guardado"); window.pnProgress = null;
      success( `${fs.length} resumo${fs.length > 1 ? "s" : ""} privado${fs.length > 1 ? "s" : ""} guardado${fs.length > 1 ? "s" : ""}`);
      if (sec === "list") drawList();
    } catch (err) {
      pr.fail(); U.busy = false; sh.classList.remove("busy"); QA(".act button", sh).forEach(b => b.disabled = false); uMsg(err.message);
    }
  }
  function success(msg) {
    QA(".pn-sheet .act button").forEach(b => b.disabled = true);
    toast(msg);
    setTimeout(() => { Q(".pn-sheet[data-up]")?.remove(); U = null; }, 1700);
  }

  // ---------- animação de entrada (cópia da "Dashboard V22") ----------
  // 1) ecrã escuro com o cadeado ao centro e o nome por baixo  2) o cadeado abre-se
  // 3) o nome apaga-se e o cadeado voa para o canto da barra  4) um círculo abre o painel a partir do canto
  // 5) lá dentro: o título escreve-se letra a letra, os números rolam e as barras crescem
  function intro(from) {
    return new Promise(resolve => {
      const finish = () => { root.classList.remove("pn-pre", "pn-revealing"); root.style.clipPath = ""; inner(); resolve(); };
      if (RM() || !Element.prototype.animate) return finish();
      const ov = document.createElement("div"); ov.className = "pn-intro";
      ov.innerHTML = `<div class="pn-intro-cap">resumos.eu</div>`;
      const lk = document.createElement("div"); lk.className = "pn-intro-lk"; lk.innerHTML = LOCK(false);
      document.body.append(ov, lk);
      const shk = Q(".shk", lk), cap = Q(".pn-intro-cap", ov);
      const logos = root.querySelectorAll(".pn-logo, .pn-logoM"); logos.forEach(x => x.style.visibility = "hidden");
      const W = innerWidth, H = innerHeight, S = 56, cx = W / 2 - S / 2, cy = H / 2 - S / 2 - 14;
      const tgt = [Q("#pnLogo", root), Q("#pnLogoM", root)].find(e => e && e.offsetParent) || Q("#pnLogo", root);
      const r = tgt.getBoundingClientRect(), k2 = (r.width * .62) / S;
      const ex = r.left + r.width / 2 - S / 2, ey = r.top + r.height / 2 - S / 2, ox = r.left + r.width / 2, oy = r.top + r.height / 2;
      const TF = (x, y, k) => `translate(${x}px,${y}px) scale(${k})`;
      const E = "cubic-bezier(.32,.72,0,1)";
      root.classList.add("pn-revealing");
      root.style.clipPath = `circle(0px at ${ox}px ${oy}px)`;
      // 1 — aparece (com um pequeno "piscar", como o logótipo do vídeo)
      ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: "forwards" });
      lk.animate([{ transform: TF(cx, cy, from ? .7 : .9), opacity: 0 }, { transform: TF(cx, cy, 1), opacity: 1, offset: .5 }, { opacity: .35, offset: .62 }, { opacity: 1, offset: .74 }, { transform: TF(cx, cy, 1), opacity: 1 }],
        { duration: 620, easing: "ease-out", fill: "forwards" });
      cap.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 160, easing: E, fill: "forwards" });
      const wait = ms => new Promise(r2 => setTimeout(r2, ms));
      wait(640).then(() => shk.animate([{ transform: "none" }, { transform: "translateY(-2.6px)", offset: .45 }, { transform: "translateY(-1.5px) rotate(-24deg)" }],
          { duration: 420, easing: "cubic-bezier(.34,1.4,.64,1)", fill: "forwards" }).finished)
        .then(() => wait(220))
        .then(() => {   // 3 — o nome apaga-se e o cadeado voa para o canto
          cap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
          lk.animate([{ transform: TF(cx, cy, 1) }, { transform: TF(ex, ey, k2) }], { duration: 520, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" });
          return wait(400);   // o círculo começa a abrir quando o cadeado está a chegar
        })
        .then(() => {   // 4 — o círculo abre o painel a partir do cadeado
          const R = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) + 20;
          root.classList.remove("pn-pre");
          logos.forEach(x => x.style.visibility = "");
          setTimeout(() => lk.remove(), 240);
          setTimeout(inner, 260);
          return root.animate([{ clipPath: `circle(0px at ${ox}px ${oy}px)` }, { clipPath: `circle(28px at ${ox}px ${oy}px)`, offset: .12 }, { clipPath: `circle(${R}px at ${ox}px ${oy}px)` }],
            { duration: 900, easing: "cubic-bezier(.55,0,.25,1)", fill: "forwards" }).finished;
        })
        .then(() => { ov.remove(); root.getAnimations().forEach(a => a.cancel()); root.style.clipPath = ""; root.classList.remove("pn-revealing"); resolve(); })
        .catch(() => { ov.remove(); lk.remove(); logos.forEach(x => x.style.visibility = ""); finish(); });
    });
  }
  // o que acontece dentro do painel depois de abrir
  let introDone = false;
  function inner() {
    if (!root) return;
    const h = Q(".pn-head h1", main);
    if (h && !RM()) typeIn(h);
    QA(".pn-card", main).forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
      { duration: 520, delay: 80 + i * 70, easing: "cubic-bezier(.32,.72,0,1)", fill: "backwards" }));
    introDone = true;
    QA("[data-roll]", main).forEach(el => roll(el));
    requestAnimationFrame(() => growBars());
  }
  // título: letras aparecem uma a uma, de desfocado para nítido
  function typeIn(el) {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach(ch => { const s = document.createElement("span"); s.className = "ti"; s.textContent = ch; frag.appendChild(s); });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    QA(".ti", el).forEach((s, i) => { s.style.animationDelay = (i * 32) + "ms"; });
  }
  // números a rolar (como o "49 83" e o "10,4h" do vídeo)
  function roll(el) {
    const txt = el.dataset.roll; if (!txt) return;
    if (RM() || !introDone) { el.textContent = txt; el.setAttribute("aria-label", txt); return; }
    el.setAttribute("aria-label", txt);
    el.innerHTML = [...txt].map((ch, i) => /\d/.test(ch)
      ? `<span class="od" aria-hidden="true"><span class="od-s" style="--d:${ch};animation-delay:${i * 60}ms">${"0123456789".split("").map(d => `<span>${d}</span>`).join("")}</span><span class="od-v">${ch}</span></span>`
      : `<span>${esc(ch)}</span>`).join("");
    el.removeAttribute("data-roll");
  }

  // ---------- cápsula de carregar ----------
// Cápsula de carregar — cópia da "Upload Animation V2".
// Parada: dois segmentos (nuvem | texto). Ficheiro a chegar perto: a cápsula ganha cor, um contorno picotado
// e estica-se para cima a tentar agarrar o documento. Ao largar: o ficheiro entra numa bolha que se funde
// com a cápsula, anda com o progresso e no fim a cápsula enche-se da direita para a esquerda.
(function () {
  const ICON_CLOUD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7.2 18.2A4.6 4.6 0 0 1 6.6 9a6 6 0 0 1 11.3 1.5 3.9 3.9 0 0 1-.6 7.7"/><path d="M12 12.4v8.2M9 15.2l3-3 3 3"/></svg>';
  // ícone do ficheiro: PDF (linhas de texto + etiqueta vermelha) ou HTML (</> + etiqueta azul)
  const fileSvg = t => {
    const html = t === "HTML";
    const paper = `<path d="M5 1.5h21l12.5 12.5v33.5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-43a3 3 0 0 1 3-3z" fill="var(--upg-doc)" stroke="var(--upg-docline)"/><path d="M26 1.5v9.5a3 3 0 0 0 3 3h9.5" fill="var(--upg-docfold)"/>`;
    const body = html
      ? `<path d="M15.5 15.5l-5.5 5.5 5.5 5.5M24.5 15.5l5.5 5.5-5.5 5.5M22 13.5l-4 15" fill="none" stroke="var(--upg-docbar)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
         <rect x="5.5" y="36" width="26" height="10" rx="2.6" fill="var(--upg-tag-html)"/><text x="18.5" y="43.3" font-size="6.1" font-weight="800" text-anchor="middle" fill="#fff" font-family="-apple-system,Inter,Arial">HTML</text>`
      : `<rect x="8" y="12" width="15" height="2.6" rx="1.3" fill="var(--upg-docbar)"/><rect x="8" y="18" width="20" height="2.6" rx="1.3" fill="var(--upg-docbar)"/><rect x="8" y="24" width="17" height="2.6" rx="1.3" fill="var(--upg-docbar)"/>
         <rect x="8" y="36" width="19" height="10" rx="2.6" fill="var(--upg-tag-pdf)"/><text x="17.5" y="43.3" font-size="6.6" font-weight="800" text-anchor="middle" fill="#fff" font-family="-apple-system,Inter,Arial">PDF</text>`;
    return `<svg viewBox="0 0 40 52">${paper}${body}</svg>`;
  };
  const H = 60, R = H / 2, SEG = 60, RB = 18;   // altura, raio, segmento da nuvem, raio da "gota" que estica
  const f2 = n => Math.round(n * 100) / 100;
  // cápsula (com margem i: negativa = maior, positiva = mais pequena)
  const pillPath = (W, i) => { const r = R - i; return `M${R},${H - i} H${W - R} A${r},${r} 0 0 0 ${W - R},${i} H${R} A${r},${r} 0 0 0 ${R},${H - i} Z`; };
  const circlePath = (c, r) => r <= .3 ? "" : `M${f2(c.x - r)},${f2(c.y)} a${f2(r)},${f2(r)} 0 1,0 ${f2(2 * r)},0 a${f2(r)},${f2(r)} 0 1,0 ${f2(-2 * r)},0 Z`;
  // "pescoço" entre a cápsula e a gota — curva de metaball (as duas formas parecem líquido a puxar uma pela outra)
  function neckPath(r1, r2, c1, c2, v = .95, handle = 3) {
    const d = Math.hypot(c2.x - c1.x, c2.y - c1.y);
    if (r1 <= 0 || r2 <= .3 || d > r1 + r2 * 2.6 || d <= Math.abs(r1 - r2)) return "";
    let u1 = 0, u2 = 0;
    if (d < r1 + r2) {
      u1 = Math.acos(Math.max(-1, Math.min(1, (r1 * r1 + d * d - r2 * r2) / (2 * r1 * d))));
      u2 = Math.acos(Math.max(-1, Math.min(1, (r2 * r2 + d * d - r1 * r1) / (2 * r2 * d))));
    }
    const a = Math.atan2(c2.y - c1.y, c2.x - c1.x), spread = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d)));
    const a1 = a + u1 + (spread - u1) * v, a2 = a - u1 - (spread - u1) * v;
    const a3 = a + Math.PI - u2 - (Math.PI - u2 - spread) * v, a4 = a - Math.PI + u2 + (Math.PI - u2 - spread) * v;
    const P = (c, ang, r) => ({ x: c.x + r * Math.cos(ang), y: c.y + r * Math.sin(ang) });
    const p1 = P(c1, a1, r1), p2 = P(c1, a2, r1), p3 = P(c2, a3, r2), p4 = P(c2, a4, r2);
    const k = Math.min(v * handle, Math.hypot(p3.x - p1.x, p3.y - p1.y) / (r1 + r2)) * Math.min(1, d * 2 / (r1 + r2));
    const h1 = P(p1, a1 - Math.PI / 2, r1 * k), h2 = P(p2, a2 + Math.PI / 2, r1 * k), h3 = P(p3, a3 + Math.PI / 2, r2 * k), h4 = P(p4, a4 - Math.PI / 2, r2 * k);
    const q = p => `${f2(p.x)},${f2(p.y)}`;
    return `M${q(p1)} C${q(h1)} ${q(h3)} ${q(p3)} L${q(p4)} C${q(h4)} ${q(h2)} ${q(p2)} Z`;
  }
  let gooId = 0;

  window.UpPill = function (host, opts = {}) {
    const id = "upgGoo" + (++gooId);
    host.classList.add("upg");
    host.innerHTML = `
      <svg class="upg-defs" width="0" height="0" aria-hidden="true"><filter id="${id}" x="-20%" y="-60%" width="140%" height="220%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b"/>
        <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" result="g"/>
        <feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></svg>
      <svg class="upg-svg" aria-hidden="true"><g class="upg-g-rim"><path/><path/><path/></g><g class="upg-g-fill"><path/><path/><path/></g><g class="upg-g-dash"><path/><path/><path/></g><g class="upg-g-cover"><path/><path/><path/></g><rect class="upg-p-div" rx="2"/></svg>
      <span class="upg-pct" aria-hidden="true">0%</span>
      <div class="upg-goo">
        <div class="upg-shape" style="filter:url(#${id})"><span class="upg-rim"></span><span class="upg-bump upg-bump-rim"></span></div>
        <div class="upg-shape upg-shape-body" style="filter:url(#${id})"><span class="upg-body"><span class="upg-fill"></span></span><span class="upg-bump"></span></div>
      </div>
      <span class="upg-file" aria-hidden="true"></span>
      <button type="button" class="upg-hit" aria-label="${opts.label || "Escolher ficheiro"}">
        <span class="upg-seg">${ICON_CLOUD}</span>
        <span class="upg-txt"><span class="upg-t1">${opts.idle || "Larga o ficheiro aqui"}</span><span class="upg-t2"></span></span>
      </button>`;
    const $ = s => host.querySelector(s);
    const svg = $(".upg-svg"), pDiv = $(".upg-p-div");
    const groups = ["rim", "fill", "dash", "cover"].map(k => [...host.querySelectorAll(`.upg-g-${k} path`)]);
    const INSET = [-5, 0, 3.5, 4.45];   // orla · cor · picotado · tapa o picotado que fica por dentro da forma
    let state = "idle", W = 0;
    // gota que estica para o documento: posição e raio atuais e alvo (mola)
    let bx = R, by = R, br = 0, gx = R, gy = R, gr = 0, vx = 0, vy = 0, vr = 0, raf = 0;
    const measure = () => { W = Math.round(host.getBoundingClientRect().width) || host.clientWidth || 340; };
    const draw = () => {
      measure();
      const M = 80;
      svg.setAttribute("viewBox", `${-M} ${-M} ${W + 2 * M} ${H + 2 * M}`);
      svg.style.width = (W + 2 * M) + "px"; svg.style.height = (H + 2 * M) + "px";
      const S = { x: Math.max(R, Math.min(W - R, bx)), y: R };   // ponto da cápsula mais perto da gota
      const B = { x: bx, y: by };
      groups.forEach((ps, gi) => {
        const i = INSET[gi];
        ps[0].setAttribute("d", pillPath(W, i));
        ps[1].setAttribute("d", circlePath(B, br - i));
        ps[2].setAttribute("d", br - i > .5 ? neckPath(R - i, br - i, S, B) : "");
      });
      pDiv.setAttribute("x", SEG - 2); pDiv.setAttribute("y", 7); pDiv.setAttribute("width", 4); pDiv.setAttribute("height", H - 14);
    };
    const spring = () => {   // segue o documento com uma mola, como uma gota de líquido
      const k = .2, d = .68;
      vx = (vx + (gx - bx) * k) * d; vy = (vy + (gy - by) * k) * d; vr = (vr + (gr - br) * k) * d;
      bx += vx; by += vy; br += vr; if (br < 0) br = 0;
      const still = Math.abs(gx - bx) < .1 && Math.abs(gy - by) < .1 && Math.abs(gr - br) < .1 && Math.abs(vx) + Math.abs(vy) + Math.abs(vr) < .08;
      if (still) { bx = gx; by = gy; br = gr; raf = 0; draw(); return; }
      draw(); raf = requestAnimationFrame(spring);
    };
    const aim = (x, y, r) => { gx = x; gy = y; gr = r; if (!raf) raf = requestAnimationFrame(spring); };
    const retract = () => { const S = { x: Math.max(R, Math.min(W - R, bx)), y: R }; aim(S.x, S.y, 0); };
    const setX = p => {   // posição da bolha com o ficheiro (0 = esquerda, 1 = direita)
      measure();
      const bw = 68, pad = 2, x = pad + p * Math.max(0, W - bw - pad * 2);
      host.style.setProperty("--x", x + "px");
    };
    const setState = s => { state = s; host.dataset.s = s; };
    const idleText = () => opts.idle || "Larga o ficheiro aqui";
    const api = {
      el: host,
      get state() { return state; },
      idle(text) {
        setState("idle"); setX(0); retract();
        if (text) opts.idle = text;
        $(".upg-t1").textContent = idleText();
        $(".upg-pct").textContent = "0%"; host.style.setProperty("--fw", "0%");
        host.classList.remove("upg-warm");
      },
      // ficheiro a ser arrastado: x, y = posição do rato no ecrã (ou null quando sai)
      drag(x, y) {
        if (state !== "idle" && state !== "near") return;
        const leave = () => { if (state === "near") { setState("idle"); $(".upg-t1").textContent = idleText(); } retract(); };
        if (x == null) return leave();
        const r = host.getBoundingClientRect();
        const px = x - r.left, py = y - r.top;
        const S = { x: Math.max(R, Math.min(W - R, px)), y: R };          // ponto mais perto na "espinha" da cápsula
        const vx0 = px - S.x, vy0 = py - S.y, D = Math.hypot(vx0, vy0);
        if (D - R > 160) return leave();                                  // longe: a cápsula volta ao normal
        if (state !== "near") { setState("near"); $(".upg-t1").textContent = opts.over || "Larga para carregar"; }
        const ux = D > 1 ? vx0 / D : 0, uy = D > 1 ? vy0 / D : -1;
        // a gota estica na direção do documento (em qualquer direção) até ~34px fora da cápsula
        const dc = Math.max(R - 6, Math.min(R + 16, D - 44));
        aim(S.x + ux * dc, S.y + uy * dc, RB);
      },
      file(name, type) {   // o ficheiro cai na bolha e o nome aparece
        const startX = Math.max(2, Math.min(W - 70, bx - 34));
        host.style.setProperty("--x", startX + "px");
        $(".upg-file").innerHTML = fileSvg(type || "PDF");
        $(".upg-t2").textContent = name;
        setState("drop"); retract();
        requestAnimationFrame(() => requestAnimationFrame(() => setX(0)));
        clearTimeout(api._t); api._t = setTimeout(() => state === "drop" && setState("file"), 460);
      },
      progress(p) {         // 0..1 — a bolha com o ficheiro anda com o progresso
        if (state !== "prog") setState("prog");
        const q = Math.max(0, Math.min(1, p));
        setX(q);
        const pc = Math.round(q * 100);
        $(".upg-pct").textContent = pc + "%";
        host.classList.toggle("upg-warm", pc >= 65);
        host.style.setProperty("--tfade", q > .8 ? String(1 - (q - .8) / .2 * .75) : "1");
        host.style.setProperty("--segop", String(Math.min(1, q * 9)));
      },
      done(text) {          // a bolha sai pela direita e a cápsula enche-se da direita para a esquerda
        return new Promise(res => {
          setX(1); $(".upg-pct").textContent = "100%";
          setState("exit");
          setTimeout(() => { setState("fill"); host.style.setProperty("--fw", "100%"); }, 260);
          setTimeout(() => { setState("done"); if (text) $(".upg-t2").textContent = text; res(); }, 1050);
        });
      },
      onPick(fn) { $(".upg-hit").onclick = fn; },
      measure, draw,
    };
    addEventListener("resize", () => { draw(); if (state === "idle" || state === "near") setX(0); });
    setState("idle");
    requestAnimationFrame(() => { draw(); if (state === "idle") setX(0); });
    return api;
  };
  window.UpPill.typeOfMime = m => /pdf/i.test(m || "") ? "PDF" : "HTML";
})();

  window.Painel = { open, close: () => leave(), isOpen: () => !!root };
})();
