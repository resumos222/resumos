# gera busca.json (índice de pesquisa dentro dos resumos) — mesmo algoritmo que o painel usa ao publicar
import json, re, sys
from html.parser import HTMLParser
SKIP = {"script", "style", "noscript", "svg", "template", "head", "button", "select", "option", "textarea"}
HEAD = {"h1", "h2", "h3", "h4"}
BLOCK = {"br", "p", "li", "div", "tr", "td", "th", "section", "article", "ul", "ol", "table", "dd", "dt", "blockquote", "summary"}
STR = re.compile(r'"((?:[^"\\\n]|\\.){25,400})"|\'((?:[^\'\\\n]|\\.){25,400})\'|`([^`]{25,400})`')
class P(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.skip = 0; s.secs = [["", ""]]; s.inh = False; s.h = ""; s.inscript = False; s.js = []
    def handle_starttag(s, t, a):
        if t == "script": s.inscript = True
        if t in SKIP: s.skip += 1
        elif s.skip: return
        elif t in HEAD: s.inh = True; s.h = ""
        elif t in BLOCK:
            if s.inh: s.h += " "
            else: s.secs[-1][1] += " "
    def handle_endtag(s, t):
        if t == "script": s.inscript = False
        if t in SKIP: s.skip = max(0, s.skip - 1)
        elif t in HEAD and s.inh:
            s.inh = False; h = re.sub(r"\s+", " ", s.h).strip()
            if h: s.secs.append([h, ""])
    def handle_data(s, d):
        if s.inscript: s.js.append(d); return
        if s.skip: return
        if s.inh: s.h += d
        else: s.secs[-1][1] += d
def clean_js(txt):
    out = []
    for m in STR.finditer(txt):
        v = next(g for g in m.groups() if g is not None)
        if "<" in v and ">" in v: v = re.sub(r"<[^>]+>", " ", v)
        v = v.replace("\\n", " ").replace('\\"', '"').replace("\\'", "'")
        if len(re.findall(r"[A-Za-zÀ-ÿ]{3,}", v)) >= 4 and not re.search(r"(function|=>|document\.|localStorage|querySelector|\{|\}|;)", v):
            out.append(v.strip())
    return out
def extract(src):
    p = P(); p.feed(src)
    out, parent = [], ""
    for h, t in p.secs:
        t = re.sub(r"\s+", " ", t).strip()
        if len(h) >= 4: parent = h
        elif h and parent: h = parent + " · " + h
        if len(t) < 3 and not h: continue
        out.append([h[:120], t[:1500]])
    js = clean_js(" ".join(p.js))
    if js:
        seen, txt = set(), []
        for v in js:
            if v not in seen: seen.add(v); txt.append(v)
        blob = " · ".join(txt)
        for i in range(0, min(len(blob), 6000), 1500): out.append(["Perguntas e exercícios", blob[i:i + 1500]])
    return out[:70]
if __name__ == "__main__":
    site = sys.argv[1]
    d = json.load(open(f"{site}/links.json", encoding="utf-8"))
    idx = []
    for c in d["categorias"]:
        for l in c["links"]:
            m = re.match(r"https://resumos\.eu/([a-z0-9-]+)/", l["url"])
            if not m: continue
            src = open(f"{site}/{m.group(1)}/index.html", encoding="utf-8").read()
            idx.append({"u": "/" + m.group(1) + "/", "n": l["nome"], "c": c["nome"], "t": "html", "s": extract(src)})
    s = json.dumps({"v": 1, "r": idx}, ensure_ascii=False, separators=(",", ":"))
    open(f"{site}/busca.json", "w", encoding="utf-8").write(s + "\n")
    print(len(s), sum(len(e["s"]) for e in idx))
