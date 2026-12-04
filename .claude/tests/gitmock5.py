import os, json, base64, hashlib, itertools
SITE=os.environ.get("SITE") or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
class Git:
    def __init__(s):
        s.blobs={}; s.trees={}; s.commits={}; s.n=itertools.count(1); s.log=[]; s.fail_patch=0
        files={}
        for root,ds,fs in os.walk(SITE):
            ds[:]=[d for d in ds if not d.startswith(".") and d!="node_modules"]   # .git, .claude: não são publicados
            for f in fs:
                p=os.path.relpath(os.path.join(root,f),SITE).replace(os.sep,"/")   # Windows: \ -> /
                if p.endswith(".zip"): continue
                files[p]=open(os.path.join(root,f),"rb").read()
        t="t0"; s.trees[t]=files; c="c0"; s.commits[c]={"tree":t,"parents":[],"msg":"init"}; s.ref=c
        s.deployed=dict(files)          # o que o "site publicado" mostra (atrasado)
    def head(s): return s.trees[s.commits[s.ref]["tree"]]
    def deploy(s): s.deployed=dict(s.head())
    def handle_api(s, route):
        req=route.request; u=req.url.split("?")[0]; m=req.method
        path=u.split("/repos/resumos222/resumos")[1].lstrip("/")
        body=json.loads(req.post_data) if req.post_data else None
        J=lambda o,st=200: route.fulfill(status=st,body=json.dumps(o),content_type="application/json")
        if path=="": return J({"permissions":{"push":True}})
        if path==f"git/ref/heads/main": return J({"object":{"sha":s.ref}})
        if path.startswith("git/commits/") and m=="GET": c=path.split("/")[-1]; return J({"sha":c,"tree":{"sha":s.commits[c]["tree"]}})
        if path=="git/blobs": k="b%d"%next(s.n); s.blobs[k]=base64.b64decode(body["content"]); return J({"sha":k},201)
        if path=="git/trees":
            t=dict(s.trees[body["base_tree"]])
            for e in body["tree"]:
                if e["sha"] is None: t.pop(e["path"],None)
                else: t[e["path"]]=s.blobs[e["sha"]]
            k="t%d"%next(s.n); s.trees[k]=t; return J({"sha":k},201)
        if path=="git/commits" and m=="POST": k="c%d"%next(s.n); s.commits[k]={"tree":body["tree"],"parents":body["parents"],"msg":body["message"]}; return J({"sha":k},201)
        if path=="git/refs/heads/main" and m=="PATCH":
            new=body["sha"]
            if s.fail_patch: s.fail_patch-=1; s._concurrent(); return J({"message":"not fast forward"},422)
            if s.commits[new]["parents"][0]!=s.ref: return J({"message":"not fast forward"},422)
            old=s.trees[s.commits[s.commits[new]["parents"][0]]["tree"]]; nt=s.trees[s.commits[new]["tree"]]
            changed=sorted({p for p,v in nt.items() if old.get(p)!=v}); removed=sorted(set(old)-set(nt))
            s.ref=new; s.log.append((s.commits[new]["msg"], changed + ["APAGADO:"+r for r in removed])); return J({"object":{"sha":new}})
        if path.startswith("contents/") and m=="GET":
            p=path[len("contents/"):]; h=s.head()
            if p not in h: return route.fulfill(status=404,body="{}")
            return route.fulfill(status=200,body=h[p],content_type="text/plain")
        return route.fulfill(status=500,body="unhandled "+m+" "+path)
    def _concurrent(s):   # outra gravação entra pelo meio
        t=dict(s.head()); t["outro.txt"]=b"x"; k="t%d"%next(s.n); s.trees[k]=t; c="c%d"%next(s.n); s.commits[c]={"tree":k,"parents":[s.ref],"msg":"outro aparelho"}; s.ref=c; s.log.append(("outro aparelho",["outro.txt"]))
    def handle(s, route):
        u=route.request.url
        if "api.github.com" in u: return s.handle_api(route)
        if u.startswith("https://resumos.eu/"):
            p=u.split("resumos.eu/")[1].split("?")[0].split("#")[0] or "index.html"
            if p.endswith("/"): p+="index.html"
            ct="text/css" if p.endswith(".css") else "application/json" if p.endswith(".json") else ("text/javascript" if p.endswith(".js") else ("font/woff2" if p.endswith(".woff2") else ("application/pdf" if p.endswith(".pdf") else ("image/png" if p.endswith(".png") else ("image/jpeg" if p.endswith(".jpg") else "text/html")))))
            if p in s.deployed: return route.fulfill(body=s.deployed[p],content_type=ct)
            return route.fulfill(status=404,body=s.deployed["404.html"],content_type="text/html")
        route.abort()
