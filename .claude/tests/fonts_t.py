import os, json, re
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"adm_base.py"),encoding="utf-8").read())
# Privacidade: nenhuma fonte vem do Google (a Inter está em /fonts) e nenhuma página pede nada a outros servidores
# além do contador (GoatCounter). O leitor de Office (doc/) usa o Office Online de propósito.
R={}
def ok(k,v): R[k]=v; print(("PASS " if v else "FAIL ")+k)
FONTS=["economia-formulas","economia-pib","economia-contabilidade","economia-multiplas","economia-teste-modelo","geografia-pac-subsolo","matematica-trigonometria"]
lj=json.loads(g.head()["links.json"])
pages=[""]+[re.match(r"https://resumos\.eu/([^#]*)",l["url"]).group(1) for c in lj["categorias"] for l in c["links"]]+["media/","privacidade/","pdf/","404.html"]
ext={}
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":1200,"height":900},service_workers="block")
    def route(r):
        u=r.request.url
        if not u.startswith("https://resumos.eu/") and not u.startswith("data:"):
            ext.setdefault(cur[0],set()).add(re.sub(r"^(https?://[^/]+).*",r"\1",u))
            return r.fulfill(status=200,body="{}") if "goatcounter" in u else r.abort()
        return g.handle(r)
    cur=[""]; ctx.route("**/*",route); pg=ctx.new_page()
    for pth in pages:
        cur[0]=pth; pg.goto("https://resumos.eu/"+pth); pg.wait_for_timeout(700)
        if pth.strip("/") in FONTS:   # usavam o Google Fonts; o tema impõe a Inter (alojada em /fonts)
            ok(f"{pth} letra Inter", pg.evaluate("getComputedStyle(document.body).fontFamily.startsWith('Inter')"))
    b.close()
for k,v in ext.items():
    v={x for x in v if "goatcounter" not in x}
    ok(f"/{k} sem pedidos externos {sorted(v)}", not v)
ok("todas as páginas verificadas", len(pages)>20)
print("FAILS:",[k for k,v in R.items() if not v])
