import os, sys, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
# Simulados: a tentativa sobrevive a recarregar; «Retomar»/«Recomeçar»; tempo esgotado fora -> correção.
# uso: python sim_t.py [slug ...]
R={}
def ok(k,v): R[k]=v; print(("PASS " if v else "FAIL ")+k)
def ev(pg,js): return pg.evaluate(js)

# recua o início da tentativa guardada 6 h (localStorage[k], caminho até ao objeto com t0)
def SH(k,path): return f"(()=>{{const k='{k}';const s=JSON.parse(localStorage.getItem(k));const o={path};o.t0-=1000*60*60*6;localStorage.setItem(k,JSON.stringify(s));}})()"
# por resumo: como abrir o simulado, começar, responder, e ler o estado
CFG={
 "geografia-pac-subsolo":dict(
   tab="go('sim')", start="simStart()", shift=SH("treino-geo-t2-v1-sim","s"),
   answer=lambda pg,i: pg.locator(".item").nth(i).locator("button.opt").nth(1).click(),
   chosen=lambda pg: pg.locator(".item button.opt.sel").count(),
   order=lambda pg: pg.locator(".item").first.inner_text()[:200],
   resume_txt="Retomar", fin_txt="O tempo acabou"),
 "matematica-trigonometria":dict(
   tab="go('simulado')", start="ACT.simStart()", shift=SH("treinoMAT2","s.misc.sim"),
   answer=lambda pg,i: pg.locator("[data-a=fmc]").nth(i*4+1).click(),
   chosen=lambda pg: pg.locator("[data-a=fmc].sel").count(),
   order=lambda pg: "|".join(pg.locator("[data-a=fmc]").all_inner_texts()[:8]),
   resume_txt="Retomar", fin_txt="O tempo acabou"),
}
todo=sys.argv[1:] or list(CFG)
with sync_playwright() as p:
    b=p.chromium.launch()
    for slug in todo:
        c=CFG[slug]
        ctx=b.new_context(viewport={"width":1200,"height":900},service_workers="block")
        ctx.route("**/*",lambda r: r.fulfill(status=200,body="{}") if "goatcounter" in r.request.url else g.handle(r))
        pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:160])); pg.on("dialog",lambda d:d.accept())
        url=f"https://resumos.eu/{slug}/"
        pg.goto(url); pg.wait_for_timeout(800)
        ev(pg,c["tab"]); pg.wait_for_timeout(300); ev(pg,c["start"]); pg.wait_for_timeout(500)
        c["answer"](pg,0); pg.wait_for_timeout(200); c["answer"](pg,1); pg.wait_for_timeout(200)
        n0=c["chosen"](pg); o0=c["order"](pg)
        ok(f"{slug} answered 2", n0==2)
        pg.screenshot(path=f"u/sim_{slug}_0.png")
        pg.reload(); pg.wait_for_timeout(900)
        body=pg.inner_text("body")
        ok(f"{slug} resume offered", c["resume_txt"] in body and "Recomeçar" in body)
        pg.screenshot(path=f"u/sim_{slug}_1resume.png")
        pg.get_by_role("button",name=c["resume_txt"]).first.click(); pg.wait_for_timeout(500)
        ok(f"{slug} answers kept", c["chosen"](pg)==n0)
        ok(f"{slug} option order kept", c["order"](pg)==o0)
        # tempo esgotado enquanto fora
        ev(pg,c["shift"])
        pg.reload(); pg.wait_for_timeout(900)
        ok(f"{slug} timeout -> correction", c["fin_txt"] in pg.inner_text("body"))
        pg.screenshot(path=f"u/sim_{slug}_2timeout.png")
        # recarregar na correção mantém a correção
        pg.reload(); pg.wait_for_timeout(900)
        ok(f"{slug} correction survives reload", c["fin_txt"] in pg.inner_text("body"))
        ok(f"{slug} no js errors", not errs); print(errs[:5])
        ctx.close()
    b.close()
print("FAILS:",[k for k,v in R.items() if not v])
