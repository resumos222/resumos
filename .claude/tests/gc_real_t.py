# Diagnóstico: painel local (GitHub falso) contra o GoatCounter verdadeiro (só leitura). Total tem de bater com os 30 dias.
import json, os, re
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
REQ=[]
def route(r):
    u=r.request.url
    if "goatcounter.com" in u: REQ.append(u); return r.continue_()
    return g.handle(r)
lj=json.loads(g.head()["links.json"]); lj["contador"]="resumos"; g.head()["links.json"]=json.dumps(lj).encode(); g.deploy()
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":1440,"height":900},service_workers="block"); ctx.route("**/*",route); pg=ctx.new_page()
    errs=[]; pg.on("pageerror",lambda e: errs.append("PAGEERR "+str(e))); pg.on("console",lambda m: errs.append(m.type+" "+m.text) if m.type in("error","warning") else None)
    resp=[]; pg.on("response",lambda r: resp.append((r.status,r.url)) if "goatcounter" in r.url else None)
    pg.goto("https://resumos.eu/"); pg.wait_for_selector("#admLink"); pg.evaluate("scrollTo(0,1e6)")
    pg.click("#admLink"); pg.fill("#pw",PW); pg.click("#modal button.primary")
    pg.wait_for_selector("#pn:not(.pn-pre)"); pg.wait_for_timeout(9000)
    print("stats:", pg.inner_text("#pnStats")[:300])
    print("label:", pg.get_attribute("#pnStats [aria-label]","aria-label"))
    print("reqs:", len(REQ), "statuses:", sorted({s for s,_ in resp}))
    print("errs:", errs[:10])
    pg.screenshot(path="u/gcreal_home.png")
    pg.click(".pn-nav[data-sec=stats]")
    pg.wait_for_timeout(12000)
    print("statsTab:", " | ".join(pg.inner_text("#pnStatsTab")[:700].splitlines()))
    print("reqs total:", len(REQ), "statuses:", sorted({s for s,_ in resp}))
    pg.screenshot(path="u/gcreal_stats.png"); b.close()
