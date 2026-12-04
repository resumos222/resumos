import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
import json
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":1200,"height":900},service_workers="block")
    ctx.route("**/*",lambda r: r.fulfill(status=200,body="{}") if "goatcounter" in r.request.url else g.handle(r))
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:120]))
    pg.goto("https://resumos.eu/"); pg.wait_for_selector("#admLink"); pg.click("#admLink"); pg.fill("#pw",PW); pg.click("#modal button.primary")
    pg.wait_for_selector("#pn:not(.pn-pre)"); pg.wait_for_timeout(2500)
    pg.click(".pn-side [data-sec=set]"); pg.wait_for_timeout(800)
    pg.click("[data-go=classic]"); pg.wait_for_timeout(1500)
    print("editing:",pg.evaluate("document.body.classList.contains('editing')"), "inputs:",pg.locator("#app input").count(), "fs visible:", pg.is_visible("#fsBtn"))
    pg.locator("#app input.e").nth(2).fill("Titulo editado"); pg.wait_for_timeout(200)
    btn=pg.locator("#app button", has_text="Guardar").first; btn.click(); pg.wait_for_timeout(2000)
    print("saved:", b"Titulo editado" in g.head()["links.json"], "busca still:", "busca.json" in g.head())
    pg.screenshot(path="u/ed.png"); print("errs",errs); b.close()
