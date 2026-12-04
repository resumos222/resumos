import os, sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
import json
g.head()["busca.json"]=b'{"v":1,"r":[]}'; g.deploy()
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":1300,"height":900},service_workers="block")
    ctx.route("**/*",lambda r: r.fulfill(status=200,body="{}") if "goatcounter" in r.request.url else g.handle(r))
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:120]))
    pg.goto("https://resumos.eu/"); pg.wait_for_selector("#admLink"); pg.click("#admLink"); pg.fill("#pw",PW); pg.click("#modal button.primary")
    pg.wait_for_selector("#pn:not(.pn-pre)"); pg.wait_for_timeout(2500)
    pg.click(".pn-side [data-sec=set]"); pg.wait_for_timeout(800); pg.click("[data-go=reindex]")
    for i in range(60):
        pg.wait_for_timeout(1000)
        if "na pesquisa" in pg.inner_text("#rxMsg"): break
    print(pg.inner_text("#rxMsg")); j=json.loads(g.head()["busca.json"]); print(len(j["r"]), sum(len(e["s"]) for e in j["r"]))
    # o painel e o .claude/tools/busca.py têm de dar o mesmo índice
    sys.path.insert(0, os.path.join("..", "tools")); import busca
    same=sum(1 for e in j["r"] if e["t"]=="html" and e["s"]==busca.extract(g.head()[e["u"].strip("/")+"/index.html"].decode("utf-8")))
    print("igual ao busca.py:", same, "de", sum(1 for e in j["r"] if e["t"]=="html"))
    print("autoaprovisionamento:", sum(json.dumps(e["s"],ensure_ascii=False).count("autoaprovisionamento") for e in j["r"]))
    pg.screenshot(path="u/rx.png"); print("errs",errs); b.close()
