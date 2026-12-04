# gera busca.json (índice de pesquisa dentro dos resumos) — mesmo algoritmo que o painel usa ao publicar
# (painel.js: sectionsHTML). Se mudares um, muda o outro.
#
# 1. HTML da página: secções pelos títulos h1–h4.
# 2. Strings do JavaScript (muitos resumos são "apps" e a matéria vive aí):
#    - strings com HTML são tratadas como HTML (títulos + texto); o título da secção é o da lição
#      (a última string curta com chave t/title/titulo/nome/name);
#    - as outras (perguntas, opções, explicações) vão para «Perguntas e exercícios».
# 3. Secções longas são divididas em pedaços de 1500 caracteres (não cortadas); teto de ~80 KB por resumo.
import json, re, sys
from html.parser import HTMLParser
SKIP = {"script", "style", "noscript", "svg", "template", "head", "button", "select", "option", "textarea"}
HEAD = {"h1", "h2", "h3", "h4"}
BLOCK = {"br", "p", "li", "div", "tr", "td", "th", "section", "article", "ul", "ol", "table", "dd", "dt", "blockquote", "summary"}
CHUNK, CAP, TITLE_NEAR = 1500, 80000, 2000
TITLE_KEYS = {"t", "title", "titulo", "nome", "name"}
CODE = re.compile(r"\bfunction\b|=>|document\.|localStorage|querySelector|getElementById|innerHTML|\$\{")
CSS = re.compile(r"[a-z-]+:\s*[^;:]+;|\d+px\b")
TAG = re.compile(r"<[a-zA-Z/!][^>]*>")
WORD = re.compile(r"[A-Za-zÀ-ÿ]{3,}")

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
        if t == "script": s.inscript = False; s.js.append(" ")
        if t in SKIP: s.skip = max(0, s.skip - 1)
        elif s.skip: return
        elif t in HEAD and s.inh:
            s.inh = False; h = re.sub(r"\s+", " ", s.h).strip()
            if h: s.secs.append([h, ""])
        elif t in BLOCK:
            if s.inh: s.h += " "
            else: s.secs[-1][1] += " "
    def handle_data(s, d):
        if s.inscript: s.js.append(d); return
        if s.skip: return
        if s.inh: s.h += d
        else: s.secs[-1][1] += d

def html_secs(src):
    p = P(); p.feed(src); p.close()
    return [[re.sub(r"\s+", " ", h).strip(), re.sub(r"\s+", " ", t).strip()] for h, t in p.secs], "".join(p.js)

def js_strings(js):
    """Strings literais do JavaScript: [(posição, chave antes da string, valor, é template com etiqueta)].
    Nos templates, as expressões ${...} são saltadas (as strings lá dentro também entram)."""
    out, n = [], len(js)
    def key_at(i):
        m = re.search(r"([A-Za-z_$][\w$]*)\s*:\s*$", js[max(0, i - 40):i])
        return m.group(1) if m else ""
    def read_quoted(i, q):            # js[i] == q; devolve (valor, fim) ou (None, i+1) se a linha acabar
        j, buf = i + 1, []
        while j < n:
            c = js[j]
            if c == "\\" and j + 1 < n: buf.append(js[j:j + 2]); j += 2; continue
            if c == "\n": return None, i + 1
            if c == q: return "".join(buf), j + 1
            buf.append(c); j += 1
        return None, i + 1
    def read_template(i):             # js[i] == "`"
        j, buf = i + 1, []
        while j < n:
            c = js[j]
            if c == "\\" and j + 1 < n: buf.append(js[j:j + 2]); j += 2; continue
            if c == "`": return "".join(buf), j + 1
            if c == "$" and j + 1 < n and js[j + 1] == "{":
                j = scan(j + 2, True); buf.append(" "); continue
            buf.append(c); j += 1
        return "".join(buf), n
    def scan(i, inexpr):
        depth = 0
        while i < n:
            c = js[i]
            if c == "/" and i + 1 < n and js[i + 1] == "/":
                k = js.find("\n", i); i = n if k < 0 else k; continue
            if c == "/" and i + 1 < n and js[i + 1] == "*":
                k = js.find("*/", i + 2); i = n if k < 0 else k + 2; continue
            if c in "'\"":
                v, e = read_quoted(i, c)
                if v is not None: out.append((i, key_at(i), v, False))
                i = e; continue
            if c == "`":
                tagged = i > 0 and re.match(r"[\w$]", js[i - 1]) is not None
                k = key_at(i); v, e = read_template(i)
                out.append((i, k, v, tagged)); i = e; continue
            if inexpr:
                if c == "{": depth += 1
                elif c == "}":
                    if depth == 0: return i + 1
                    depth -= 1
            i += 1
        return i
    scan(0, False)
    return out

def unesc(v):
    return re.sub(r"\\(.)", lambda m: " " if m.group(1) in "ntr" else m.group(1), v)

# comprimentos como no JavaScript (UTF-16), para cortar nos mesmos sítios que o painel
def u16(t): return len(t.encode("utf-16-le")) // 2
def cut16(t, n):                      # índice (em caracteres Python) onde acabam n unidades UTF-16
    k = 0
    for i, ch in enumerate(t):
        k += 2 if ord(ch) > 0xFFFF else 1
        if k > n: return i
    return len(t)

def chunks(t, n=CHUNK):
    out = []
    while u16(t) > n:
        m = cut16(t, n)
        k = t.rfind(" ", 0, m)
        if u16(t[:k]) < n // 2 if k >= 0 else True: k = m
        out.append(t[:k]); t = t[k:].lstrip()
    out.append(t)
    return out

def extract(src):
    base, js = html_secs(src)
    secs, parent = [], ""
    for h, t in base:
        if len(h) >= 4: parent = h
        elif h and parent: h = parent + " · " + h
        if len(t) < 3 and not h: continue
        secs.append([h, t])
    title, tpos, inner, qs = "", -1, [], []
    for pos, k, v, tagged in js_strings(js):
        if not tagged: v = unesc(v)
        v = v.strip()
        if TAG.search(v):
            ttl = title if pos - tpos <= TITLE_NEAR else ""     # o título só vale para a matéria logo a seguir
            for h, t in html_secs(v)[0]:
                if len(WORD.findall(t)) < 6 or CODE.search(t) or CSS.search(t): continue
                h = (ttl + " · " + h if ttl and h and h != ttl else h or ttl)
                inner.append([h, t])
        else:
            v = re.sub(r"\s+", " ", v)
            if k in TITLE_KEYS and 3 <= len(v) <= 120: title, tpos = v, pos
            if len(v) >= 25 and len(WORD.findall(v)) >= 4 and not CODE.search(v) and not CSS.search(v): qs.append(v)
    seen, uq = set(), []
    for v in qs:
        if v not in seen: seen.add(v); uq.append(v)
    if uq: inner.append(["Perguntas e exercícios", " · ".join(uq)])
    out, seen, size = [], set(), 0
    for h, t in secs + inner:
        h = h[:cut16(h, 120)]
        for c in chunks(t):
            if not c and not h: continue
            if c and c in seen: continue
            seen.add(c)
            if size + u16(h) + u16(c) > CAP: return out
            size += u16(h) + u16(c); out.append([h, c])
    return out

if __name__ == "__main__":
    site = sys.argv[1]
    d = json.load(open(f"{site}/links.json", encoding="utf-8"))
    idx = []
    # PDFs/Office não são lidos aqui (o painel indexa-os ao publicar): mantêm-se as entradas antigas
    try: old = [e for e in json.load(open(f"{site}/busca.json", encoding="utf-8"))["r"] if e.get("t", "html") != "html"]
    except Exception: old = []
    for c in d["categorias"]:
        for l in c["links"]:
            m = re.match(r"https://resumos\.eu/([a-z0-9-]+)/(?:#.*)?$", l["url"])
            if not m or m.group(1) in {"pdf", "doc", "privado", "media", "privacidade"}: continue
            src = open(f"{site}/{m.group(1)}/index.html", encoding="utf-8").read()
            idx.append({"u": "/" + m.group(1) + "/", "n": l["nome"], "c": c["nome"], "t": "html", "s": extract(src)})
    live = {l["url"] for c in d["categorias"] for l in c["links"]}
    idx += [e for e in old if "https://resumos.eu" + e["u"] in live]
    s = json.dumps({"v": 1, "r": idx}, ensure_ascii=False, separators=(",", ":"))
    open(f"{site}/busca.json", "w", encoding="utf-8").write(s + "\n")
    print(len(s), sum(len(e["s"]) for e in idx))
