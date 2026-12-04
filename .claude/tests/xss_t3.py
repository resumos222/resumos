import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
import json
P='<img src=x onerror="window.__pwn=1">'
lj=json.loads(g.head()["links.json"])
c=lj["categorias"][0]
c["nome"]="MAT"+P
c["links"].insert(0,{"nome":"Nome"+P,"url":"https://resumos.eu/x/\"><img src=x onerror=window.__pwn=2>"})
c["links"].insert(0,{"nome":"JS link","url":"javascript:window.__pwn=3"})
lj["contador"]='resumos"><img src=x onerror=window.__pwn=4>'
g.head()["links.json"]=json.dumps(lj).encode()
g.head()["privado/lista.json"]=json.dumps(menc(json.dumps([{"id":"abc","nome":"Priv"+P},{"id":"dr1","nome":"Draft"+P,"cat":"FIL"+P,"rascunho":{"slug":"x\"><img src=x onerror=window.__pwn=9>","novo":True}}]))).encode()
g.head()["busca.json"]=json.dumps({"v":1,"r":[{"u":"javascript:window.__pwn=7","n":"Busca"+P,"c":"MAT"+P,"t":"pdf\"><img src=x onerror=window.__pwn=8>","s":[["H"+P,"texto zebrina "+P]]}]}).encode()
g.deploy()
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":1200,"height":900},service_workers="block")
    ctx.route("**/*",lambda r: r.fulfill(status=200,body="") if "goatcounter" in r.request.url else g.handle(r))
    pg=ctx.new_page(); dl=[]; pg.on("dialog",lambda d:(dl.append(d.message),d.dismiss())); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:80]))
    pg.goto("https://resumos.eu/"); pg.wait_for_selector(".box"); pg.wait_for_timeout(800)
    print("home pwn:",pg.evaluate("window.__pwn"))
    hrefs=pg.evaluate("[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')).filter(h=>h&&/javascript|pwn/i.test(h))")
    print("links perigosos:",hrefs)
    pg.goto("https://resumos.eu/?q=%3Cimg%20src%3Dx%20onerror%3Dwindow.__pwn%3D5%3E"); pg.wait_for_timeout(800); print("search pwn:",pg.evaluate("window.__pwn"))
    pg.goto("https://resumos.eu/"); pg.wait_for_selector("#q"); pg.click("#q"); pg.keyboard.type("nome"); pg.wait_for_timeout(900)
    print("fs results:",pg.locator("#sr .sri").count(),"hrefs:",pg.evaluate("[...document.querySelectorAll('#sr a')].map(a=>a.getAttribute('href'))"),"pwn:",pg.evaluate("window.__pwn"))
    # login + edit view + private list
    pg.goto("https://resumos.eu/"); pg.wait_for_selector(".box")
    pg.click("#admLink"); pg.fill("#pw",PW); pg.click("#modal button.primary"); pg.wait_for_timeout(1000)
    print("depois login pwn:",pg.evaluate("window.__pwn"))
    pg.wait_for_timeout(4000); [ (pg.click(f".pn-side [data-sec={s}]"), pg.wait_for_timeout(900)) for s in ["list","drafts","stats","cal","set","home"] ]; print("painel pwn:",pg.evaluate("window.__pwn"), pg.is_visible("#pn"))
    pg.goto("https://resumos.eu/pdf/?f=../admin"); pg.wait_for_timeout(500); print("pdf traversal ->",pg.url)
    pg.goto("https://resumos.eu/privado/?r=../../admin"); pg.wait_for_timeout(500); print("privado traversal ->",pg.url)
    print("dialogs",dl,"errs",errs); b.close()
