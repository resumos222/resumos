import tempfile; TMP=tempfile.gettempdir()
import json, base64, os, sys
try: sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
except Exception: pass
if "__file__" in dir(): os.chdir(os.path.dirname(os.path.abspath(__file__)))   # screenshots em u/ seja qual for a pasta atual
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)) if "__file__" in dir() else "."); from gitmock5 import Git
B=lambda b: base64.b64encode(b).decode()
PW="passwordteste1"; IT=1000
def penc(pw,text):
    salt=os.urandom(16); iv=os.urandom(12)
    k=PBKDF2HMAC(hashes.SHA256(),32,salt,IT).derive(pw.encode())
    return {"v":1,"it":IT,"salt":B(salt),"iv":B(iv),"ct":B(AESGCM(k).encrypt(iv,text.encode(),None))}
MK=os.urandom(32)
def menc(text):
    iv=os.urandom(12); return {"v":2,"iv":B(iv),"ct":B(AESGCM(MK).encrypt(iv,text.encode(),None))}
g=Git()
add={"admin.json":json.dumps(penc(PW,"tok123")),"privado/chave.json":json.dumps(penc(PW,B(MK))),
     "privado/lista.json":json.dumps(menc(json.dumps([{"id":"abc","nome":"Meu resumo secreto"}]))),
     "privado/abc.json":json.dumps(menc("<html><body><h1 id=ok>SEGREDO</h1></body></html>"))}
for k,v in add.items(): g.head()[k]=v.encode()
g.deploy()
