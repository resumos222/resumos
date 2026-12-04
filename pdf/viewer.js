// Leitor de PDF do resumos.eu (usa pdf.js da Mozilla, alojado no próprio site)
import * as pdfjs from "/pdf/lib/pdf.min.js";
pdfjs.GlobalWorkerOptions.workerSrc = "/pdf/lib/pdf.worker.min.js";

const CSS = `
#pv{max-width:920px;margin:0 auto;padding:calc(20px + env(safe-area-inset-top)) 12px calc(90px + env(safe-area-inset-bottom))}
#pv h1{font:700 22px/1.2 -apple-system,BlinkMacSystemFont,"SF Pro Display","Inter",system-ui,sans-serif;letter-spacing:-.02em;color:#f5f5f7;margin:6px 6px 4px}
#pv .meta{font:13px -apple-system,BlinkMacSystemFont,"Inter",system-ui,sans-serif;color:#6e6e73;margin:0 6px 16px}
#pv .pg{position:relative;margin:0 auto 12px;background:#fff;border-radius:6px;overflow:hidden;box-shadow:0 0 0 .5px rgba(255,255,255,.08)}
#pv canvas{display:block;width:100%;height:100%}
#pv .num{position:absolute;right:8px;bottom:6px;font:600 11px system-ui,sans-serif;color:#888;background:rgba(255,255,255,.85);border-radius:6px;padding:2px 6px}
`;

export async function renderPdf(bytes, title, host) {
  host = host || document.body;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  const pv = document.createElement("div"); pv.id = "pv";
  pv.innerHTML = `<h1></h1><p class="meta">A abrir…</p>`;
  pv.querySelector("h1").textContent = title || "PDF";
  host.appendChild(pv);
  if (title) document.title = title;

  const doc = await pdfjs.getDocument({ data: bytes, isEvalSupported: false }).promise;
  pv.querySelector(".meta").textContent = doc.numPages + (doc.numPages === 1 ? " página" : " páginas");

  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const vp = page.getViewport({ scale: 1 });
    const box = document.createElement("div");
    box.className = "pg"; box.style.aspectRatio = vp.width + " / " + vp.height;
    box.innerHTML = `<span class="num">${i}</span>`;
    pv.appendChild(box);
    pages.push({ page, vp, box, done: false });
  }
  const draw = async p => {
    if (p.done) return; p.done = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const scale = (p.box.clientWidth / p.vp.width) * dpr;
    const v = p.page.getViewport({ scale });
    const c = document.createElement("canvas");
    c.width = Math.floor(v.width); c.height = Math.floor(v.height);
    p.box.prepend(c);
    await p.page.render({ canvasContext: c.getContext("2d"), viewport: v }).promise;
  };
  // só desenha as páginas que estão perto do ecrã (PDFs grandes não pesam)
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { const p = pages.find(x => x.box === e.target); if (p) draw(p); }
  }), { rootMargin: "1200px 0px" });
  pages.forEach(p => io.observe(p.box));
  // vindo da pesquisa dentro dos resumos: salta para a página certa (#page=N)
  const m = /page=(\d+)/.exec(location.hash), n = m ? +m[1] : 0;
  if (n > 1 && pages[n - 1]) requestAnimationFrame(() => pages[n - 1].box.scrollIntoView({ block: "start" }));
}
