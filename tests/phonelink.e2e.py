# Phone link and QR code made by the extension, and the phone page reading #c= from the link.
import http.server, threading, tempfile, os, functools, shutil, sys, time
from playwright.sync_api import sync_playwright
ROOT = os.getcwd(); SITE = ROOT + "/site"
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=SITE)); port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
def wait(fn, secs=10):
    for _ in range(int(secs * 10)):
        r = fn()
        if r: return r
        time.sleep(0.1)
    return None
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
now = int(time.time() * 1000)
def rec(i, title, **kw):
    r = {"id": i, "url": "https://acme.com/" + i, "title": title, "company": "Acme", "savedAt": now - 5000, "status": "saved", "verdict": "Looks active", "note": "", "followUp": None, "lastChecked": None, "liveState": "unknown"}; r.update(kw); return r
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000); eid = sw.url.split("/")[2]
    sw.evaluate("async (s) => { await chrome.storage.local.set(s); }", {"tracker": {"jobs": [rec("a", "Data Engineer", evidence={"saved": "rec"}), rec("b", "Analyst")]}})
    e = ctx.new_page(); errs = []; e.on("pageerror", lambda x: errs.append(str(x))); e.goto(f"chrome-extension://{eid}/tracker.html"); e.wait_for_selector(".job")
    # phone link and QR
    e.fill("#sync-pass", "correct horse battery"); e.click("#sync-make"); e.wait_for_function("() => document.getElementById('sync-code').value.startsWith('LH')")
    code = e.input_value("#sync-code"); e.click("#sync-qr"); e.wait_for_selector("#qr img")
    check("QR code is drawn for a normal list", e.locator("#qr img").count() == 1 and not e.locator("#qr-box").is_hidden())
    e.click("#sync-link"); check("phone link button answers", wait(lambda: "Link copied" in e.inner_text("#sync-msg") or "Could not copy" in e.inner_text("#sync-msg")), e.inner_text("#sync-msg"))
    check("no page errors in the extension page", not errs, errs)
    # phone page reads the link
    ph = ctx.new_page(); perr = []; ph.on("pageerror", lambda x: perr.append(str(x))); ph.goto(f"http://127.0.0.1:{port}/my-jobs/#c={code}")
    ph.wait_for_function("() => document.getElementById('mj-code').value.startsWith('LH')")
    check("phone page picks the code up from the link and removes it from the address bar", ph.input_value("#mj-code") == code and "#c=" not in ph.url and "Enter your passphrase" in ph.inner_text("#mj-msg"))
    ph.fill("#mj-pass", "correct horse battery"); ph.click("#mj-join"); ph.wait_for_selector(".job")
    check("joining from the link brings the jobs over", ph.locator(".job").count() == 2, ph.locator(".job").count())
    ph.goto(f"http://127.0.0.1:{port}/my-jobs/#c=LH1.%3Cscript%3E"); ph.reload(); time.sleep(0.5)
    check("a malformed link is ignored", ph.input_value("#mj-code") == "")
    check("no page errors on the phone page", not perr, perr)
    ctx.close()
print(f"{sum(R)}/{len(R)} passed"); sys.exit(0 if all(R) else 1)
