import os, json, re, subprocess, datetime
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
# Estatísticas do painel quando o GoatCounter falha: compara a versão publicada (v1.0.1) com a atual.
# Cenários: tudo bloqueado (bloqueador de anúncios), só o total falha, um dia falha, o total fica pendurado.
R={}
def ok(k,v): R[k]=v; print(("PASS " if v else "FAIL ")+k)
OLD=subprocess.run(["git","show","033bf7b:painel.js"],capture_output=True,cwd="../..").stdout
lj=json.loads(g.head()["links.json"]); lj["contador"]="resumos"; g.head()["links.json"]=json.dumps(lj).encode(); g.deploy()
bad_day=(datetime.date.today()-datetime.timedelta(days=10)).isoformat()
def is_total(u): return "/counter/TOTAL.json" in u and ("start=" not in u or "start=2020-01-01" in u)
SCEN={
  "normal":   lambda u: None,
  "bloqueado":lambda u: "abort",
  "total":    lambda u: 500 if is_total(u) else None,
  "um dia":   lambda u: 500 if f"TOTAL.json?start={bad_day}" in u else None,
  "pendurado":lambda u: "hang" if is_total(u) else None,
}
def answer(r,u):
    m=re.search(r"/counter/(.+?)\.json(?:\?start=(\d{4}-\d\d-\d\d))?",u); p,s=m.group(1),m.group(2)
    if s=="2020-01-01": s=None
    if p=="TOTAL": n=500 if not s else max(0,(datetime.date.today()-datetime.date.fromisoformat(s)).days)*7+5
    else: n=(len(p)*13)%90 if not s else (len(p)*5)%40
    r.fulfill(body=json.dumps({"count":str(n)}),content_type="application/json",headers={"access-control-allow-origin":"*"})
with sync_playwright() as p:
    b=p.chromium.launch()
    for ver in ("v1.0.1","v1.1.0"):
        for sc,f in SCEN.items():
            ctx=b.new_context(viewport={"width":1440,"height":900},service_workers="block")
            def route(r,_req=None,f=f):
                u=r.request.url
                if "goatcounter.com/counter" in u:
                    a=f(u)
                    if a=="abort": return r.abort()
                    if a=="hang": return
                    if a: return r.fulfill(status=a,body="erro",headers={"access-control-allow-origin":"*"})
                    return answer(r,u)
                if ver=="v1.0.1" and "/painel.js" in u: return r.fulfill(body=OLD,content_type="application/javascript")
                return g.handle(r)
            ctx.route("**/*",route); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:120]))
            pg.goto("https://resumos.eu/"); pg.wait_for_selector("#admLink"); pg.evaluate("scrollTo(0,1e6)")
            pg.click("#admLink"); pg.fill("#pw",PW); pg.click("#modal button.primary"); pg.wait_for_selector("#pn:not(.pn-pre)")
            pg.wait_for_timeout(12500 if sc=="pendurado" else 3000)
            home=" ".join(pg.inner_text("#pnStats").split())
            chart=pg.locator("#pnChart .cbar").count(); lbl=(pg.get_attribute("#pnStats [aria-label]","aria-label") or "").replace(" ","").replace(" ","") if pg.locator("#pnStats [aria-label]").count() else ""
            pg.click(".pn-nav[data-sec=stats]"); pg.wait_for_timeout(12500 if sc=="pendurado" else 3500)
            st=" ".join(pg.inner_text("#pnStatsTab").split())
            days=pg.locator("#pnStatsTab .sx-d").count(); disc=pg.locator("#pnStatsTab .sx-dr").count()
            tag=f"{ver} {sc}"
            print(f"\n[{tag}] painel: {home[:110]!r} | gráfico {chart} barras\n   estatísticas: {st[:150]!r}\n   dias {days} · disciplinas {disc} · erros {errs}")
            if ver=="v1.1.0":
                shot=re.sub(r"\W","_",sc); pg.screenshot(path=f"u/gcfail_{shot}.png")
                if sc=="bloqueado": ok(f"{tag}: explica o bloqueio e oferece tentar outra vez", "bloqueador" in st and pg.locator("[data-vretry]").count()>0)
                elif sc=="pendurado": ok(f"{tag}: não fica «A contar» para sempre", "A contar" not in st and days==30 and chart>0)
                else: ok(f"{tag}: mostra o resto", days==30 and disc>0 and chart>0)
                if sc in ("total","um dia","pendurado"): ok(f"{tag}: avisa que faltam números", "Alguns números não chegaram" in st)
                if sc=="normal": ok(f"{tag}: total 500 e sem aviso", lbl=="500" and "não chegaram" not in st)
                ok(f"{tag}: sem erros JS", not errs)
            ctx.close()
    b.close()
print("FAILS:",[k for k,v in R.items() if not v])
