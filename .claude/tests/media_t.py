import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
# Calculadora de nota final: tabela no computador, cartões no telemóvel (sem scroll para o lado)
R={}
def ok(k,v): R[k]=v; print(("PASS " if v else "FAIL ")+k)
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,vp,mob in [("desk",{"width":1440,"height":900},False),("mob",{"width":390,"height":844},True),("mob320",{"width":320,"height":640},True)]:
        ctx=b.new_context(viewport=vp,is_mobile=mob,has_touch=mob,service_workers="block",device_scale_factor=2)
        ctx.route("**/*",lambda r: r.fulfill(status=200,body="{}") if "goatcounter" in r.request.url else g.handle(r))
        pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:150])); pg.on("dialog",lambda d:d.accept())
        pg.goto("https://resumos.eu/media/"); pg.wait_for_timeout(600)
        box="#cards" if mob else "#tbody"
        ok(f"{name} layout", pg.locator("#cards .cd").count()==7 if mob else (pg.locator("#tbody tr[data-i]").count()==7 and pg.locator("#cards .cd").count()==0))
        first=pg.locator(f"{box} [data-i]").first
        for j,v in enumerate(["15","16","17"]): first.locator(f'input[data-k=t][data-j="{j}"]').fill(v)
        first.locator("input[data-k=x]").fill("18"); pg.wait_for_timeout(200)
        fin=first.locator('[data-o="f"] .fin').inner_text()
        ok(f"{name} final 17 (16*0,6+18*0,4=16,8)", fin=="17")
        sw=pg.evaluate("document.scrollingElement.scrollWidth"); iw=pg.evaluate("innerWidth")
        ok(f"{name} no horizontal page scroll ({sw}<={iw})", sw<=iw)
        pg.screenshot(path=f"u/media_{name}_top.png")
        if mob:
            ok(f"{name} cards fit", pg.evaluate("[...document.querySelectorAll('#cards .cd')].every(c=>c.scrollWidth<=c.clientWidth+1)"))
            pg.click("#addT"); pg.wait_for_timeout(200)
            ok(f"{name} add test column", pg.locator("#cards .cd").first.locator("input[data-k=t]").count()==4)
            pg.click("#rmT"); pg.wait_for_timeout(200)
            pg.reload(); pg.wait_for_timeout(500)
            ok(f"{name} saved after reload", pg.locator('#cards [data-i="0"] input[data-k=x]').input_value()=="18")
        pg.screenshot(path=f"u/media_{name}.png", full_page=True)
        ok(f"{name} no js errors", not errs); print(errs[:3])
        ctx.close()
    b.close()
print("FAILS:",[k for k,v in R.items() if not v])
