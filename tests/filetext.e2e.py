import sys, os, tempfile, shutil
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
EXT = tempfile.mkdtemp() + "_ext"; shutil.copytree(os.path.join(ROOT, "extension"), EXT)
open(EXT + "/filetext_page.html", "w").write('<!doctype html><meta charset=utf-8><input type=file id=f><script src="vendor/mammoth.browser.min.js"></script><script src="lib/filetext.js"></script>')
R = []
def check(n, ok, d=""): R.append(ok); print(("PASS " if ok else "FAIL ") + n + ("" if ok else " - " + str(d)))
JS = """async () => { const f = document.getElementById('f').files[0];
  try { const r = await JC_filetext.fileToText(f); return {ok:true, text:r.text, kind:r.kind, pages:r.pages}; } catch (e) { return {ok:false, msg:e.message}; } }"""
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    eid = sw.url.split("/")[2]; pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"chrome-extension://{eid}/filetext_page.html")
    def run(name):
        pg.set_input_files("#f", os.path.join(HERE, "fixtures", name)); return pg.evaluate(JS)
    for n in ["resume.pdf", "resume.docx", "resume.txt"]:
        r = run(n); check(n + " text", r["ok"] and "Jane Example" in r["text"] and "Experience" in r["text"], r)
    for n in ["scanned.pdf", "malware.exe"]:
        r = run(n); check(n + " friendly error", (not r["ok"]) and len(r["msg"]) > 10, r); print("   ", r.get("msg"))
    fd, big = tempfile.mkstemp(suffix=".txt"); os.write(fd, b"a" * (5 * 1024 * 1024 + 1)); os.close(fd)
    pg.set_input_files("#f", big); r = pg.evaluate(JS); check("over 5MB rejected", not r["ok"] and "5 MB" in r["msg"], r)
    check("no page errors", not errs, errs); ctx.close()
sys.exit(0 if all(R) else 1)
