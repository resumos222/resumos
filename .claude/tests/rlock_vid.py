import os, glob, shutil
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
# grava a entrada no painel (para ver a animação do R)
out="u/rlock_vid"; shutil.rmtree(out,ignore_errors=True)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":900,"height":600},service_workers="block",record_video_dir=out,record_video_size={"width":900,"height":600})
    ctx.route("**/*",lambda r: r.fulfill(status=200,body="{}") if "goatcounter" in r.request.url else g.handle(r))
    pg=ctx.new_page(); pg.goto("https://resumos.eu/"); pg.wait_for_selector("#admLink"); pg.evaluate("scrollTo(0,1e6)")
    pg.click("#admLink"); pg.fill("#pw",PW); pg.click("#modal button.primary")
    pg.wait_for_selector("#pn:not(.pn-pre)"); pg.wait_for_timeout(1800); ctx.close(); b.close()
v=glob.glob(out+"/*.webm")[0]; shutil.move(v,"u/entrada-painel.webm"); print("u/entrada-painel.webm")
