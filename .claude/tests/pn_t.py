import json, sys, os, time, re
sys.path.insert(0,".")
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
import random
random.seed(3)
COUNTS={}
def gc(route):
    u=route.request.url
    # o painel tem de mandar sempre start e end (o end muda para fugir à cache do GoatCounter); start=2020-01-01 = desde sempre
    m=re.search(r"/counter/(.+?)\.json\?start=(\d{4}-\d\d-\d\d)&end=\d{4}-\d\d-\d\d$",u)
    if not m: return route.fulfill(status=500,body="sem start/end")
    p=m.group(1); s=m.group(2)!="2020-01-01"
    if p=="TOTAL": n=1873 if not s else 412
    else:
        k=p; COUNTS.setdefault(k,random.randint(0,260)); n=COUNTS[k]//(3 if s else 1)
    route.fulfill(body=json.dumps({"count":f"{n:,}".replace(","," "),"count_unique":"x"}),content_type="application/json",headers={"access-control-allow-origin":"*"})
SLOW=float(os.environ.get("SLOW","0"))
def route(r):
    u=r.request.url
    if "goatcounter.com/counter" in u: return gc(r)
    if "api.github.com" in u and r.request.method=="POST" and "blobs" in u and SLOW: time.sleep(SLOW)
    return g.handle(r)
# links.json precisa do contador
lj=json.loads(g.head()["links.json"]); lj["contador"]="resumos"; g.head()["links.json"]=json.dumps(lj).encode(); g.deploy()
R={}
def ok(k,v): R[k]=v; print(("PASS " if v else "FAIL ")+k)
mode=sys.argv[1] if len(sys.argv)>1 else "all"
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,vp,mob in ([("desk",{"width":1440,"height":900},False),("mob",{"width":390,"height":844},True)]):
        rec={"record_video_dir":"u/vid_"+name,"record_video_size":vp} if mode=="video" else {}
        ctx=b.new_context(viewport=vp,is_mobile=mob,has_touch=mob,service_workers="block",device_scale_factor=2 if mode!="video" else 1,**rec)
        ctx.route("**/*",route); pg=ctx.new_page()
        errs=[]; pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" and "ERR_FAILED" not in m.text and "Failed to load" not in m.text else None)
        pg.goto("https://resumos.eu/"); pg.wait_for_selector("#admLink")
        pg.evaluate("scrollTo(0,1e6)"); pg.wait_for_timeout(300)
        pg.click("#admLink"); pg.fill("#pw",PW); pg.check("#rem"); pg.click("#modal button.primary")
        pg.wait_for_timeout(1300); pg.screenshot(path=f"u/pn_{name}_intro.png")
        pg.wait_for_selector("#pn:not(.pn-pre)"); pg.wait_for_timeout(2600)
        ok(f"{name} panel open", pg.is_visible("#pn"))
        pg.screenshot(path=f"u/pn_{name}_home.png")
        if mob: pg.screenshot(path=f"u/pn_{name}_homefull.png",full_page=False); pg.eval_on_selector("#pnMain","e=>e.scrollTo(0,700)"); pg.wait_for_timeout(400); pg.screenshot(path=f"u/pn_{name}_home2.png"); pg.eval_on_selector("#pnMain","e=>e.scrollTo(0,1500)"); pg.wait_for_timeout(400); pg.screenshot(path=f"u/pn_{name}_home3.png"); pg.eval_on_selector("#pnMain","e=>e.scrollTo(0,0)")
        ok(f"{name} views total", "1873" in (pg.get_attribute("#pnStats [aria-label]","aria-label") or "").replace(" ","").replace("\u202f","").replace("\u00a0",""))
        ok(f"{name} bars", pg.locator(".cbar").count()>3)
        # calendário: adicionar teste
        pg.locator("#pnCal [data-ca]").click(); pg.wait_for_selector("#tfD")
        d=time.strftime("%Y-%m-")+"%02d"%min(28,int(time.strftime("%d"))+5)
        pg.select_option("#tfD",index=0); pg.fill("#tfDt",d); pg.fill("#tfN","Trigonometria"); pg.click("#tfS"); pg.wait_for_timeout(1500)
        ok(f"{name} test saved", "Trigonometria" in pg.inner_text("#pnCal") and "privado/testes.json" in g.head())
        pg.screenshot(path=f"u/pn_{name}_cal.png")
        # lista: mudar nome
        nm=pg.locator("#pnList .ls-row .nm").first; nm.fill("Nome novo "+name); pg.wait_for_timeout(300)
        ok(f"{name} save bar shows", pg.is_visible("#pnSave.on"))
        pg.click("#pnSave [data-go=save]"); pg.wait_for_timeout(1500)
        ok(f"{name} saved name", ("Nome novo "+name).encode() in g.head()["links.json"] and not pg.is_visible("#pnSave.on"))
        # upload
        pg.click(".pn-head [data-go=upload]"); pg.wait_for_selector("#uPillHost .upg-hit")
        open(TMP+"/novo.html","w",encoding="utf-8").write(f"<!doctype html><html><head><title>Economia — Inflação teste {name}</title></head><body><h1>x</h1></body></html>")
        pg.set_input_files("#pnFile",TMP+"/novo.html"); pg.wait_for_timeout(500)
        pg.screenshot(path=f"u/pn_{name}_upsheet.png")
        pg.click("#uGo"); pg.wait_for_timeout(500 if not SLOW else 1200); pg.screenshot(path=f"u/pn_{name}_upprog.png")
        pg.wait_for_selector(".upg[data-s=done]",timeout=15000); pg.wait_for_timeout(300); pg.screenshot(path=f"u/pn_{name}_updone.png")
        ok(f"{name} upload committed", any("inflacao-teste" in k for k in g.head()))
        pg.wait_for_timeout(1700)
        for s in ["list","cal","set"]:
            if mob: pg.click(f".pn-side [data-sec={s}]")
            else: pg.click(f".pn-side [data-sec={s}]")
            pg.wait_for_timeout(1300); pg.screenshot(path=f"u/pn_{name}_{s}.png")
        pg.click(".pn-side [data-sec=home]"); pg.wait_for_timeout(1000)
        pg.click(".pn-head [data-go=site]"); pg.wait_for_timeout(800)
        ok(f"{name} back to site keeps session", not pg.is_visible("#pn") and pg.evaluate("!!localStorage.getItem('go-token')"))
        # reabrir pelo link
        pg.click("#admLink"); pg.wait_for_timeout(3500); ok(f"{name} reopen direct", pg.is_visible("#pn") and not pg.is_visible("#pw"))
        pg.go_back(); pg.wait_for_timeout(600); ok(f"{name} back button closes", not pg.is_visible("#pn"))
        print(name,"errors:",errs[:8])
        ctx.close()
    b.close()
print("FAILS:",[k for k,v in R.items() if not v])
