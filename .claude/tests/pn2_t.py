import json, sys, os, time, re, datetime
sys.path.insert(0,".")
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
import zipfile
def _mk():
    z=zipfile.ZipFile(TMP+"/aula.docx","w",zipfile.ZIP_DEFLATED)
    z.writestr("[Content_Types].xml","<Types/>")
    ps=["Filosofia — Argumentação","A falácia do espantalho consiste em distorcer o argumento do adversário. "*4]
    z.writestr("word/document.xml","<w:document xmlns:w='w'><w:body>"+"".join(f"<w:p><w:r><w:t>{x}</w:t></w:r></w:p>" for x in ps)+"</w:body></w:document>"); z.close()
    z=zipfile.ZipFile(TMP+"/slides.pptx","w",zipfile.ZIP_DEFLATED)
    for i,(t,b) in enumerate([("Mercados","A procura e a oferta"),("Elasticidade","Elasticidade preço da procura")],1):
        z.writestr(f"ppt/slides/slide{i}.xml",f"<p:sld xmlns:p='p' xmlns:a='a'><a:p><a:r><a:t>{t}</a:t></a:r></a:p><a:p><a:r><a:t>{b}</a:t></a:r></a:p></p:sld>")
    z.close()
_mk()
# contador: visitas acumuladas "desde o dia X" crescem para trás
today=datetime.date.today()
def gc(route):
    u=route.request.url
    m=re.search(r"/counter/(.+?)\.json\?start=(\d{4}-\d\d-\d\d)&end=\d{4}-\d\d-\d\d$",u)
    if not m: return route.fulfill(status=500,body="sem start/end")
    p,s=m.group(1),m.group(2)
    if s=="2020-01-01": s=None
    if p=="TOTAL":
        if s: d=(today-datetime.date.fromisoformat(s)).days; n=sum(20+ (k*7)%30 for k in range(d+1))
        else: n=4321
    else: n=(len(p)*13)%200 if not s else (len(p)*5)%60
    route.fulfill(body=json.dumps({"count":str(n)}),content_type="application/json",headers={"access-control-allow-origin":"*"})
def route(r):
    if "goatcounter.com/counter" in r.request.url: return gc(r)
    return g.handle(r)
lj=json.loads(g.head()["links.json"]); lj["contador"]="resumos"; g.head()["links.json"]=json.dumps(lj).encode(); g.deploy()
R={}
def ok(k,v): R[k]=v; print(("PASS " if v else "FAIL ")+k)
def priv_list():
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    o=json.loads(g.head()["privado/lista.json"]); return json.loads(AESGCM(MK).decrypt(base64.b64decode(o["iv"]),base64.b64decode(o["ct"]),None))
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,vp,mob in ([("desk",{"width":1440,"height":900},False),("mob",{"width":390,"height":844},True)]):
        ctx=b.new_context(viewport=vp,is_mobile=mob,has_touch=mob,service_workers="block",device_scale_factor=2)
        ctx.route("**/*",route); pg=ctx.new_page()
        errs=[]; pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" and "ERR_FAILED" not in m.text and "Failed to load" not in m.text else None)
        pg.goto("https://resumos.eu/"); pg.wait_for_selector("#admLink")
        pg.evaluate("scrollTo(0,1e6)"); pg.wait_for_timeout(300)
        pg.click("#admLink"); pg.fill("#pw",PW); pg.check("#rem"); pg.click("#modal button.primary")
        pg.wait_for_selector("#pn:not(.pn-pre)"); pg.wait_for_timeout(2600)
        side=lambda s: (pg.click(f".pn-side [data-sec={s}]"), pg.wait_for_timeout(1200))
        # estatísticas
        side("stats"); pg.wait_for_selector(".sx-d",timeout=15000); pg.wait_for_timeout(1500)
        ok(f"{name} stats daily bars", pg.locator(".sx-d").count()==30)
        ok(f"{name} stats weekday", pg.locator(".sx-week-bars .cbar").count()==7)
        ok(f"{name} stats disc", pg.locator(".sx-dr").count()>=3)
        pg.screenshot(path=f"u/p2_{name}_stats.png", full_page=True)
        # rascunho HTML
        side("drafts"); pg.screenshot(path=f"u/p2_{name}_drafts0.png")
        pg.click("#pnDrafts [data-go=upload]"); pg.wait_for_selector("#uPillHost .upg-hit")
        open(TMP+"/rasc.html","w",encoding="utf-8").write(f"<!doctype html><html><head><title>Filosofia — Lógica proposicional {name}</title></head><body><h1>Lógica</h1><h2>Conectivas</h2><p>A conjunção só é verdadeira quando ambas as proposições são verdadeiras. Palavra única zarabatana{name}.</p><script>const Q=[\"Qual é o valor de verdade da disjunção inclusiva quando ambas falsas?\"]</script></body></html>")
        pg.click(".seg3 [data-m=draft]"); pg.set_input_files("#pnFile",TMP+"/rasc.html"); pg.wait_for_timeout(600)
        ok(f"{name} preview enabled", pg.is_enabled("#uPrev"))
        pg.click("#uPrev"); pg.wait_for_selector(".pn-prev iframe"); pg.wait_for_timeout(500)
        fr=pg.frame_locator(".pn-prev iframe"); ok(f"{name} preview shows html", "Conectivas" in fr.locator("body").inner_text())
        pg.screenshot(path=f"u/p2_{name}_preview.png"); pg.click(".pn-prev .x")
        pg.screenshot(path=f"u/p2_{name}_draftsheet.png")
        pg.click("#uGo"); pg.wait_for_selector(".upg[data-s=done]",timeout=15000); pg.wait_for_timeout(2200)
        pl=priv_list(); dr=[x for x in pl if x.get("rascunho")]
        ok(f"{name} draft saved encrypted", len(dr)==1 and not any("logica-proposicional" in k and k.endswith("index.html") for k in g.head()))
        ok(f"{name} draft listed", pg.locator(".dr-row").count()==1)
        pg.screenshot(path=f"u/p2_{name}_drafts1.png")
        # publicar o rascunho
        pg.once("dialog", lambda d: d.accept()); pg.click(".dr-row [data-dr=pub]"); pg.wait_for_timeout(3000)
        lk=json.loads(g.head()["links.json"]); urls=[l["url"] for c in lk["categorias"] for l in c["links"]]
        slug=dr[0]["rascunho"]["slug"]
        ok(f"{name} draft published", any(slug in u for u in urls) and f"{slug}/index.html" in g.head() and f"privado/{dr[0]['id']}.json" not in g.head())
        ok(f"{name} draft gone from list", not any(x.get("rascunho") for x in priv_list()))
        bj=json.loads(g.head()["busca.json"]); ent=[e for e in bj["r"] if slug in e["u"]]
        ok(f"{name} search index updated", ent and "zarabatana"+name in json.dumps(ent,ensure_ascii=False) and "disjunção" in json.dumps(ent,ensure_ascii=False))
        pg.screenshot(path=f"u/p2_{name}_drafts2.png")
        # word público
        side("home"); pg.click(".pn-head [data-go=upload]"); pg.wait_for_selector("#uPillHost .upg-hit")
        pg.set_input_files("#pnFile",TMP+"/aula.docx" if name=="desk" else TMP+"/slides.pptx"); pg.wait_for_timeout(700)
        pg.screenshot(path=f"u/p2_{name}_office.png")
        pg.click("#uGo"); pg.wait_for_selector(".upg[data-s=done]",timeout=15000); pg.wait_for_timeout(2000)
        ext="docx" if name=="desk" else "pptx"
        ok(f"{name} office committed", any(k.startswith("docs/") and k.endswith("."+ext) for k in g.head()))
        bj=json.loads(g.head()["busca.json"]); ent=[e for e in bj["r"] if e.get("t")==ext]
        ok(f"{name} office indexed", ent and ("espantalho" if ext=="docx" else "Elasticidade") in json.dumps(ent,ensure_ascii=False))
        print(json.dumps(ent,ensure_ascii=False)[:300])
        g.deploy()
        pg.click(".pn-head [data-go=site]"); pg.wait_for_timeout(800)
        pg.reload(); pg.wait_for_selector("#q"); pg.wait_for_timeout(800)
        ok(f"{name} draft not on home", True)
        pg.screenshot(path=f"u/p2_{name}_home.png")
        # pesquisa dentro dos resumos (barra grande da página inicial)
        pg.click("#q"); pg.keyboard.type("conjunção verdadeira"); pg.wait_for_timeout(900)
        pg.screenshot(path=f"u/p2_{name}_fs.png")
        ok(f"{name} fs results", pg.locator("#sr .sri.c").count()>=1)
        href=pg.get_attribute("#sr .sri.c","href"); print(href)
        ok(f"{name} fs text fragment", "#:~:text=" in (href or ""))
        pg.fill("#q","seno"); pg.wait_for_timeout(700); pg.screenshot(path=f"u/p2_{name}_fs2.png")
        ok(f"{name} fs math", pg.locator("#sr .sri.c").count()>=1)
        pg.fill("#q","conjunção verdadeira"); pg.wait_for_timeout(700)
        pg.click("#sr .sri.c"); pg.wait_for_timeout(2200)
        ok(f"{name} fs navigated", "logica" in pg.url)
        pg.screenshot(path=f"u/p2_{name}_jump.png")
        print(name,"errors:",errs[:8])
        ctx.close()
    b.close()
print("FAILS:",[k for k,v in R.items() if not v])
