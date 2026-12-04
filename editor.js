// editor.js — editor clássico do admin (carregado só quando é aberto a partir das Definições do painel)
// Usa o estado e as funções do index.html (data, draft, privDraft, save, commitFiles, …).
window.renderEdit = function renderEdit() {
  document.body.classList.add("editing");
  $("adminBtn").classList.add("hidden");
  const cats = draft.categorias;
  $("app").innerHTML = `
    <div class="bar">
      <button class="primary" data-act="save">Guardar</button>
      <button data-act="cancel">Cancelar</button>
      <span class="grow" id="editMsg">A editar — clica em qualquer texto para mudar</span>
      <button data-act="upload">⬆ Carregar resumo</button>
      <button class="mini" data-act="logout" title="Volta ao ecrã normal (continuas com sessão iniciada)">Sair</button>
    </div>
    <input class="e title" data-f="titulo" value="${esc(draft.titulo)}" placeholder="Título">
    <label class="gcset">Contador de visitas · código do GoatCounter <input class="e" data-f="contador" value="${esc(draft.contador || "")}" placeholder="ex.: resumos" autocapitalize="off" autocorrect="off" spellcheck="false"></label>
    <div class="cols" style="margin-top:44px">
      ${cats.map((c, ci) => `
        <div>
          <div class="box"><input class="e" data-c="${ci}" data-f="nome" value="${esc(c.nome)}" placeholder="Categoria"></div>
          <div class="ctrl">
            <button class="mini" data-act="cat-left" data-c="${ci}" title="Mover para a esquerda">←</button>
            <button class="mini" data-act="cat-right" data-c="${ci}" title="Mover para a direita">→</button>
            <button class="mini del" data-act="cat-del" data-c="${ci}" title="Apagar categoria">✕</button>
          </div>
          <div class="links edit">
            ${c.links.map((l, li) => `
              <div class="item">
                <input class="e" data-c="${ci}" data-l="${li}" data-f="nome" value="${esc(l.nome)}" placeholder="Texto">
                <input class="e url" data-c="${ci}" data-l="${li}" data-f="url" value="${esc(l.url)}" placeholder="https://…">
                <div class="row">
                  <input class="e key" data-c="${ci}" data-l="${li}" data-f="atalho" value="${esc(l.atalho)}" placeholder="atalho">
                  ${ownPath(l.url) || ownPdf(l.url) ? `<button class="mini" data-act="replace" data-c="${ci}" data-l="${li}" title="Substituir o ficheiro deste resumo por uma versão nova">↻</button>` : ""}
                  ${l.url ? novoBtn(novoOn(l, !savedKeys().has(linkKey(l.url))), `data-act="link-novo" data-c="${ci}" data-l="${li}"`) : ""}
                  <button class="mini" data-act="link-up" data-c="${ci}" data-l="${li}">↑</button>
                  <button class="mini" data-act="link-down" data-c="${ci}" data-l="${li}">↓</button>
                  <button class="mini del" data-act="link-del" data-c="${ci}" data-l="${li}">✕</button>
                </div>
              </div>`).join("")}
            <button class="add" data-act="link-add" data-c="${ci}">+ link</button>
          </div>
        </div>`).join("")}
      <div><button class="newcat" data-act="cat-add">+ categoria</button></div>
    </div>
    ${privDraft && privDraft.length ? `<div class="pedit"><h3>${ICON_LOCK_S} Os meus resumos privados <span>só tu vês · cifrados</span></h3>
      ${privDraft.map((p, i) => p.rascunho ? "" : `<div class="prow">
        <input class="e" data-p="${i}" data-pf="nome" value="${esc(p.nome)}" placeholder="Título">
        <select class="e" data-p="${i}" data-pf="cat">${[...new Set([...draft.categorias.map(c => c.nome), p.cat, "OUTROS"])].map(c => `<option ${c === p.cat ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
        ${novoBtn(novoOn(p, false), `data-act="p-novo" data-p="${i}"`)}
        <button class="mini del" data-act="p-del" data-p="${i}" title="Apagar">✕</button></div>`).join("")}</div>` : ""}`;
}


$("app").addEventListener("input", e => {
  const t = e.target;
  if (t.dataset.pf && privDraft) { privDraft[+t.dataset.p][t.dataset.pf] = t.value; return; }
  if (!t.dataset.f || !draft) return;
  t.classList.remove("bad");
  if (t.dataset.f === "titulo") { draft.titulo = t.value; return; }
  if (t.dataset.f === "contador") {   // aceita o código ou o link inteiro (https://codigo.goatcounter.com)
    const v = t.value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\.goatcounter\.com.*$/, "").replace(/\/.*$/, "");
    if (v) draft.contador = v; else delete draft.contador;
    t.classList.toggle("bad", !!v && !/^[a-z0-9][a-z0-9-]{1,49}$/.test(v)); return;
  }
  const c = draft.categorias[+t.dataset.c];
  if (t.dataset.l === undefined) c[t.dataset.f] = t.value;
  else c.links[+t.dataset.l][t.dataset.f] = t.dataset.f === "atalho" ? t.value.trim() : t.value;
});

$("app").addEventListener("click", e => {
  const b = e.target.closest("button[data-act]"); if (!b) return;
  const act = b.dataset.act, ci = +b.dataset.c, li = +b.dataset.l, cats = draft?.categorias;
  switch (act) {
    case "cat-add":   cats.push({ nome: "Categoria", links: [] }); break;
    case "cat-left":  swap(cats, ci, ci - 1); break;
    case "cat-right": swap(cats, ci, ci + 1); break;
    case "cat-del":   if (!cats[ci].links.length || confirm(`Apagar "${cats[ci].nome}" e os ${cats[ci].links.length} links lá dentro?`)) cats.splice(ci, 1); break;
    case "link-add":  cats[ci].links.push({ nome: "", url: "", atalho: "" }); break;
    case "link-up":   swap(cats[ci].links, li, li - 1); break;
    case "link-down": swap(cats[ci].links, li, li + 1); break;
    case "link-del":  cats[ci].links.splice(li, 1); break;
    case "link-novo": toggleNovo(cats[ci].links[li]); break;
    case "p-novo": toggleNovo(privDraft[+b.dataset.p]); renderEdit(); return;
    case "cancel": draft = null; renderView(); return;
    case "logout":   // sai da edição sem terminar a sessão
      if ((JSON.stringify(draft) !== JSON.stringify(data) || (privDraft && JSON.stringify(privDraft) !== JSON.stringify(privList))) && !confirm("Tens alterações por guardar. Sair sem guardar?")) return;
      draft = null; privDraft = null; renderView(); return;
    case "save": save(); return;
    case "upload": showUpload(); return;
    case "p-del": if (confirm(`Apagar "${privDraft[+b.dataset.p].nome}"? (só fica apagado de vez quando carregares em Guardar)`)) { privDraft.splice(+b.dataset.p, 1); renderEdit(); } return;
    case "replace": showUpload({ ci, li }); return;
  }
  renderEdit();
  if (act === "link-add") { const ins = document.querySelectorAll(`input[data-c="${ci}"][data-f="nome"][data-l]`); ins[ins.length - 1]?.focus(); }
  if (act === "cat-add") { const ins = document.querySelectorAll(`.box input`); ins[ins.length - 1]?.select(); }
});


async function uploadPrivate(files, novo = true) {
  if (!files.length) return setMsg("Escolhe pelo menos um ficheiro.");
  $("upGo").disabled = true;
  try {
    setMsg("A preparar a chave…", "");
    await ensureMK();
    // askPassword pode ter substituído a janela: reabre o estado
    if (!$("upGo")) { $("modal").innerHTML = `<div class="boxm"><h3 class="hico">${ICON_PAD_CLOSED}A guardar…</h3><div id="msg"></div></div>`; $("modal").classList.remove("hidden"); }
    setMsg("A ler a tua lista…", "");
    const list = clone((await loadPrivate()) || []);                  // versão mais recente, direto do GitHub
    const out = []; let n = 0;
    for (const f of files) {
      n++; setMsg(`A cifrar ${n} de ${files.length}: ${f.name}`, "");
      if (f.size / 1048576 > MAX_MB) throw new Error(`“${f.name}” tem mais de ${MAX_MB} MB. Comprime-o primeiro.`);
      const id = b64e(crypto.getRandomValues(new Uint8Array(9))).replace(/[+/=]/g, c => ({ "+": "a", "/": "b", "=": "" }[c]));
      const today = new Date().toISOString().slice(0, 10);
      if (isPdfFile(f)) {
        const meta = guessMetaName(f.name);
        out.push({ path: `privado/${id}.json`, content: JSON.stringify(await encMK(new Uint8Array(await f.arrayBuffer()), "pdf")) + "\n" });
        list.push({ id, nome: meta.nome, cat: meta.cat, tipo: "pdf", adicionado: today, ...(novo ? {} : { novo: false }) });
      } else {
        const raw = prepareHTML(await f.text());
        const meta = guessMeta(raw);
        out.push({ path: `privado/${id}.json`, content: JSON.stringify(await encMK(raw)) + "\n" });
        list.push({ id, nome: meta.nome, cat: meta.cat, adicionado: today, ...(novo ? {} : { novo: false }) });
      }
    }
    setMsg(`A enviar ${files.length} ficheiro${files.length > 1 ? "s" : ""}…`, "");
    out.push(await privListFile(list));
    await commitFiles(out, "Atualizar");
    privListSaved(list);
    closeModal();
    if (draft) { privDraft = clone(list); renderEdit(); } else renderView();
    toast(`🔒 ${files.length} resumo${files.length > 1 ? "s" : ""} privado${files.length > 1 ? "s" : ""} guardado${files.length > 1 ? "s" : ""}`);
  } catch (err) {
    if ($("upGo")) $("upGo").disabled = false;
    if (err.message !== "cancelado") { if ($("msg")) setMsg(err.message); else toast(err.message); }
  }
}

function showUpload(target) {
  const replacing = !!target;
  const link = replacing ? draft.categorias[target.ci].links[target.li] : null;
  const cats = draft.categorias.map((c, i) => `<option value="${i}">${esc(c.nome)}</option>`).join("");
  $("modal").innerHTML = `<form class="boxm" style="max-width:460px">
    <h3>${replacing ? "↻ Substituir resumo" : "⬆ Carregar resumo"}</h3>
    <p>${replacing ? `Escolhe a versão nova de <b>${esc(link.nome)}</b>. O endereço e o progresso guardado ficam iguais.` : "Escolhe o ficheiro HTML ou PDF. O resto é preenchido sozinho — confirma e publica."}</p>
    ${replacing ? "" : `<div class="seg"><button type="button" class="on" id="segPub">🌍 Público</button><button type="button" id="segPriv">🔒 Só para mim</button></div>`}
    <label id="upFileLbl">Ficheiro HTML ou PDF</label>
    <input type="file" id="upFile" accept=".html,.htm,text/html,.pdf,application/pdf">
    ${replacing ? "" : `<div id="pubFields">
    <label>Título</label>
    <input id="upTitle" placeholder="Ex.: Inflação e taxas de juro">
    <label>Disciplina</label>
    <select id="upCat">${cats}<option value="new">+ Nova disciplina…</option></select>
    <input id="upNewCat" class="hidden" placeholder="Nome da nova disciplina" style="margin-top:6px">
    <label>Endereço</label>
    <div class="slug"><span>${esc(location.host)}/</span><input id="upSlug" placeholder="economia-inflacao"></div></div>`}
    ${replacing ? "" : `<label class="rem"><input type="checkbox" id="upNovo" checked> Mostrar «Novo» a quem ainda não abriu</label>`}
    <div id="upNote" class="note"></div>
    <div id="msg"></div>
    <div class="actions">
      <button type="button" id="x">Cancelar</button>
      <button class="primary" id="upGo">Publicar</button>
    </div></form>`;
  $("modal").classList.remove("hidden");
  $("x").onclick = closeModal;
  let html = "", pdf = null, slugTouched = false, keyFix = null, priv = false, risky = [];
  if (!replacing) {
    const setMode = p => {
      priv = p;
      $("segPub").classList.toggle("on", !p); $("segPriv").classList.toggle("on", p);
      $("pubFields").classList.toggle("hidden", p);
      $("upFile").multiple = p;
      $("upFileLbl").textContent = p ? "Ficheiros HTML ou PDF (podes escolher vários de uma vez)" : "Ficheiro HTML ou PDF";
      $("upNote").innerHTML = p ? "🔒 Ficam <b>cifrados com a tua password</b>: no GitHub só há texto ilegível e só aparecem a ti, depois de entrares. O título e a disciplina são lidos de cada ficheiro." : "";
      $("upGo").textContent = p ? "Guardar privado" : "Publicar";
    };
    $("segPub").onclick = () => setMode(false);
    $("segPriv").onclick = () => setMode(true);
  }
  const taken = new Set(); draft.categorias.forEach(c => c.links.forEach(l => { const sl = ownPath(l.url) || ownPdf(l.url); if (sl) taken.add(sl); }));
  if (!replacing) {
    $("upCat").onchange = () => $("upNewCat").classList.toggle("hidden", $("upCat").value !== "new");
    $("upSlug").oninput = () => { slugTouched = true; };
    $("upTitle").oninput = () => { if (!slugTouched) $("upSlug").value = slugify(($("upCat").value !== "new" ? draft.categorias[+$("upCat").value].nome + " " : "") + $("upTitle").value); };
    $("upCat").addEventListener("change", () => $("upTitle").oninput());
  }
  $("upFile").onchange = async () => {
    if (priv) { const n = $("upFile").files.length; setMsg(n ? `${n} ficheiro${n > 1 ? "s" : ""} escolhido${n > 1 ? "s" : ""}.` : "", ""); return; }
    const f = $("upFile").files[0]; if (!f) return;
    html = ""; pdf = null;
    if (isPdfFile(f)) {
      const mb = f.size / 1048576;
      if (mb > MAX_MB) { $("upNote").innerHTML = `<span class="warn">⚠ Este PDF tem ${mb.toFixed(0)} MB — o máximo é ${MAX_MB} MB. Comprime-o primeiro (ex.: ilovepdf.com → Comprimir).</span>`; return; }
      if (replacing && !ownPdf(link.url)) { $("upNote").innerHTML = '<span class="warn">⚠ Este item é um HTML; escolhe um ficheiro HTML.</span>'; return; }
      pdf = new Uint8Array(await f.arrayBuffer());
      const notes = [];
      if (mb > 15) notes.push(`<span class="warn">⚠ ${mb.toFixed(1)} MB é grande — vai demorar a abrir no telemóvel. Se der, comprime-o.</span>`);
      if (!replacing) {
        const meta = guessMetaName(f.name);
        if (!$("upTitle").value) $("upTitle").value = meta.nome;
        const gi = data.categorias.findIndex(c => c.nome === meta.cat); if (gi >= 0) $("upCat").value = String(gi);
        $("upTitle").oninput();
      }
      notes.push("✓ PDF: abre no leitor do site, com o botão “← Resumos”.");
      $("upNote").innerHTML = notes.join("<br>");
      return;
    }
    if (replacing && ownPdf(link.url)) { $("upNote").innerHTML = '<span class="warn">⚠ Este item é um PDF; escolhe um ficheiro PDF.</span>'; return; }
    html = await f.text();
    const notes = [];
    risky = riskyHTML(html);
    if (risky.length) notes.push(`<span class="warn" style="color:var(--red)">⚠ Cuidado: este ficheiro ${risky.map(esc).join("; ")}. Um HTML corre com os mesmos acessos que tu no site. Só o carregues se souberes exatamente de onde vem.</span><label class="rem"><input type="checkbox" id="upRisk"> Sei de onde vem este ficheiro e quero carregá-lo</label>`);
    if (!/<html|<body|<!doctype/i.test(html)) notes.push('<span class="warn">⚠ Isto não parece um ficheiro HTML completo.</span>');
    if (!replacing) {
      let t = titleFromHTML(html);
      // tenta adivinhar a disciplina pelo título ("Economia — Inflação…" → Economia)
      const ft = fold(t);
      const guess = draft.categorias.findIndex(c => ft.includes(fold(c.nome)));
      if (guess >= 0) {
        $("upCat").value = String(guess);
        // tira a disciplina do início do título (já aparece na caixa)
        const parts = t.split(/\s+[—–-]\s+/);
        if (parts.length > 1 && fold(parts[0]).includes(fold(draft.categorias[guess].nome))) t = parts.slice(1).join(" — ");
      }
      if (t && !$("upTitle").value) { $("upTitle").value = t.charAt(0).toUpperCase() + t.slice(1); }
      $("upTitle").oninput();
    }
    // progresso com o mesmo nome de outro resumo? (misturava o progresso dos dois)
    const mine = storageKeys(html);
    keyFix = null;
    if (mine.size) {
      setMsg("A verificar…", "");
      const others = await existingKeys(replacing ? ownPath(link.url) : null);
      setMsg("", "");
      const clash = [...mine].filter(k => others.has(k));
      if (clash.length) {
        keyFix = clash;
        notes.push(`<span class="warn">⚠ Este resumo guarda o progresso com o mesmo nome que “${esc(others.get(clash[0]))}”. Vou mudar esse nome automaticamente para não se misturarem.</span>`);
      }
    }
    notes.push(`✓ O botão “← Resumos” e o “Continuar onde paraste” são acrescentados automaticamente.`);
    $("upNote").innerHTML = notes.join("<br>");
  };
  $("modal").querySelector("form").onsubmit = async e => {
    e.preventDefault();
    if (priv) return uploadPrivate([...$("upFile").files], $("upNovo").checked);
    if (!html && !pdf) return setMsg("Escolhe o ficheiro HTML ou PDF.");
    if (html && risky.length && !($("upRisk") && $("upRisk").checked)) return setMsg("Este ficheiro tem código suspeito. Confirma que sabes de onde vem, ou não o carregues.");
    let slug, ci;
    if (replacing) { slug = ownPath(link.url) || ownPdf(link.url); }
    else {
      const title = $("upTitle").value.trim();
      if (!title) return setMsg("Falta o título.");
      if ($("upCat").value === "new") {
        const n = $("upNewCat").value.trim(); if (!n) return setMsg("Falta o nome da nova disciplina.");
        draft.categorias.push({ nome: n.toUpperCase(), links: [] }); ci = draft.categorias.length - 1;
      } else ci = +$("upCat").value;
      slug = slugify($("upSlug").value || title);
      if (taken.has(slug) || RESERVED.has(slug)) return setMsg(`O endereço /${slug} já está a ser usado. Escolhe outro.`);
    }
    let out = pdf || prepareHTML(html);
    if (keyFix && !pdf) for (const k of keyFix) out = out.split(`"${k}"`).join(`"${k}-${slug}"`).split(`'${k}'`).join(`'${k}-${slug}'`).split("`" + k + "`").join("`" + k + "-" + slug + "`");
    $("upGo").disabled = true;
    try {
      setMsg("A enviar…", "");
      if (!replacing) draft.categorias[ci].links.push(pdf
        ? { nome: $("upTitle").value.trim(), url: `${location.origin}/pdf/?f=${slug}`, atalho: "", tipo: "pdf", adicionado: new Date().toISOString().slice(0, 10), ...($("upNovo").checked ? {} : { novo: false }) }
        : { nome: $("upTitle").value.trim(), url: `${location.origin}/${slug}/`, atalho: "", adicionado: new Date().toISOString().slice(0, 10), ...($("upNovo").checked ? {} : { novo: false }) });
      else link.atualizado = new Date().toISOString().slice(0, 10);
      closeModal();
      await save([{ path: pdf ? `pdfs/${slug}.pdf` : `${slug}/index.html`, content: out }], (replacing ? "Atualizar " : "Novo ") + slug);
      if (draft) { toast("Não foi possível guardar — vê a mensagem em cima"); return; }
      toast(replacing ? "Resumo atualizado. Aparece daqui a 1 minuto" : `Publicado em ${location.host}/${slug}. Aparece daqui a 1 minuto`);
    } catch (err) { $("upGo").disabled = false; setMsg(err.message); }
  };
}

