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
  // «R» do ícone da app a fazer de cadeado: abre como uma dobradiça. O canto de cima (onde o topo encontra a haste)
  // fica sempre colado (é o ponto de rotação); a barriga e a perna (.shk) rodam à volta dela. As barras continuam por dentro
  // da haste (escondidas com o R fechado), por isso, aberto, a barriga continua presa à haste e não fica uma ponta solta.
  // O R é vetor puro (cantos arredondados no próprio desenho: nítido em qualquer tamanho, sem pixéis).
  // O efeito «venom» (desfoque + limiar no alfa, como a cápsula de upload) só entra durante a abertura e depois sai.
  let lockN = 0;
  const LOCK = open => { const id = "rgoo" + (++lockN); return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><defs><filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation=".2"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"/></filter></defs><g class="goo" data-f="url(#${id})"><path d="M6 3h3.4v17a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" fill="currentColor"/><g class="shk"${open ? ' transform="rotate(-18 9.4 3)"' : ""}><path d="M6.2 4.9H13a4.15 4.15 0 0 1 0 8.3H5.1" stroke="currentColor" stroke-width="3.8" stroke-linejoin="round"/><path d="M11.8 14.6h3.7l3.25 6h-3.8z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/></g></g></svg>`; };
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
    up: sv('<path d="M12 19V5M6 11l6-6 6 6"/>', 2.2),
    drafts: sv('<path d="M14 3.5H7A2.5 2.5 0 0 0 4.5 6v12A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5V9L14 3.5z"/><path d="M14 3.5V9h5.5M8.5 13.5h7M8.5 17h4"/>'),
    stats: sv('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    eye: sv('<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    send: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'), down: sv('<path d="M12 5v14M6 13l6 6 6-6"/>', 2.2),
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
        ${nav("home", I.home, "Painel")}${nav("list", I.list, "Resumos")}${nav("drafts", I.drafts, "Rascunhos")}${nav("stats", I.stats, "Estatísticas")}${nav("cal", I.cal, "Calendário")}${nav("set", I.gear, "Definições")}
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
      if (k === "reindex") return reindex(g);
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
  const kindOf = f => isPdfFile(f) ? "pdf" : isOfficeFile(f) ? officeExt(f) : "html";   // pdf · html · docx · pptx · xlsx · doc · ppt · xls
  const typeOf = f => kindOf(f).toUpperCase();
  const kindOfUrl = url => ownPdf(url) ? "pdf" : ownDoc(url) ? ownDoc(url).split(".").pop() : ownPath(url) ? "html" : "";
  const slugOfUrl = url => ownPath(url) || ownPdf(url) || (ownDoc(url) || "").replace(/\.[a-z]+$/, "") || null;
  const relOf = url => { try { const u = new URL(url, location.href); return u.pathname === "/pdf/" || u.pathname === "/doc/" ? u.pathname + u.search : u.pathname; } catch { return ""; } };
  const ACCEPT_ALL = ".html,.htm,text/html,.pdf,application/pdf,.docx,.doc,.pptx,.ppt,.xlsx,.xls";
  let homePill = null;
  const hasFiles = e => [...(e.dataTransfer?.types || [])].includes("Files");
  function leaveFor() {   // fecha o painel para abrir o editor clássico
    if (dirty() && !confirm("Tens alterações por guardar. Continuar sem guardar?")) return false;
    root.remove(); root = null; document.body.classList.remove("pn-on");
    try { if (history.state && history.state.pn) history.replaceState(null, ""); } catch {}
    return true;
  }

  async function doSave(extra, msg, entry) {
    const b = Q("#pnSave", root); if (!extra) b.classList.add("on");
    const snapP = privDraft;
    const files = [...(extra || [])];
    try { const sf = await searchFile(entry || null); if (sf) files.push(sf); } catch {}
    await save(files, msg || "Atualizar resumos");
    if (!draft) {           // guardou
      Q("#editMsg", root).textContent = "Alterações por guardar";
      draft = clone(data); privDraft = privList ? clone(privList) : (snapP ? null : null);
      document.body.classList.add("pn-on");
      render(false); updSave();
      return true;
    }
    return false;           // a mensagem de erro fica na barra
  }

  // ---------- índice de pesquisa (busca.json): o que está escrito dentro de cada resumo ----------
  // Mesmo algoritmo de .claude/tools/busca.py (se mudares um, muda o outro):
  // 1) HTML da página, secções pelos títulos h1–h4; 2) strings do JavaScript (a matéria dos resumos-app vive aí):
  //    as que têm HTML são lidas como HTML, com o título da lição; as outras vão para «Perguntas e exercícios»;
  // 3) secções longas divididas em pedaços de 1500 caracteres, teto de ~80 KB por resumo.
  const IX = { CHUNK: 1500, CAP: 80000, NEAR: 2000, TITLES: new Set(["t", "title", "titulo", "nome", "name"]),
    CODE: /\bfunction\b|=>|document\.|localStorage|querySelector|getElementById|innerHTML|\$\{/, CSS: /[a-z-]+:\s*[^;:]+;|\d+px\b/,
    TAG: /<[a-zA-Z/!][^>]*>/, WORD: /[A-Za-zÀ-ÿ]{3,}/g };
  function htmlSecs(src) {
    const docx = new DOMParser().parseFromString(src, "text/html");
    const jsTxt = [...docx.querySelectorAll("script:not([src])")].map(s => s.textContent).join(" ");
    docx.querySelectorAll("script,style,noscript,svg,template,button,select,option,textarea").forEach(n => n.remove());
    const secs = [["", ""]], BLOCK = /^(P|LI|DIV|TR|TD|TH|SECTION|ARTICLE|UL|OL|TABLE|DD|DT|BLOCKQUOTE|SUMMARY|BR)$/;
    const walk = n => {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) secs[secs.length - 1][1] += c.textContent;
        else if (c.nodeType === 1) {
          if (/^H[1-4]$/.test(c.tagName)) { const h = c.textContent.replace(/\s+/g, " ").trim(); if (h) secs.push([h, ""]); continue; }
          if (BLOCK.test(c.tagName)) secs[secs.length - 1][1] += " ";
          walk(c);
          if (BLOCK.test(c.tagName)) secs[secs.length - 1][1] += " ";
        }
      }
    };
    if (docx.body) walk(docx.body);
    return [secs.map(([h, t]) => [h.replace(/\s+/g, " ").trim(), t.replace(/\s+/g, " ").trim()]), jsTxt];
  }
  // strings literais do JavaScript: [posição, chave antes da string, valor, template com etiqueta]; nos templates, ${...} é saltado
  function jsStrings(js) {
    const out = [], n = js.length;
    const keyAt = i => { const m = /([A-Za-z_$][\w$]*)\s*:\s*$/.exec(js.slice(Math.max(0, i - 40), i)); return m ? m[1] : ""; };
    const readQuoted = (i, q) => {
      let j = i + 1, buf = "";
      while (j < n) {
        const c = js[j];
        if (c === "\\" && j + 1 < n) { buf += js.slice(j, j + 2); j += 2; continue; }
        if (c === "\n") return [null, i + 1];
        if (c === q) return [buf, j + 1];
        buf += c; j++;
      }
      return [null, i + 1];
    };
    const readTemplate = i => {
      let j = i + 1, buf = "";
      while (j < n) {
        const c = js[j];
        if (c === "\\" && j + 1 < n) { buf += js.slice(j, j + 2); j += 2; continue; }
        if (c === "`") return [buf, j + 1];
        if (c === "$" && j + 1 < n && js[j + 1] === "{") { j = scan(j + 2, true); buf += " "; continue; }
        buf += c; j++;
      }
      return [buf, n];
    };
    const scan = (i, inexpr) => {
      let depth = 0;
      while (i < n) {
        const c = js[i];
        if (c === "/" && js[i + 1] === "/") { const k = js.indexOf("\n", i); i = k < 0 ? n : k; continue; }
        if (c === "/" && js[i + 1] === "*") { const k = js.indexOf("*/", i + 2); i = k < 0 ? n : k + 2; continue; }
        if (c === "'" || c === '"') { const [v, e] = readQuoted(i, c); if (v !== null) out.push([i, keyAt(i), v, false]); i = e; continue; }
        if (c === "`") { const tagged = i > 0 && /[\w$]/.test(js[i - 1]), k = keyAt(i), [v, e] = readTemplate(i); out.push([i, k, v, tagged]); i = e; continue; }
        if (inexpr) { if (c === "{") depth++; else if (c === "}") { if (depth === 0) return i + 1; depth--; } }
        i++;
      }
      return i;
    };
    scan(0, false);
    return out;
  }
  const unesc = v => v.replace(/\\(.)/g, (m, c) => "ntr".includes(c) ? " " : c);
  function chunks(t, n = IX.CHUNK) {
    const out = [];
    while (t.length > n) { let k = t.lastIndexOf(" ", n - 1); if (k < Math.floor(n / 2)) k = n; out.push(t.slice(0, k)); t = t.slice(k).trimStart(); }
    out.push(t); return out;
  }
  const nWords = t => (t.match(IX.WORD) || []).length;
  function sectionsHTML(src) {
    const [base, js] = htmlSecs(src), secs = [];
    let parent = "";
    for (let [h, t] of base) {
      if (h.length >= 4) parent = h; else if (h && parent) h = parent + " · " + h;
      if (t.length < 3 && !h) continue;
      secs.push([h, t]);
    }
    let title = "", tpos = -1; const inner = [], qs = [];
    for (let [pos, k, v, tagged] of jsStrings(js)) {
      if (!tagged) v = unesc(v);
      v = v.trim();
      if (IX.TAG.test(v)) {
        const ttl = pos - tpos <= IX.NEAR ? title : "";   // o título só vale para a matéria logo a seguir
        for (let [h, t] of htmlSecs(v)[0]) {
          if (nWords(t) < 6 || IX.CODE.test(t) || IX.CSS.test(t)) continue;
          h = ttl && h && h !== ttl ? ttl + " · " + h : h || ttl;
          inner.push([h, t]);
        }
      } else {
        v = v.replace(/\s+/g, " ");
        if (IX.TITLES.has(k) && v.length >= 3 && v.length <= 120) { title = v; tpos = pos; }
        if (v.length >= 25 && nWords(v) >= 4 && !IX.CODE.test(v) && !IX.CSS.test(v)) qs.push(v);
      }
    }
    const uq = [...new Set(qs)];
    if (uq.length) inner.push(["Perguntas e exercícios", uq.join(" · ")]);
    const out = [], seen = new Set(); let size = 0;
    for (let [h, t] of [...secs, ...inner]) {
      h = h.slice(0, 120);
      for (const c of chunks(t)) {
        if (!c && !h) continue;
        if (c && seen.has(c)) continue;
        seen.add(c);
        if (size + h.length + c.length > IX.CAP) return out;
        size += h.length + c.length; out.push([h, c]);
      }
    }
    return out;
  }
  async function sectionsPDF(bytes) {
    const pdfjs = await import("/pdf/lib/pdf.min.js");
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf/lib/pdf.worker.min.js";
    const doc = await pdfjs.getDocument({ data: bytes.slice(), isEvalSupported: false }).promise, out = [];
    for (let i = 1; i <= Math.min(doc.numPages, 60); i++) {
      const tc = await (await doc.getPage(i)).getTextContent();
      const t = tc.items.map(x => x.str).join(" ").replace(/\s+/g, " ").trim();
      if (t) out.push([`Página ${i}`, t.slice(0, 1500)]);
    }
    return out;
  }
  // lê um .docx/.pptx/.xlsx (são ficheiros zip) sem bibliotecas: diretório central + DecompressionStream
  async function unzip(bytes, want) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), files = {};
    let e = bytes.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) return files;
    let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true);
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = dec.decode(bytes.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + xl + cl;
      if (!want(name)) continue;
      const lnl = dv.getUint16(off + 26, true), lxl = dv.getUint16(off + 28, true), start = off + 30 + lnl + lxl, raw = bytes.subarray(start, start + csize);
      if (method === 0) files[name] = dec.decode(raw);
      else if (method === 8 && window.DecompressionStream) files[name] = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    }
    return files;
  }
  async function sectionsOffice(bytes, kind) {
    if (!/x$/.test(kind)) return [];
    const xmlText = (x, tag) => [...x.matchAll(new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`, "g"))].map(m => m[1]).join(" ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/\s+/g, " ").trim();
    if (kind === "docx") {
      const f = await unzip(bytes, n => n === "word/document.xml"); const x = f["word/document.xml"] || "";
      const paras = x.split(/<\/w:p>/).map(p => xmlText(p, "w:t")).filter(Boolean), out = [];
      let cur = ["", ""];
      for (const t of paras) { if (t.length < 80 && !/[.:;]$/.test(t) && (cur[1].length > 200 || (!cur[0] && !cur[1].trim()))) { out.push(cur); cur = [t, ""]; } else cur[1] += " " + t; }
      out.push(cur);
      return out.map(([h, t]) => [h.slice(0, 120), t.trim().slice(0, 1500)]).filter(s => s[0] || s[1]).slice(0, 70);
    }
    if (kind === "pptx") {
      const f = await unzip(bytes, n => /^ppt\/slides\/slide\d+\.xml$/.test(n));
      return Object.keys(f).sort((a, b) => +a.match(/\d+/)[0] - +b.match(/\d+/)[0]).map(k => {
        const parts = f[k].split(/<\/a:p>/).map(p => xmlText(p, "a:t")).filter(Boolean);
        return [`Diapositivo ${k.match(/\d+/)[0]}${parts[0] ? " · " + parts[0].slice(0, 80) : ""}`, parts.slice(1).join(" · ").slice(0, 1500)];
      }).slice(0, 70);
    }
    const f = await unzip(bytes, n => n === "xl/sharedStrings.xml");
    const t = xmlText(f["xl/sharedStrings.xml"] || "", "t");
    return t ? [["Folha de cálculo", t.slice(0, 3000)]] : [];
  }
  async function indexEntry(kind, src, url, nome, cat) {
    const s = kind === "html" ? sectionsHTML(src) : kind === "pdf" ? await sectionsPDF(src) : await sectionsOffice(src, kind);
    return { u: relOf(url), n: nome, c: cat, t: kind, s };
  }
  // busca.json atualizado: tira o que já não existe, acerta nomes/disciplinas e junta o resumo novo
  async function searchFile(entry) {
    let idx = null;
    try { const txt = await ghRead("busca.json"); idx = txt ? JSON.parse(txt) : { v: 1, r: [] }; } catch { return null; }
    if (!idx || !Array.isArray(idx.r)) idx = { v: 1, r: [] };
    const live = new Map(); draft.categorias.forEach(c => c.links.forEach(l => { const r = relOf(l.url); if (r && slugOfUrl(l.url)) live.set(r, { n: l.nome, c: c.nome }); }));
    let r = idx.r.filter(e => live.has(e.u)).map(e => ({ ...e, n: live.get(e.u).n, c: live.get(e.u).c }));
    if (entry) { r = r.filter(e => e.u !== entry.u); r.push(entry); }
    const out = JSON.stringify({ v: 1, r }) + "\n";
    return { path: "busca.json", content: out };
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
    else if (sec === "drafts") main.innerHTML = head() + `<section class="pn-card" style="--i:0" id="pnDrafts"></section>`;
    else if (sec === "stats") main.innerHTML = head() + `<div id="pnStatsTab"></div>`;
    else main.innerHTML = head() + setCard();
    QA("[data-roll]", main).forEach(roll);
    if (Q("#pnCal", main)) drawCal();
    if (Q("#pnList", main)) drawList();
    if (sec === "home") { wireUp(); requestAnimationFrame(() => growBars()); loadViews(); }
    if (sec === "list") loadViews();
    if (sec === "set") wireSet();
    if (sec === "drafts") drawDrafts();
    if (sec === "stats") drawStatsTab();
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
    const T2 = { home: "Painel", list: "Resumos", drafts: "Rascunhos", stats: "Estatísticas", cal: "Testes", set: "Definições" }[sec];
    const sub = { home: day.charAt(0).toUpperCase() + day.slice(1), list: "As alterações só vão para o site quando carregas em Guardar",
      drafts: "Guardados cifrados e invisíveis no site até os publicares", stats: "Visitas dos últimos 30 dias, por dia, disciplina e dia da semana",
      cal: "Guardados cifrados, só tu os vês", set: "Título, contador de visitas e sessão" }[sec];
    return `<header class="pn-head"><div class="tl"><div class="pn-logoM" id="pnLogoM">${LOCK(true)}</div><div><h1>${T2}</h1><p>${esc(sub)}</p></div></div>
      <div class="r"><button class="pn-btn" data-go="site">${I.site}<span>Ver site</span></button>${sec !== "set" ? `<button class="pn-btn pri" data-go="upload">${I.plus}<span>Carregar resumo</span></button>` : ""}</div></header>`;
  }

  // ---------- cartão carregar ----------
  const upCard = () => `<div class="pn-ct"><h3>Carregar resumo</h3><span class="pn-sub">HTML, PDF, Word, PowerPoint, Excel</span></div>
    <div class="up-zone"><div id="upHome"></div></div>
    <div class="up-hint">${matchMedia("(hover:none)").matches ? "HTML, PDF ou Office, até " + MAX_MB + " MB" : "Ou larga em qualquer sítio do painel"}</div>`;
  function wireUp() {
    const h = Q("#upHome", main); homePill = null; if (!h) return;
    homePill = UpPill(h, { idle: matchMedia("(hover:none)").matches ? "Toca para escolher" : "Larga o ficheiro aqui" });
    homePill.onPick(() => openUpload(null, null, true));
  }

  // ---------- visitas ----------
  // O GoatCounter serve os contadores através de uma cache que guarda cada endereço durante horas (até ao dia seguinte)
  // e ignora parâmetros inventados: só "start" e "end" mudam a resposta. Sem isto, o painel mostrava números congelados
  // (ex.: 54 visitas no total quando já eram 77) e um resumo sem visitas ficava a 0 o dia inteiro.
  // Um "end" no futuro, diferente a cada 10 minutos, devolve o mesmo número mas sempre acabado de contar.
  // (Só leitura: a recolha de visitas, no contador.js/gc.js, não muda.)
  const gcEnd = () => new Date(Date.UTC(2040, 0, 1) + (Math.floor(Date.now() / 6e5) % 20000) * 864e5).toISOString().slice(0, 10);
  const gcUrl = (code, path, start) => `https://${code}.goatcounter.com/counter/${path === "TOTAL" ? "TOTAL" : encodeURIComponent(path)}.json?start=${start || "2020-01-01"}&end=${gcEnd()}`;
  async function gcCount(code, path, start) {
    let r; const ac = new AbortController(), to = setTimeout(() => ac.abort(), 10000);   // nunca fica «A contar» para sempre
    try { r = await fetch(gcUrl(code, path, start), { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: ac.signal }); }
    catch { const e = new Error("blocked"); e.kind = ac.signal.aborted ? "timeout" : "blocked"; throw e; }   // travado (sem internet, bloqueador) ou lento
    finally { clearTimeout(to); }
    if (r.status === 404) return 0;                                        // página ainda sem visitas
    if (!r.ok) { const e = new Error(r.status); e.kind = r.status === 403 ? "off" : "http"; e.status = r.status; throw e; }
    const j = await r.json(); return +String(j.count ?? 0).replace(/\D/g, "") || 0;
  }
  const vErrText = e => e === "blocked" ? "O browser não deixou o painel falar com o GoatCounter. Costuma ser um bloqueador de anúncios ou a proteção contra rastreio: abre uma exceção para resumos.eu ou usa outro browser. As visitas continuam a ser contadas."
    : e === "off" ? "O GoatCounter recusou o pedido. Em Settings, liga «Allow adding visitor counts on your website»."
    : e === "timeout" ? "O GoatCounter está a demorar demasiado a responder. Tenta outra vez daqui a pouco."
    : "O GoatCounter não respondeu. Tenta outra vez daqui a pouco.";
  // aviso pequeno quando só alguns números falharam (os outros continuam a aparecer)
  const missNote = () => `<p class="st-miss">Alguns números não chegaram. <button type="button" data-vretry>Tentar outra vez</button></p>`;
  function statsCard() {
    if (!data.contador) return `<div class="pn-ct"><h3>Visitas</h3></div><p class="st-off">O contador de visitas não está ligado. Põe o código do GoatCounter em Definições.</p>`;
    if (V && V.err) return `<div class="pn-ct"><h3>Visitas</h3><button class="pn-btn" data-vretry>Tentar outra vez</button></div><p class="st-off">${vErrText(V.err)}
      <a href="https://${esc(data.contador)}.goatcounter.com" target="_blank" rel="noopener">Abrir o GoatCounter</a></p>`;
    const best = V && Object.values(V.per).sort((a, b) => (b.all || 0) - (a.all || 0))[0];
    return `<div class="st">
      <div class="st-box"><span class="l">Visitas</span><b ${V && V.total != null ? `data-roll="${fmtN(V.total)}"` : ""}>${V ? fmtN(V.total) : "—"}</b><span class="s">${V ? (V.total30 != null ? "+" + fmtN(V.total30) + " nos últimos 30 dias" : "") : "A contar"}</span></div>
      <div class="st-box"><span class="l">Mais visto de sempre</span>
        <div class="nm">${best && best.all ? `<span class="dot" style="background:${colorOf(best.cat)}"></span><span class="t">${esc(best.nome)}</span>` : (V ? "Ainda sem visitas" : "—")}</div>
        <span class="s">${best && best.all ? fmtN(best.all) + " visitas" : ""}</span></div></div>${V && V.miss ? missNote() : ""}`;
  }
  function chartCard() {
    const head = `<div class="pn-ct"><h3>Mais vistos</h3>
      <div class="seg2"><button data-cm="30" class="${chartMode === "30" ? "on" : ""}">30 dias</button><button data-cm="all" class="${chartMode === "all" ? "on" : ""}">Sempre</button></div></div>`;
    if (!data.contador) return head + `<div class="chart-msg">O gráfico aparece quando o contador de visitas estiver ligado.</div>`;
    if (V && V.err) return head + `<div class="chart-msg">Sem números do contador neste momento.</div>`;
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
      const s = ownPath(l.url), p = ownPdf(l.url), d = ownDoc(l.url);
      if (s) out.push({ nome: l.nome, cat: c.nome, path: "/" + s + "/", url: l.url });
      else if (p) out.push({ nome: l.nome, cat: c.nome, path: "/pdf/" + p, url: l.url });
      else if (d) out.push({ nome: l.nome, cat: c.nome, path: "/doc/" + d, url: l.url });
    }));
    return out;
  }
  async function loadViews(force) {
    const code = data.contador; if (!code) return;
    const key = "pn-views2-" + code;
    if (!V && !force) { try { const c = JSON.parse(sessionStorage.getItem(key) || "null"); if (c && Date.now() - c.t < 30 * 60e3) { V = c.v; paintViews(); } } catch {} }
    if (V && !force) return;
    if (vLoading) return vLoading;
    vLoading = (async () => {
      const start = isoOf(new Date(Date.now() - 30 * 864e5));
      // cada número é pedido à parte: se um falhar fica «—» e os outros aparecem na mesma
      // (antes, uma falha no total escondia tudo, incluindo o separador Estatísticas)
      const errs = [], get = (p, s) => gcCount(code, p, s).catch(e => { errs.push(e.kind || "http"); return null; });
      const [total, total30] = await Promise.all([get("TOTAL"), get("TOTAL", start)]);
      const items = ownItems(), per = {};
      let i = 0;
      const worker = async () => { while (i < items.length) { const it = items[i++]; const [all, d30] = await Promise.all([get(it.path), get(it.path, start)]); per[it.path] = { ...it, all, d30 }; } };
      await Promise.all(Array.from({ length: 5 }, worker));
      const got = total != null || total30 != null || Object.values(per).some(r => r.all != null || r.d30 != null);
      V = got ? { total, total30, per, miss: errs[0] || null } : { err: errs[0] || "http", per: {} };
      if (!errs.length) try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v: V })); } catch {}
      vLoading = null; paintViews();
    })();
    return vLoading;
  }
  function paintViews() {
    if (!root) return;
    const s = Q("#pnStats", main), c = Q("#pnChart", main);
    if (s) { s.innerHTML = statsCard(); QA("[data-roll]", s).forEach(roll); }
    QA("[data-vretry]", main).forEach(b => b.onclick = () => { b.disabled = true; V = null; DAILY = null; try { sessionStorage.removeItem("pn-views2-" + data.contador); sessionStorage.removeItem("pn-daily2-" + data.contador); } catch {} if (Q("#pnStatsTab", main)) drawStatsTab(); else loadViews(true); });
    if (c) { c.innerHTML = chartCard(); growBars(); }
    QA(".ls-row[data-path]", main).forEach(r => { const v = V && V.per[r.dataset.path]; const el = Q(".vw", r); if (el) el.textContent = v && v.d30 != null ? fmtN(v.d30) + " visitas" : ""; });
  }

  // ---------- estatísticas ----------
  let DAILY = null, dLoading = null, discMode = "30";
  async function loadDaily() {
    const code = data.contador; if (!code) return null;
    const key = "pn-daily2-" + code;
    if (!DAILY) { try { const c = JSON.parse(sessionStorage.getItem(key) || "null"); if (c && Date.now() - c.t < 30 * 60e3) DAILY = c.d; } catch {} }
    if (DAILY) return DAILY;
    if (dLoading) return dLoading;
    dLoading = (async () => {
      // o contador só sabe "visitas desde o dia X": as visitas de cada dia são a diferença entre dois dias seguidos
      const days = [], now = new Date();
      for (let k = 30; k >= 0; k--) days.push(isoOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - k)));
      const cum = {};
      let i = 0;
      const worker = async () => { while (i < days.length) { const d = days[i++];
        try { cum[d] = await gcCount(code, "TOTAL", d); } catch { cum[d] = null; } } };
      await Promise.all(Array.from({ length: 5 }, worker));
      if (days.every(d => cum[d] == null)) { dLoading = null; return null; }
      const next = k => k + 1 < days.length ? cum[days[k + 1]] : 0;
      const out = days.map((d, k) => ({ d, n: cum[d] == null || next(k) == null ? null : Math.max(0, cum[d] - next(k)) }));
      dLoading = null;
      if (out.every(x => x.n != null)) { DAILY = out; try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: out })); } catch {} }
      return out;
    })();
    return dLoading;
  }
  async function drawStatsTab() {
    const box = Q("#pnStatsTab", main); if (!box) return;
    if (!data.contador) { box.innerHTML = `<section class="pn-card">${statsCard()}</section>`; return; }
    box.innerHTML = `<div class="sx-grid">
      <section class="pn-card sx-nums" style="--i:0" id="sxNums"><div class="cal-empty">A contar as visitas</div></section>
      <section class="pn-card sx-daily" style="--i:1" id="sxDaily"><div class="pn-ct"><h3>Visitas por dia</h3><span class="pn-sub">Últimos 30 dias · os pontos são os teus testes</span></div><div class="chart-msg">A contar</div></section>
      <section class="pn-card sx-disc" style="--i:2" id="sxDisc"></section>
      <section class="pn-card sx-week" style="--i:3" id="sxWeek"><div class="pn-ct"><h3>Por dia da semana</h3><span class="pn-sub">Últimas 4 semanas</span></div><div class="chart-msg">A contar</div></section></div>`;
    await loadViews();
    const [daily] = await Promise.all([loadDaily(), loadTests().catch(() => null)]);
    if (!Q("#pnStatsTab", main)) return;
    const vOk = V && !V.err;
    // só quando nada chegou é que aparece o cartão de erro sozinho
    if (!vOk && !daily) { box.innerHTML = `<section class="pn-card">${statsCard()}</section>`; paintViews(); return; }
    const partial = !vOk || !daily || V.miss || daily.some(x => x.n == null);
    // números do topo
    const known = daily ? daily.slice(1).filter(x => x.n != null) : [];
    const sum30 = known.length ? known.reduce((a, x) => a + x.n, 0) : vOk ? V.total30 : null;
    const best = known.length ? known.reduce((a, x) => x.n > a.n ? x : a, known[0]) : null, today = daily ? daily[daily.length - 1].n : null;
    const fmtD = iso => parseIso(iso).toLocaleDateString("pt-PT", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
    Q("#sxNums", box).innerHTML = `<div class="sx-row">
      <div class="st-box"><span class="l">Visitas no total</span><b>${fmtN(vOk ? V.total : null)}</b><span class="s">Desde que o contador existe</span></div>
      <div class="st-box"><span class="l">Últimos 30 dias</span><b>${fmtN(sum30)}</b><span class="s">${sum30 != null ? fmtN(Math.round(sum30 / 30)) + " por dia, em média" : ""}</span></div>
      <div class="st-box"><span class="l">Melhor dia</span><b>${fmtN(best ? best.n : null)}</b><span class="s">${best ? esc(fmtD(best.d)) : ""}</span></div>
      <div class="st-box"><span class="l">Hoje</span><b>${fmtN(today)}</b><span class="s">Atualiza a cada 10 minutos</span></div></div>${partial ? missNote() : ""}`;
    QA("[data-vretry]", box).forEach(b => b.onclick = () => { b.disabled = true; V = null; DAILY = null; try { sessionStorage.removeItem("pn-views2-" + data.contador); sessionStorage.removeItem("pn-daily2-" + data.contador); } catch {} drawStatsTab(); });
    const noDaily = h => `<div class="pn-ct"><h3>${h}</h3></div><div class="chart-msg">Não foi possível ler as visitas por dia.</div>`;
    if (!daily) { Q("#sxDaily", box).innerHTML = noDaily("Visitas por dia"); Q("#sxWeek", box).innerHTML = noDaily("Por dia da semana"); drawDisc(); return; }
    // visitas por dia, com os testes marcados
    const tests = {}; (T || []).forEach(t => (tests[t.data] ||= []).push(t));
    const max = Math.max(1, ...daily.map(x => x.n || 0));
    Q("#sxDaily", box).innerHTML = `<div class="pn-ct"><h3>Visitas por dia</h3><span class="pn-sub">Últimos 30 dias${T && T.length ? " · os pontos são os teus testes" : ""}</span></div>
      <div class="sx-days">${daily.slice(1).map(x => { const ts = tests[x.d] || [], dt = parseIso(x.d), wk = dt.getDay();
        return `<button class="sx-d${ts.length ? " test" : ""}${x.d === todayIso() ? " today" : ""}" title="${esc(fmtD(x.d))} · ${x.n == null ? "sem dados" : fmtN(x.n) + " visitas"}${ts.map(t => " · teste de " + t.disc).join("")}">
          <span class="sx-t">${ts.map(t => `<i style="background:${colorOf(t.disc)}"></i>`).join("")}</span>
          <span class="sx-b"><span class="sx-f" data-h="${Math.round((x.n || 0) / max * 100)}"></span></span>
          <span class="sx-l">${wk === 1 || x.d === todayIso() ? dt.getDate() : ""}</span></button>`; }).join("")}</div>
      <div class="ch-cap" id="sxCap"><span>Passa o rato ou toca num dia para ver as visitas</span></div>`;
    QA(".sx-d", box).forEach(b => { const show = () => { QA(".sx-d.sel", box).forEach(x => x.classList.remove("sel")); b.classList.add("sel"); Q("#sxCap", box).innerHTML = `<b>${esc(b.title.split(" · ")[0])}</b><span>${esc(b.title.split(" · ").slice(1).join(" · "))}</span>`; }; b.onmouseenter = show; b.onclick = show; b.onfocus = show; });
    // por dia da semana (últimas 4 semanas)
    const wd = [0, 0, 0, 0, 0, 0, 0], names = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
    daily.slice(-28).forEach(x => { wd[(parseIso(x.d).getDay() + 6) % 7] += x.n || 0; });
    const wmax = Math.max(1, ...wd), wtop = wd.indexOf(Math.max(...wd));
    Q("#sxWeek", box).innerHTML = `<div class="pn-ct"><h3>Por dia da semana</h3><span class="pn-sub">Últimas 4 semanas</span></div>
      <div class="sx-week-bars">${wd.map((n, k) => `<div class="cbar${k === wtop && n ? " top sel" : ""}"><span class="trk"><span class="f" data-h="${Math.max(3, Math.round(n / wmax * 100))}"><span class="v">${fmtN(n)}</span></span></span><span class="lb">${names[k]}</span></div>`).join("")}</div>`;
    drawDisc();
    requestAnimationFrame(() => setTimeout(() => QA("#pnStatsTab [data-h]", main).forEach((f, k) => setTimeout(() => f.style.height = f.dataset.h + "%", RM() ? 0 : k * 18)), 60));
  }
  function drawDisc() {
    const box = Q("#sxDisc", main); if (!box) return;
    if (!V || V.err) { box.innerHTML = `<div class="pn-ct"><h3>Por disciplina</h3></div><div class="chart-msg">Não foi possível ler as visitas por resumo.</div>`; return; }
    const k = discMode === "30" ? "d30" : "all", by = {};
    Object.values(V.per).forEach(r => { by[r.cat] = (by[r.cat] || 0) + (r[k] || 0); });
    const rows = Object.entries(by).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...rows.map(r => r[1])), tot = rows.reduce((a, r) => a + r[1], 0) || 1;
    box.innerHTML = `<div class="pn-ct"><h3>Por disciplina</h3><div class="seg2"><button data-dm="30" class="${discMode === "30" ? "on" : ""}">30 dias</button><button data-dm="all" class="${discMode === "all" ? "on" : ""}">Sempre</button></div></div>
      <div class="sx-disc-list">${rows.map(([c, n]) => `<div class="sx-dr"><span class="dot" style="background:${colorOf(c)}"></span><span class="nm">${esc(nice(c))}</span>
        <span class="bar"><span style="width:${Math.round(n / max * 100)}%;background:${colorOf(c)}"></span></span><span class="n">${fmtN(n)}</span><span class="p">${Math.round(n / tot * 100)}%</span></div>`).join("") || `<div class="cal-empty">Ainda sem visitas</div>`}</div>`;
    QA("[data-dm]", box).forEach(b => b.onclick = () => { discMode = b.dataset.dm; drawDisc(); });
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

  // ---------- percurso de estudo (Aprender / Praticar / Simular) ----------
  // botões pequenos só com o ícone; ligados ficam claros, desligados quase apagados
  function etapaBtns(sel, attr) {
    sel = Array.isArray(sel) ? sel : [];
    return `<span class="etg" role="group" aria-label="Para que serve">${ETAPAS.map(([k, n, d]) =>
      `<button type="button" class="etb${sel.includes(k) ? " on" : ""}" ${attr} data-e="${k}" title="${n}" aria-label="${n}" aria-pressed="${sel.includes(k)}">${etapaSvg(d, 15)}</button>`).join("")}</span>`;
  }
  const etapaToggle = (sel, k) => { const s = new Set(Array.isArray(sel) ? sel : []); s.has(k) ? s.delete(k) : s.add(k); return ETAPAS.map(e => e[0]).filter(x => s.has(x)); };
  function toggleEtapa(l, k) { const a = etapaToggle(l.estudo, k); if (a.length) l.estudo = a; else delete l.estudo; }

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
          const own = ownPath(l.url), pdf = ownPdf(l.url), doc = ownDoc(l.url), path = own ? "/" + own + "/" : pdf ? "/pdf/" + pdf : doc ? "/doc/" + doc : "";
          const v = V && V.per && V.per[path];
          return `<div class="ls-row" data-c="${ci}" data-l="${li}" ${path ? `data-path="${esc(path)}"` : ""}>
            <input class="nm" data-k="nome" value="${esc(l.nome)}" placeholder="Nome" aria-label="Nome">
            ${!own && !pdf && !doc ? `<input class="pn-in url" data-k="url" value="${esc(l.url)}" placeholder="https://…" aria-label="Link">` : ""}
            ${typeTag(l.url) ? `<span class="tag">${typeTag(l.url)}</span>` : ""}
            ${etapaBtns(l.estudo, `data-a="et"`)}
            <span class="vw" title="Visitas nos últimos 30 dias">${v ? fmtN(v.d30) + " visitas" : ""}</span>
            <select class="pn-in mv" data-k="cat" aria-label="Disciplina">${opts(ci)}</select>
            ${l.url ? `<button class="nv${novoOn(l, !savedKeys().has(linkKey(l.url))) ? " on" : ""}" data-a="novo" title="Etiqueta «Novo» para quem ainda não abriu">Novo</button>` : ""}
            <button class="ib" data-a="up" title="Subir">${I.up}</button><button class="ib" data-a="down" title="Descer">${I.down}</button>
            ${own || pdf || doc ? `<button class="ib" data-a="rep" title="Substituir o ficheiro">${I.swap}</button>` : ""}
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
        body = privDraft.map((p, i) => !p.rascunho && hit(p.nome) ? `<div class="ls-row" data-p="${i}"><span class="sw" style="width:8px;height:8px;border-radius:50%;flex:none;background:${colorOf(p.cat)}"></span>
          <input class="nm" data-k="p-nome" value="${esc(p.nome)}" aria-label="Nome">${p.tipo ? `<span class="tag">${esc(String(p.tipo).toUpperCase())}</span>` : ""}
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
        case "et": toggleEtapa(cats[ci].links[li], b.dataset.e); break;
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

  async function reindex(btn) {
    const msg = t => { const m = Q("#rxMsg", main); if (m) m.textContent = t; };
    const items = []; data.categorias.forEach(c => c.links.forEach(l => { if (slugOfUrl(l.url)) items.push({ l, cat: c.nome }); }));
    btn.disabled = true; const r = [], fail = [];
    for (let i = 0; i < items.length; i++) {
      const { l, cat } = items[i], kind = kindOfUrl(l.url), u = new URL(l.url, location.href);
      msg(`A ler ${i + 1} de ${items.length}: ${l.nome}`);
      try {
        const src = kind === "html" ? u.pathname : kind === "pdf" ? `/pdfs/${ownPdf(l.url)}.pdf` : `/docs/${ownDoc(l.url)}`;
        const res = await fetch(src, { cache: "no-store" }); if (!res.ok) throw 0;
        const body = kind === "html" ? await res.text() : new Uint8Array(await res.arrayBuffer());
        r.push(await indexEntry(kind, body, l.url, l.nome, cat));
      } catch { fail.push(l.nome); }
    }
    msg("A guardar");
    try {
      await commitFiles([{ path: "busca.json", content: JSON.stringify({ v: 1, r }) + "\n" }], "Atualizar pesquisa");
      msg(`${r.length} resumos na pesquisa.${fail.length ? ` Não consegui ler: ${fail.join(", ")}.` : ""} Fica ativo daqui a 1 minuto.`);
    } catch (e) { msg(e.message); }
    btn.disabled = false;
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
        <button class="pn-btn" data-go="classic">Abrir editor clássico</button></section>
      <section class="pn-card" style="--i:3"><div class="pn-ct"><h3>Pesquisa dentro dos resumos</h3></div>
        <p>A barra de pesquisa da página inicial também procura no texto de cada resumo público. Atualiza sozinha quando publicas pelo painel. Se carregaste resumos por outro lado, reconstrói o índice.</p>
        <button class="pn-btn" data-go="reindex">Reconstruir índice</button><p class="cal-msg" id="rxMsg" style="margin-top:10px"></p></section></div>`;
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
    U = { target, rep, repKind: rep ? kindOfUrl(rep.url) : "", mode: "pub", html: "", bytes: null, kind: "", risky: [], keyFix: null, files: [], slugTouched: false };
    const sh = document.createElement("div"); sh.className = "pn-sheet"; sh.dataset.up = "1";
    const cats = draft.categorias.map((c, i) => `<option value="${i}">${esc(nice(c.nome))}</option>`).join("");
    sh.innerHTML = `<div class="shbox" role="dialog" aria-modal="true">
      <div class="hd"><h3>${rep ? "Substituir resumo" : "Carregar resumo"}</h3><button class="x" id="uX" aria-label="Fechar">${I.x}</button></div>
      <div class="up-zone"><div id="uPillHost"></div></div>
      <div class="fields">
        ${rep ? `<p class="pn-sub" style="text-align:center;margin:0">Nova versão de <b>${esc(rep.nome)}</b>. O endereço e o progresso ficam iguais.</p>` :
          `<div class="seg3"><button class="on" data-m="pub">Público</button><button data-m="draft">Rascunho</button><button data-m="priv">Só para mim</button></div>
          <div id="uPubF"><label class="f">Título</label><input class="pn-in" id="uTitle" placeholder="Ex.: Inflação e taxas de juro">
          <label class="f">Disciplina</label><select class="pn-in" id="uCat">${cats}<option value="new">+ Nova disciplina…</option></select>
          <input class="pn-in hidden" id="uNewCat" placeholder="Nome da nova disciplina" style="margin-top:6px">
          <label class="f">Endereço</label><div class="slug"><span>${esc(location.host)}/</span><input id="uSlug" placeholder="economia-inflacao" autocapitalize="off" spellcheck="false"></div></div>
          <label class="chk"><input type="checkbox" id="uNovo" checked> Mostrar «Novo» a quem ainda não abriu</label>
          <div class="etrow" id="uEt"><span>Para que serve</span>${etapaBtns([], `data-ue="1"`)}</div>`}
        <div class="note" id="uNote"></div></div>
      <div class="msg" id="uMsg"></div>
      <div class="act"><button class="pn-btn ghost" id="uPrev" disabled style="margin-right:auto">${I.eye} Pré-visualizar</button><button class="pn-btn ghost" id="uC">Cancelar</button><button class="pn-btn pri" id="uGo">${rep ? "Substituir" : "Publicar"}</button></div></div>`;
    root.appendChild(sh);
    const fi = Q("#pnFile", root);
    const closeSh = () => { if (U && U.busy) return; sh.remove(); U = null; };
    Q("#uX", sh).onclick = closeSh; Q("#uC", sh).onclick = closeSh;
    sh.addEventListener("click", e => { if (e.target === sh) closeSh(); });
    sh.addEventListener("keydown", e => { if (e.key === "Escape" && !Q(".pn-prev")) closeSh(); });
    U.pill = UpPill(Q("#uPillHost", sh), { idle: matchMedia("(hover:none)").matches ? "Toca para escolher" : "Larga o ficheiro aqui" });
    U.pill.onPick(() => {
      if (U.busy || U.done) return;
      fi.multiple = U.mode === "priv";
      fi.accept = rep ? ({ html: ".html,.htm,text/html", pdf: ".pdf,application/pdf" }[U.repKind] || "." + U.repKind) : ACCEPT_ALL;
      fi.value = ""; fi.click();
    });
    fi.onchange = () => { if (fi.files.length) upFiles([...fi.files]); };
    if (!rep) {
      const setMode = m => {
        U.mode = m;
        QA(".seg3 [data-m]", sh).forEach(b => b.classList.toggle("on", b.dataset.m === m));
        Q("#uPubF", sh).classList.toggle("hidden", m === "priv");
        Q("#uNovo", sh).closest(".chk").classList.toggle("hidden", m === "priv");
        Q("#uEt", sh).classList.toggle("hidden", m === "priv");
        Q("#uGo", sh).textContent = { pub: "Publicar", draft: "Guardar rascunho", priv: "Guardar privado" }[m];
        if (U.files.length) upFiles(m === "priv" ? U.files : U.files.slice(0, 1));
        else Q("#uNote", sh).innerHTML = { pub: "", draft: "Fica guardado cifrado, sem aparecer no site. Publicas quando quiseres, no separador Rascunhos.", priv: "Ficam cifrados com a tua password. No GitHub só há texto ilegível e só tu os vês. Podes escolher vários ficheiros de uma vez." }[m];
      };
      QA(".seg3 [data-m]", sh).forEach(b => b.onclick = () => setMode(b.dataset.m));
      Q("#uCat", sh).onchange = () => { Q("#uNewCat", sh).classList.toggle("hidden", Q("#uCat", sh).value !== "new"); autoSlug(); };
      Q("#uSlug", sh).oninput = () => { U.slugTouched = true; };
      Q("#uTitle", sh).oninput = autoSlug;
      Q("#uEt", sh).onclick = e => { const b = e.target.closest(".etb"); if (!b) return; b.classList.toggle("on"); b.setAttribute("aria-pressed", b.classList.contains("on")); };
    }
    Q("#uGo", sh).onclick = publish;
    Q("#uPrev", sh).onclick = preview;
    if (files && files.length) upFiles(files);
    else if (pick) { fi.multiple = false; fi.accept = ACCEPT_ALL; fi.value = ""; fi.click(); }
  }
  function autoSlug() {
    if (U.slugTouched) return;
    const c = Q("#uCat").value;
    Q("#uSlug").value = slugify((c !== "new" ? draft.categorias[+c].nome + " " : "") + Q("#uTitle").value);
  }
  const uMsg = (t, ok) => { const m = Q("#uMsg"); if (m) { m.textContent = t || ""; m.classList.toggle("ok", !!ok); } };
  function pillFile(name, chip) { if (U && U.pill) U.pill.file(name, chip || "HTML"); }
  const OFFICE_NAME = { doc: "Word", docx: "Word", ppt: "PowerPoint", pptx: "PowerPoint", xls: "Excel", xlsx: "Excel" };
  async function upFiles(fs) {
    if (!U || U.busy) return;
    U.files = fs; U.html = ""; U.bytes = null; U.kind = ""; U.risky = []; U.keyFix = null; uMsg("");
    const note = Q("#uNote"), rep = U.rep, prev = Q("#uPrev"); if (prev) prev.disabled = true;
    if (U.mode === "priv") {
      const big = fs.find(f => f.size / 1048576 > MAX_MB);
      pillFile(fs.length > 1 ? `${fs.length} ficheiros` : fs[0].name, typeOf(fs[0]));
      note.innerHTML = big ? `<span class="bad">“${esc(big.name)}” tem mais de ${MAX_MB} MB. Comprime-o primeiro.</span>` : "Vão ficar cifrados com a tua password. O título e a disciplina são lidos de cada ficheiro.";
      return;
    }
    const f = fs[0], kind = kindOf(f), mb = f.size / 1048576;
    pillFile(f.name, typeOf(f));
    if (mb > MAX_MB) { note.innerHTML = `<span class="bad">Este ficheiro tem ${mb.toFixed(0)} MB. O máximo é ${MAX_MB} MB, por isso comprime-o primeiro.</span>`; return; }
    if (rep && kind !== U.repKind) { note.innerHTML = `<span class="bad">Este item é ${U.repKind.toUpperCase()}. Escolhe um ficheiro ${U.repKind.toUpperCase()} para o substituir.</span>`; return; }
    U.kind = kind;
    const notes = [];
    if (kind !== "html") {
      U.bytes = new Uint8Array(await f.arrayBuffer());
      if (mb > 15) notes.push(`<span class="warn">${mb.toFixed(1)} MB é grande e vai demorar a abrir no telemóvel.</span>`);
      if (!rep) {
        const meta = guessMetaName(f.name);
        if (!Q("#uTitle").value) Q("#uTitle").value = meta.nome;
        const gi = draft.categorias.findIndex(c => c.nome === meta.cat); if (gi >= 0) Q("#uCat").value = String(gi);
        autoSlug();
      }
      if (kind === "pdf") notes.push("Abre no leitor de PDF do site, com o botão “Resumos” para voltar.");
      else {
        notes.push(`Abre no visualizador do Office online (${OFFICE_NAME[kind]}), com um botão para descarregar. A Microsoft vai buscar o ficheiro ao site para o mostrar.`);
        if (/^(doc|ppt|xls)$/.test(kind)) notes.push(`<span class="warn">Os ficheiros .${kind} antigos não entram na pesquisa dentro dos resumos. Se puderes, guarda como .${kind}x.</span>`);
      }
      note.innerHTML = notes.join("<br>");
      if (prev) prev.disabled = false;
      return;
    }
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
    if (prev) prev.disabled = false;
  }

  // ---------- pré-visualizar antes de publicar ----------
  async function preview() {
    if (!U || !U.kind) return;
    const name = U.files[0]?.name || "Pré-visualização";
    const pv = document.createElement("div"); pv.className = "pn-prev";
    pv.innerHTML = `<div class="pv-bar"><b></b><span class="pn-sub">Pré-visualização · ainda não está no site</span><button class="x" aria-label="Fechar">${I.x}</button></div><div class="pv-body"></div>`;
    Q("b", pv).textContent = name;
    root.appendChild(pv);
    const close = () => { pv.remove(); if (pv._url) URL.revokeObjectURL(pv._url); };
    Q(".x", pv).onclick = close;
    pv.tabIndex = -1; pv.focus(); pv.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); close(); } });
    const body = Q(".pv-body", pv);
    if (U.kind === "html") {
      // caixa isolada: sem acesso ao site nem à tua sessão
      const fr = document.createElement("iframe");
      fr.setAttribute("sandbox", "allow-scripts allow-forms allow-modals");
      fr.title = name; fr.srcdoc = U.html.replace(/<script[^>]+src=["']?\/nav\.js[^>]*><\/script>/gi, "");
      body.appendChild(fr);
    } else if (U.kind === "pdf") {
      body.classList.add("pv-pdf");
      try { const { renderPdf } = await import("/pdf/viewer.js"); await renderPdf(U.bytes.slice(), name.replace(/\.pdf$/i, ""), body); }
      catch { body.innerHTML = `<p class="pv-msg">Não foi possível mostrar este PDF.</p>`; }
    } else {
      body.innerHTML = `<p class="pv-msg">O ${OFFICE_NAME[U.kind]} só se consegue ver no site depois de publicado: o visualizador do Office precisa do ficheiro online.<br><br>
        Se quiseres ver primeiro, guarda-o como <b>Rascunho</b> e descarrega-o a partir do separador Rascunhos.</p>`;
    }
  }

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
  // ficheiro final + endereço para cada tipo
  function outFor(kind, slug, html, bytes, keyFix) {
    if (kind === "html") {
      let out = prepareHTML(html);
      if (keyFix) for (const k of keyFix) out = out.split(`"${k}"`).join(`"${k}-${slug}"`).split(`'${k}'`).join(`'${k}-${slug}'`).split("`" + k + "`").join("`" + k + "-" + slug + "`");
      return { path: `${slug}/index.html`, content: out, url: `${location.origin}/${slug}/` };
    }
    if (kind === "pdf") return { path: `pdfs/${slug}.pdf`, content: bytes, url: `${location.origin}/pdf/?f=${slug}`, tipo: "pdf" };
    return { path: `docs/${slug}.${kind}`, content: bytes, url: `${location.origin}/doc/?f=${slug}.${kind}`, tipo: kind };
  }
  // título / disciplina / endereço do formulário (para publicar ou guardar rascunho)
  function formMeta() {
    const title = Q("#uTitle").value.trim(); if (!title) return { err: "Falta o título." };
    let catName;
    if (Q("#uCat").value === "new") { const n = Q("#uNewCat").value.trim(); if (!n) return { err: "Falta o nome da nova disciplina." }; catName = n.toUpperCase(); }
    else catName = draft.categorias[+Q("#uCat").value].nome;
    const slug = slugify(Q("#uSlug").value || title);
    if (slugTaken(slug)) return { err: `O endereço /${slug} já está a ser usado. Escolhe outro.` };
    const estudo = QA("#uEt .etb.on").map(b => b.dataset.e);
    return { title, catName, slug, novo: Q("#uNovo").checked, estudo };
  }
  function slugTaken(slug, exceptDraftId) {
    if (RESERVED.has(slug)) return true;
    for (const c of draft.categorias) for (const l of c.links) if (slugOfUrl(l.url) === slug) return true;
    return (privList || []).some(p => p.rascunho && p.id !== exceptDraftId && p.rascunho.slug === slug);
  }
  const catIndex = name => { let i = draft.categorias.findIndex(c => c.nome === name); if (i < 0) { draft.categorias.push({ nome: name, links: [] }); i = draft.categorias.length - 1; } return i; };
  async function publish() {
    if (!U || U.busy) return;
    if (!U.files.length) return uMsg("Escolhe o ficheiro primeiro.");
    if (U.mode === "priv") return publishPrivate();
    if (!U.kind) return uMsg("Este ficheiro não pode ser usado. Vê o aviso em cima.");
    if (U.html && U.risky.length && !(Q("#upRisk") && Q("#upRisk").checked)) return uMsg("Este ficheiro tem código suspeito. Confirma que sabes de onde vem, ou não o carregues.");
    if (U.mode === "draft") return saveDraft();
    const sh = Q(".pn-sheet[data-up]"), rep = U.rep, snap = clone(draft);
    let slug, title, catName, novo = true, estudo = [];
    if (rep) { slug = slugOfUrl(rep.url); title = rep.nome; catName = draft.categorias[U.target.ci].nome; }
    else { const m = formMeta(); if (m.err) return uMsg(m.err); ({ title, catName, slug, novo, estudo } = m); }
    const o = outFor(U.kind, slug, U.html, U.bytes, U.keyFix);
    const today = new Date().toISOString().slice(0, 10);
    if (!rep) draft.categorias[catIndex(catName)].links.push({ nome: title, url: o.url, atalho: "", ...(o.tipo ? { tipo: o.tipo } : {}), ...(estudo.length ? { estudo } : {}), adicionado: today, ...(novo ? {} : { novo: false }) });
    else draft.categorias[U.target.ci].links[U.target.li].atualizado = today;
    U.busy = true; sh.classList.add("busy"); uMsg(""); QA(".act button", sh).forEach(b => b.disabled = true);
    const pr = startProgress();
    let entry = null; try { entry = await indexEntry(U.kind, U.html || U.bytes, o.url, title, catName); } catch {}
    const ok = await doSave([{ path: o.path, content: o.content }], (rep ? "Atualizar " : "Novo ") + slug, entry);
    if (!ok) {
      pr.fail(); U.busy = false; sh.classList.remove("busy"); QA(".act button", sh).forEach(b => b.disabled = false);
      draft = snap; render(false); updSave();
      uMsg(Q("#editMsg").textContent || "Não foi possível publicar."); return;
    }
    await pr.finish(rep ? "Atualizado" : "Publicado"); window.pnProgress = null;
    success(rep ? "Resumo atualizado. Aparece no site daqui a 1 minuto" : `Publicado em ${location.host}/${slug}. Aparece daqui a 1 minuto`);
  }
  const newId = () => b64e(crypto.getRandomValues(new Uint8Array(9))).replace(/[+/=]/g, c => ({ "+": "a", "/": "b", "=": "" }[c]));
  async function encFile(kind, html, bytes) { return JSON.stringify(kind === "html" ? await encMK(html) : await encMK(bytes, kind)) + "\n"; }
  async function publishPrivate() {
    const sh = Q(".pn-sheet[data-up]"), fs = U.files;
    if (fs.some(f => f.size / 1048576 > MAX_MB)) return uMsg(`Há um ficheiro com mais de ${MAX_MB} MB.`);
    U.busy = true; QA(".act button", sh).forEach(b => b.disabled = true);
    try { await ensureMK(); closeModal(); } catch (e) { U.busy = false; QA(".act button", sh).forEach(b => b.disabled = false); return uMsg(e.message === "cancelado" ? "" : e.message); }
    sh.classList.add("busy"); uMsg("");
    const pr = startProgress();
    try {
      const list = clone((await loadPrivate()) || []), out = [], today = new Date().toISOString().slice(0, 10);
      for (const f of fs) {
        const id = newId(), kind = kindOf(f);
        if (kind === "html") {
          const raw = prepareHTML(await f.text()), meta = guessMeta(raw);
          out.push({ path: `privado/${id}.json`, content: await encFile("html", raw) });
          list.push({ id, nome: meta.nome, cat: meta.cat, adicionado: today });
        } else {
          const meta = guessMetaName(f.name);
          out.push({ path: `privado/${id}.json`, content: await encFile(kind, null, new Uint8Array(await f.arrayBuffer())) });
          list.push({ id, nome: meta.nome, cat: meta.cat, tipo: kind, adicionado: today });
        }
      }
      out.push(await privListFile(list));
      await commitFiles(out, "Atualizar");
      mergePrivate(list);
      await pr.finish("Guardado"); window.pnProgress = null;
      success(`${fs.length} resumo${fs.length > 1 ? "s" : ""} privado${fs.length > 1 ? "s" : ""} guardado${fs.length > 1 ? "s" : ""}`);
      if (sec === "list") drawList();
    } catch (err) {
      pr.fail(); U.busy = false; sh.classList.remove("busy"); QA(".act button", sh).forEach(b => b.disabled = false); uMsg(err.message);
    }
  }
  function mergePrivate(list) {   // a lista privada mudou no GitHub: junta com o que estás a editar
    const hadEdits = privDraft && privList && JSON.stringify(privDraft) !== JSON.stringify(privList);
    privListSaved(list);
    if (!hadEdits || !privDraft) privDraft = clone(list);
    else { privDraft = privDraft.filter(x => list.some(y => y.id === x.id)); privDraft.push(...clone(list.filter(x => !privDraft.some(y => y.id === x.id)))); }
  }
  // ---------- rascunhos ----------
  async function saveDraft() {
    const sh = Q(".pn-sheet[data-up]"), m = formMeta(); if (m.err) return uMsg(m.err);
    U.busy = true; QA(".act button", sh).forEach(b => b.disabled = true);
    try { await ensureMK(); closeModal(); } catch (e) { U.busy = false; QA(".act button", sh).forEach(b => b.disabled = false); return uMsg(e.message === "cancelado" ? "" : e.message); }
    sh.classList.add("busy"); uMsg("");
    const pr = startProgress();
    try {
      const list = clone((await loadPrivate()) || []), id = newId(), today = new Date().toISOString().slice(0, 10);
      const html = U.kind === "html" ? outFor("html", m.slug, U.html, null, U.keyFix).content : null;
      list.push({ id, nome: m.title, cat: m.catName, ...(U.kind !== "html" ? { tipo: U.kind } : {}), adicionado: today, rascunho: { slug: m.slug, novo: m.novo, ...(m.estudo.length ? { estudo: m.estudo } : {}) } });
      await commitFiles([{ path: `privado/${id}.json`, content: await encFile(U.kind, html, U.bytes) }, await privListFile(list)], "Rascunho");
      mergePrivate(list);
      await pr.finish("Guardado"); window.pnProgress = null;
      success("Rascunho guardado. Publicas no separador Rascunhos");
      if (sec === "drafts") drawDrafts();
    } catch (err) {
      pr.fail(); U.busy = false; sh.classList.remove("busy"); QA(".act button", sh).forEach(b => b.disabled = false); uMsg(err.message);
    }
  }
  function drawDrafts() {
    const box = Q("#pnDrafts", main); if (!box) return;
    const nDr = privList ? privList.filter(p => p.rascunho).length : 0;
    const top = `<div class="pn-ct"><h3>${privList ? (nDr ? `${nDr} por publicar` : "Nenhum rascunho") : "Rascunhos"}</h3><button class="pn-btn" data-go="upload">${I.plus}<span>Novo rascunho</span></button></div>`;
    if (!privList && !authGet("go-mk") && !MK) {
      box.innerHTML = top + `<div class="ls-empty">Os rascunhos estão cifrados com a tua password.<br><br><button class="pn-btn pri" id="drUnlock">Desbloquear</button></div>`;
      Q("#drUnlock", box).onclick = async () => { try { await ensureMK(); closeModal(); await loadPrivate(); privDraft = privList ? clone(privList) : []; drawDrafts(); } catch {} };
      return;
    }
    if (!privList) { box.innerHTML = top + `<div class="ls-empty">A abrir</div>`; loadPrivate().then(() => { if (!privDraft && privList) privDraft = clone(privList); drawDrafts(); }).catch(() => {}); return; }
    const ds = privList.filter(p => p.rascunho);
    box.innerHTML = top + (ds.length ? ds.map(p => `<div class="dr-row" data-id="${esc(p.id)}">
        <span class="dot" style="background:${colorOf(p.cat)}"></span>
        <div class="dr-tx"><b>${esc(p.nome)}</b><span>${esc(nice(p.cat))} · ${esc(location.host)}/${esc(p.rascunho.slug)} · ${esc(p.adicionado || "")}</span></div>
        <span class="tag">${esc((p.tipo || "html").toUpperCase())}</span>
        <a class="pn-btn ghost" href="/privado/?r=${esc(p.id)}" target="_blank" rel="noopener">${/^(docx?|pptx?|xlsx?)$/.test(p.tipo || "") ? "Descarregar" : "Pré-visualizar"}</a>
        <button class="pn-btn pri" data-dr="pub">${I.send}<span>Publicar</span></button>
        <button class="ib dl" data-dr="del" title="Apagar rascunho">${I.trash}</button></div>`).join("")
      : `<div class="ls-empty">Não tens rascunhos. Ao carregar um resumo, escolhe «Rascunho» para o guardares sem aparecer no site.</div>`) +
      `<div class="cal-msg" id="drMsg" style="margin-top:12px"></div>`;
    try { const m = {}; privList.forEach(x => m[x.id] = x.nome); sessionStorage.setItem("go-ptitles", JSON.stringify(m)); } catch {}
    QA("[data-dr]", box).forEach(b => b.onclick = () => { const p = privList.find(x => x.id === b.closest(".dr-row").dataset.id); if (b.dataset.dr === "pub") publishDraft(p, b); else deleteDraft(p, b); });
  }
  const drMsg = t => { const m = Q("#drMsg", main); if (m) m.textContent = t || ""; };
  async function publishDraft(p, btn) {
    if (dirty()) { drMsg("Tens alterações por guardar nos resumos. Guarda ou descarta primeiro."); return; }
    if (slugTaken(p.rascunho.slug, p.id)) { drMsg(`O endereço /${p.rascunho.slug} já está a ser usado por outro resumo.`); return; }
    if (!confirm(`Publicar “${p.nome}” em ${location.host}/${p.rascunho.slug}?`)) return;
    QA("[data-dr]", main).forEach(b => b.disabled = true); drMsg("A publicar…");
    const before = privList;
    try {
      await mkFromStorage();
      const enc = JSON.parse(await ghRead(`privado/${p.id}.json`) || "null"); if (!enc) throw new Error("O rascunho já não existe no GitHub.");
      const bytes = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64d(enc.iv) }, MK, b64d(enc.ct)));
      const kind = enc.t || "html", html = kind === "html" ? dec.decode(bytes) : null;
      const o = outFor(kind, p.rascunho.slug, html, bytes, null);
      draft.categorias[catIndex(p.cat)].links.push({ nome: p.nome, url: o.url, atalho: "", ...(o.tipo ? { tipo: o.tipo } : {}), ...(Array.isArray(p.rascunho.estudo) && p.rascunho.estudo.length ? { estudo: p.rascunho.estudo } : {}), adicionado: new Date().toISOString().slice(0, 10), ...(p.rascunho.novo === false ? { novo: false } : {}) });
      const rest = privList.filter(x => x.id !== p.id);
      privList = rest; privDraft = clone(rest);   // o save() não volta a perguntar pelo ficheiro privado: tiramo-lo aqui
      let entry = null; try { entry = await indexEntry(kind, html || bytes, o.url, p.nome, p.cat); } catch {}
      const ok = await doSave([{ path: o.path, content: o.content }, { path: `privado/${p.id}.json`, remove: true }, await privListFile(rest)], "Publicar " + p.rascunho.slug, entry);
      if (!ok) throw new Error(Q("#editMsg").textContent || "Não foi possível publicar.");
      toast(`Publicado em ${location.host}/${p.rascunho.slug}. Aparece daqui a 1 minuto`);
    } catch (err) {
      privList = before; privDraft = clone(before); draft = clone(data); updSave();
      drawDrafts(); drMsg(err.message);
    }
  }
  async function deleteDraft(p) {
    if (!confirm(`Apagar o rascunho “${p.nome}”? Não dá para desfazer.`)) return;
    QA("[data-dr]", main).forEach(b => b.disabled = true); drMsg("A apagar…");
    try {
      await mkFromStorage();
      const rest = privList.filter(x => x.id !== p.id);
      await commitFiles([{ path: `privado/${p.id}.json`, remove: true }, await privListFile(rest)], "Apagar rascunho");
      mergePrivate(rest); drawDrafts(); toast("Rascunho apagado");
    } catch (err) { drawDrafts(); drMsg(err.message); }
  }
  function success(msg) {
    QA(".pn-sheet .act button").forEach(b => b.disabled = true);
    toast(msg);
    setTimeout(() => { Q(".pn-sheet[data-up]")?.remove(); U = null; }, 1700);
  }


  // ---------- animação de entrada (cópia da "Dashboard V22") ----------
  // 1) ecrã escuro com o «R» ao centro e o nome por baixo  2) o R abre-se como um cadeado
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
      // 2 — o R abre a acelerar (curva exponencial: começa devagar e vai cada vez mais depressa) e dá um clique ao trancar
      // o «venom»: só enquanto abre — o desfoque do filtro cresce (o encaixe estica como líquido) e, ao trancar, volta
      // a assentar e o filtro sai (fica o R em vetor, sem pixéis)
      const gw = Q(".goo", lk), blur = Q("feGaussianBlur", lk);
      const goo = (from, to, ms, ease) => new Promise(done => { const t0 = performance.now(); const step = now => {
        const k = Math.min(1, (now - t0) / ms); blur.setAttribute("stdDeviation", (from + (to - from) * ease(k)).toFixed(3));
        if (k < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
      const expoIn = k => k === 0 ? 0 : Math.pow(2, 10 * k - 10), outCubic = k => 1 - Math.pow(1 - k, 3);
      // abre a acelerar (exponencial) e tranca de repente: um solavanco curto e seco no fim
      wait(600).then(() => { gw.setAttribute("filter", gw.dataset.f);
          return Promise.all([shk.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-18deg)" }],
            { duration: 360, easing: "cubic-bezier(.7,0,.84,0)", fill: "forwards" }).finished, goo(.2, 1.1, 360, expoIn)]); })
        .then(() => Promise.all([shk.animate([{ transform: "rotate(-18deg)" }, { transform: "rotate(-19.6deg)", offset: .3 }, { transform: "rotate(-18deg)" }],
          { duration: 110, easing: "cubic-bezier(.2,0,0,1)", fill: "forwards" }).finished, goo(1.1, .2, 150, outCubic)]))
        .then(() => gw.removeAttribute("filter"))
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
    t = String(t || "PDF").toUpperCase();
    const paper = `<path d="M5 1.5h21l12.5 12.5v33.5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-43a3 3 0 0 1 3-3z" fill="var(--upg-doc)" stroke="var(--upg-docline)"/><path d="M26 1.5v9.5a3 3 0 0 0 3 3h9.5" fill="var(--upg-docfold)"/>`;
    const tag = (label, color) => { const w = label.length > 3 ? 27 : 20; return `<rect x="${19 - w / 2}" y="36" width="${w}" height="10" rx="2.6" fill="${color}"/><text x="19" y="43.3" font-size="${label.length > 3 ? 6 : 6.6}" font-weight="800" text-anchor="middle" fill="#fff" font-family="-apple-system,Inter,Arial">${label}</text>`; };
    const lines = `<rect x="8" y="12" width="15" height="2.6" rx="1.3" fill="var(--upg-docbar)"/><rect x="8" y="18" width="20" height="2.6" rx="1.3" fill="var(--upg-docbar)"/><rect x="8" y="24" width="17" height="2.6" rx="1.3" fill="var(--upg-docbar)"/>`;
    let body;
    if (t === "HTML") body = `<path d="M15.5 15.5l-5.5 5.5 5.5 5.5M24.5 15.5l5.5 5.5-5.5 5.5M22 13.5l-4 15" fill="none" stroke="var(--upg-docbar)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` + tag("HTML", "var(--upg-tag-html)");
    else if (/^PPT/.test(t)) body = `<rect x="7.5" y="12" width="23" height="15" rx="2" fill="none" stroke="var(--upg-docbar)" stroke-width="2.2"/><rect x="11" y="16" width="9" height="2.4" rx="1.2" fill="var(--upg-docbar)"/><rect x="11" y="21" width="13" height="2.4" rx="1.2" fill="var(--upg-docbar)"/>` + tag(t, "var(--upg-tag-ppt)");
    else if (/^XLS/.test(t)) body = `<path d="M7.5 12.5h23v15h-23zM7.5 17.5h23M7.5 22.5h23M15 12.5v15M22.5 12.5v15" fill="none" stroke="var(--upg-docbar)" stroke-width="1.8"/>` + tag(t, "var(--upg-tag-xls)");
    else if (/^DOC/.test(t)) body = lines + `<rect x="8" y="30" width="12" height="2.6" rx="1.3" fill="var(--upg-docbar)"/>`.slice(0, 0) + tag(t, "var(--upg-tag-doc)");
    else body = lines + tag("PDF", "var(--upg-tag-pdf)");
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
