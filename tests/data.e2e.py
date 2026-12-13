import base64, json, http.server, threading, tempfile, os, shutil, functools, hashlib, time
from playwright.sync_api import sync_playwright
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
if os.environ.get("OLD"):  # a validly signed manifest older than 90 days is refused even though it is newer than the shipped data
    _sh = json.load(open(EXT + "/data/data-shas.json")); _sh["t"] = 1; json.dump(_sh, open(EXT + "/data/data-shas.json", "w"))
if os.environ.get("REPLAY"):  # the shipped data is newer than the signed manifest on the server: an old signed copy must be refused on a fresh install
    _sh = json.load(open(EXT + "/data/data-shas.json")); _sh["t"] = 2000000000; json.dump(_sh, open(EXT + "/data/data-shas.json", "w"))
srvdir = tmp + "_srv"; os.makedirs(srvdir + "/d/data"); os.makedirs(srvdir + "/d/packs/countries")
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header("Access-Control-Allow-Origin", "*"); super().end_headers()
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=srvdir)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{port}/d/"
d = open(EXT + "/lib/data.js").read().replace('"https://getlanternhire.com/d/"', json.dumps(BASE)); open(EXT + "/lib/data.js", "w").write(d)
KEY = ec.generate_private_key(ec.SECP256R1()); _n = KEY.public_key().public_numbers()
_b = lambda i: base64.urlsafe_b64encode(i.to_bytes(32, "big")).rstrip(b"=").decode()
import re
d = open(EXT + "/lib/data.js").read(); d = re.sub(r"const PUBKEY = \{.*?\};", "const PUBKEY = " + json.dumps({"kty": "EC", "crv": "P-256", "x": _b(_n.x), "y": _b(_n.y)}) + ";", d, count=1); open(EXT + "/lib/data.js", "w").write(d)
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("http://127.0.0.1/*"); json.dump(m, open(EXT + "/manifest.json", "w"))
def put(key, obj):
    b = json.dumps(obj).encode(); p = srvdir + "/d/" + key; os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "wb").write(b)
    return {"sha": hashlib.sha256(b).hexdigest()[:16], "bytes": len(b), "h": hashlib.sha256(b).hexdigest()}
files = {}
files["data/sponsors_uk.json"] = put("data/sponsors_uk.json", {"liveupdate test ltd": {"n": 1, "routes": ["Skilled Worker"]}})
files["data/sponsors_us.json"] = put("data/sponsors_us.json", {"x": "not an object"})  # invalid shape: must be ignored
bad = open(srvdir + "/d/data/sponsors_ie.json", "w"); bad.write("{not json"); bad.close(); files["data/sponsors_ie.json"] = {"sha": "0123456789abcdef", "bytes": 10}
pl = json.load(open("extension/packs/countries/pl.json")); pl["updated"] = "2099-01-01"
files["packs/countries/pl.json"] = put("packs/countries/pl.json", pl)
files["background.js"] = put("background.js", {"a": 1})  # not an allowed name: must be ignored
files["data/sponsors_ca.json"] = put("data/sponsors_ca.json", {"tampered inc": {"n": 1}}); files["data/sponsors_ca.json"]["h"] = "0" * 64  # content does not match the signed hash: must be ignored
mb = json.dumps({"v": 1, "built": "2026-12-12", "t": 1700000000 if os.environ.get("OLD") else 1900000000, "files": files}).encode(); open(srvdir + "/d/manifest.json", "wb").write(mb)
_r, _s = decode_dss_signature(KEY.sign(mb, ec.ECDSA(hashes.SHA256()))); _sig = base64.b64encode(_r.to_bytes(32, "big") + _s.to_bytes(32, "big")).decode()
if os.environ.get("BAD_SIG"): _sig = ("B" if _sig[0] != "B" else "C") + _sig[1:]  # corrupted signature: nothing may be applied
open(srvdir + "/d/manifest.sig", "w").write(_sig)
if os.environ.get("BIG"):  # a huge manifest from a hostile server must be refused without being downloaded in full
    open(srvdir + "/d/manifest.json", "wb").write(b"{" + b" " * 3000000 + b"}")
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d)[:200] if d and not ok else ""))
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    ext_id = sw.url.split("/")[2]; errs = []
    pg = ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); pg.goto(f"chrome-extension://{ext_id}/tracker.html")
    for _ in range(40):
        st = sw.evaluate("async () => (await chrome.storage.local.get('dataStatus')).dataStatus || null")
        if st: break
        time.sleep(0.5)
    if os.environ.get("BIG"):
        check("oversized manifest refused", st and (not st["ok"]) and st["updated"] == 0, st)
        why = sw.evaluate("async () => (await JC_data.update()).why"); check("reason is the size limit", why == "manifest size", why)
        ctx.close(); print(f"{sum(R)}/{len(R)} passed"); raise SystemExit(0 if all(R) else 1)
    if os.environ.get("OLD"):
        why = sw.evaluate("async () => (await JC_data.update()).why"); check("old signed manifest refused", st and (not st["ok"]) and st["updated"] == 0 and why == "too old", [st, why]); ctx.close(); print(f"{sum(R)}/{len(R)} passed"); raise SystemExit(0 if all(R) else 1)
    if os.environ.get("REPLAY"):
        check("replayed older signed manifest refused on a fresh install", st and (not st["ok"]) and st["updated"] == 0, st)
        uk = pg.evaluate("async () => Object.keys(await JC_data.getJson('data/sponsors_uk.json')).length")
        check("replay: shipped UK list kept", uk > 100, uk); ctx.close(); print(f"{sum(R)}/{len(R)} passed"); raise SystemExit(0 if all(R) else 1)
    if os.environ.get("BAD_SIG"):
        check("bad signature: update refused", st and (not st["ok"]) and st["updated"] == 0, st)
        uk = pg.evaluate("async () => Object.keys(await JC_data.getJson('data/sponsors_uk.json')).length")
        check("bad signature: shipped UK list kept", uk > 100, uk); ctx.close(); print(f"{sum(R)}/{len(R)} passed"); raise SystemExit(0 if all(R) else 1)
    check("background ran the update after install", st and st["ok"], st)
    check("only the two valid files were downloaded", st and st["updated"] == 2, st)
    ca = pg.evaluate("async () => Object.keys(await JC_data.getJson('data/sponsors_ca.json')).length")
    check("file that does not match the signed hash is ignored, shipped CA list kept", ca > 100, ca)
    got = pg.evaluate("async () => (await JC_data.getJson('data/sponsors_uk.json'))")
    check("updated UK list is used instead of the shipped one", list(got.keys()) == ["liveupdate test ltd"], list(got.keys())[:3])
    idx = pg.evaluate("async () => { const p = await JC_data.getJson('packs/countries/pl.json'); return p.updated; }")
    check("updated country pack is used", idx == "2099-01-01", idx)
    us = pg.evaluate("async () => Object.keys(await JC_data.getJson('data/sponsors_us.json')).length")
    check("invalid file ignored, shipped US list kept", us > 1000, us)
    ie = pg.evaluate("async () => Object.keys(await JC_data.getJson('data/sponsors_ie.json')).length")
    check("broken file ignored, shipped IE list kept", ie > 100, ie)
    check("not-allowed name never saved", pg.evaluate("async () => { const r = await new Promise((res) => { const q = indexedDB.open('lanternhire-data', 1); q.onsuccess = () => { const g = q.result.transaction('files').objectStore('files').getAll(); g.onsuccess = () => res(g.result.length); }; }); return r; }") == 2)
    pg.reload(); pg.wait_for_selector("#auto-data")
    check("tracker shows last check", "Last checked" in pg.inner_text("#data-note"), pg.inner_text("#data-note"))
    # watch uses the new list: company on the old baseline now missing from the new UK list
    # switch off: no more downloads
    pg.click("#auto-data"); pg.wait_for_timeout(500)
    check("turning it off is remembered and explained", "Off." in pg.inner_text("#data-note") and sw.evaluate("async () => (await chrome.storage.local.get('settings')).settings.autoData") is False)
    # updates run one at a time, and an older one can never overwrite a newer one that finished first
    res = sw.evaluate("async () => { const r = await Promise.all([JC_data.update(), JC_data.update(), JC_data.update()]); const s = (await chrome.storage.local.get('dataSeq')).dataSeq; return { r: r.map((x) => [x.ok, x.why || ''] ), s }; }")
    check("three updates at once all finish cleanly", all(x[0] or x[1] == "" or "older" in x[1] or "newer" in x[1] for x in res["r"]) and res["s"] == 1900000000, res)
    sw.evaluate("async () => { await chrome.storage.local.set({ dataSeq: 1950000000 }); }")
    why = sw.evaluate("async () => (await JC_data.update()).why"); check("an update older than the stored one is refused", why == "older than the last update", why)
    check("no page errors", not errs, errs)
    ctx.close()
print(f"{sum(R)}/{len(R)} passed"); raise SystemExit(0 if all(R) else 1)
