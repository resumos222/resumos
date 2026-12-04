import os, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
# v1.1.0: ícones Aprender/Praticar/Simular, legenda, gestão no painel e pesquisa tolerante a gralhas
R={}
def ok(k,v): R[k]=v; print(("PASS " if v else "FAIL ")+k)
lj=json.loads(g.head()["links.json"])
n_full=sum(1 for c in lj["categorias"] for l in c["links"] if len(l.get("estudo",[]))==3)
n_any=sum(1 for c in lj["categorias"] for l in c["links"] if l.get("estudo"))
GRALHAS=[("autoaprovisionamneto","Agricultura, PAC"),("trigonometira","Trigonometria"),("descrates","Descartes"),
         ("contablidade","Contabilidade"),("cronica sremao","Crónica"),("autoaporvis","Agricultura, PAC")]
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,vp,mob in ([("desk",{"width":1440,"height":900},False),("mob",{"width":390,"height":844},True)]):
        ctx=b.new_context(viewport=vp,is_mobile=mob,has_touch=mob,service_workers="block",device_scale_factor=2)
        ctx.route("**/*",lambda r: r.fulfill(status=200,body="{}") if "goatcounter" in r.request.url else g.handle(r))
        pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:150]))
        pg.goto("https://resumos.eu/"); pg.wait_for_selector("#q"); pg.wait_for_timeout(600)
        ok(f"{name} versão", pg.inner_text(".ver").startswith("v1.1"))
        ok(f"{name} ícones nas fichas ({n_any})", pg.locator(".links a .et").count()==n_any)
        ok(f"{name} módulos completos ({n_full})", pg.locator(".links a .et.full").count()==n_full and pg.locator(".links a .et.full svg").count()==3*n_full)
        ok(f"{name} legenda", pg.inner_text(".etleg").split()==["Aprender","Praticar","Simular"])
        ok(f"{name} etiqueta acessível", pg.get_attribute(".links a .et.full","aria-label").startswith("Módulo completo"))
        ok(f"{name} sem scroll horizontal", pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        pg.screenshot(path=f"u/v11_{name}_home.png",full_page=True)
        # pesquisa com gralhas
        pg.click("#q"); pg.keyboard.type("pac"); pg.wait_for_timeout(900)   # carrega o índice
        ok(f"{name} palavra certa não é corrigida", pg.locator("#sr .srfix").count()==0)
        for q,want in GRALHAS:
            pg.fill("#q",q); pg.wait_for_timeout(500)
            t=pg.inner_text("#sr")
            ok(f"{name} gralha «{q}» → {want}", want in t and pg.locator("#sr .srfix").count()==1)
            if q==GRALHAS[0][0]: pg.screenshot(path=f"u/v11_{name}_gralha.png"); print("  ", pg.inner_text("#sr .srfix"))
        pg.fill("#q","autoaprov"); pg.wait_for_timeout(400)
        ok(f"{name} início de palavra certo não é corrigido", pg.locator("#sr .srfix").count()==0 and "Agricultura, PAC" in pg.inner_text("#sr"))
        pg.fill("#q","xyzqwe"); pg.wait_for_timeout(400)
        ok(f"{name} lixo continua sem resultados", "Nada encontrado" in pg.inner_text("#sr"))
        pg.fill("#q","simular"); pg.wait_for_timeout(400)
        ok(f"{name} procurar «simular» mostra simulados", pg.locator("#sr .srg").first.locator(".sri").count()>=3)
        print(name,"errs",errs); ok(f"{name} sem erros", not errs); ctx.close()
    # painel: ligar/desligar etapas e guardar
    ctx=b.new_context(viewport={"width":1440,"height":900},service_workers="block")
    ctx.route("**/*",lambda r: r.fulfill(status=200,body="{}") if "goatcounter" in r.request.url else g.handle(r))
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:150]))
    pg.goto("https://resumos.eu/"); pg.wait_for_selector("#admLink"); pg.evaluate("scrollTo(0,1e6)")
    pg.click("#admLink"); pg.fill("#pw",PW); pg.click("#modal button.primary"); pg.wait_for_selector("#pn:not(.pn-pre)"); pg.wait_for_timeout(1500)
    pg.click(".pn-nav[data-sec=list]"); pg.wait_for_selector("#pnList .ls-row"); pg.wait_for_timeout(500)
    row=pg.locator("#pnList .ls-row").first
    ok("painel botões por linha", row.locator(".etb").count()==3)
    before=[e for e in "aps" if "on" in (row.locator(f".etb[data-e={e}]").get_attribute("class") or "")]
    row.locator(".etb[data-e=s]").click(); row=pg.locator("#pnList .ls-row").first
    row.locator(".etb[data-e=a]").click(); pg.wait_for_timeout(300)
    pg.screenshot(path="u/v11_panel_list.png")
    pg.click("#pnSave [data-go=save]"); pg.wait_for_timeout(1500)
    l0=json.loads(g.head()["links.json"])["categorias"][0]["links"][0]
    exp=[e for e in "aps" if (e in before)!=(e in "sa")]
    print("  antes",before,"depois",l0.get("estudo"))
    ok("painel guardou etapas", l0.get("estudo",[])==exp)
    # formulário de carregar
    pg.click(".pn-head [data-go=upload]"); pg.wait_for_selector("#uPillHost .upg-hit")
    open(TMP+"/v11.html","w",encoding="utf-8").write("<!doctype html><html><head><title>Economia — Juros v11</title></head><body><h1>Juros</h1><p>taxa de juro</p></body></html>")
    pg.set_input_files("#pnFile",TMP+"/v11.html"); pg.wait_for_timeout(500)
    pg.click("#uEt .etb[data-e=p]"); pg.click("#uEt .etb[data-e=s]"); pg.wait_for_timeout(200)
    pg.screenshot(path="u/v11_panel_upload.png")
    pg.click("#uGo"); pg.wait_for_timeout(2500)
    new=[l for c in json.loads(g.head()["links.json"])["categorias"] for l in c["links"] if "Juros" in l["nome"]]
    ok("carregar guarda etapas", bool(new) and new[0].get("estudo")==["p","s"])
    print("painel errs",errs); ok("painel sem erros", not errs)
    b.close()
print("FAILS:",[k for k,v in R.items() if not v])
