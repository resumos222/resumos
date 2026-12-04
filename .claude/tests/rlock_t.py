import os, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
# Entrada no painel: o «R» abre como um cadeado (haste parada, barriga e perna rodam)
R={}
def ok(k,v): R[k]=v; print(("PASS " if v else "FAIL ")+k)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":1200,"height":800},service_workers="block",device_scale_factor=2)
    ctx.route("**/*",lambda r: r.fulfill(status=200,body="{}") if "goatcounter" in r.request.url else g.handle(r))
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:150]))
    pg.goto("https://resumos.eu/"); pg.wait_for_selector("#admLink"); pg.evaluate("scrollTo(0,1e6)")
    pg.click("#admLink"); pg.fill("#pw",PW); pg.click("#modal button.primary")
    pg.wait_for_selector(".pn-intro-lk")
    for t in (450,650,800,950,1100,1300):
        pg.wait_for_timeout(t - (getattr(pg,"_t",0))); pg._t=t
        bb=pg.eval_on_selector(".pn-intro-lk","e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}") if pg.locator(".pn-intro-lk").count() else None
        if bb: pg.screenshot(path=f"u/rlock_{t}.png",clip={"x":bb[0]-30,"y":bb[1]-30,"width":bb[2]+60,"height":bb[3]+60})
    pg.wait_for_selector("#pn:not(.pn-pre)"); pg.wait_for_timeout(1500)
    pg.screenshot(path="u/rlock_side.png",clip={"x":0,"y":0,"width":120,"height":120})
    # o R em grande: fechado e aberto
    pg.evaluate("""()=>{const o=document.querySelector('#pnLogo svg').outerHTML, c=o.replace(/ transform="[^"]*"/,'');
      const d=document.createElement('div'); d.id='rbig'; d.style.cssText='position:fixed;left:300px;top:200px;z-index:99;display:flex;gap:40px;padding:40px;background:#111112;color:#f5f5f7';
      d.innerHTML=c.replace('<svg','<svg width="200" height="200"')+o.replace('<svg','<svg width="200" height="200" style="overflow:visible"'); document.body.append(d);}""")
    pg.locator("#rbig").screenshot(path="u/rlock_big.png")
    ok("sem erros", not errs); print(errs)
    b.close()
print("FAILS:",[k for k,v in R.items() if not v])
