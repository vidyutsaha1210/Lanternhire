# Cross-device: website My jobs page (served with the site's real CSP) and the extension tracker page exchange a sync code both ways.
import json, http.server, threading, tempfile, os, functools, shutil, sys
from playwright.sync_api import sync_playwright
ROOT = os.getcwd(); SITE = ROOT + "/site"
csp = [l.split(":", 1)[1].strip() for l in open(SITE + "/_headers") if l.strip().startswith("Content-Security-Policy")][0]
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self): self.send_header("Content-Security-Policy", csp); super().end_headers()
    def log_message(self, *a): pass
def mk(): return http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=SITE))
srv = mk(); port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
B = f"http://127.0.0.1:{port}"; SHOTS = os.environ.get("SHOTS")
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
with sync_playwright() as p:
    br = p.chromium.launch()
    ctx = br.new_context(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True); errs = []; csperr = []
    pg = ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: csperr.append(m.text) if "Content Security Policy" in m.text else None)
    for path in ("/phone/", "/my-jobs/", "/check-offer/"):
        pg.goto(B + path); check("loads " + path, pg.locator("h1").count() == 1)
    pg.goto(B + "/phone/")
    check("hub links four tools", pg.locator(".grid a").count() == 4)
    check("no sideways scroll on phone (hub)", pg.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth + 1"))
    if SHOTS: pg.screenshot(path=SHOTS + "/phone.png", full_page=True)
    pg.goto(B + "/check-offer/"); pg.click("[data-copy-fwd]"); pg.wait_for_function("document.querySelector('#fwd-note').textContent.trim() !== ''", timeout=5000)
    check("forward card copy gives feedback", pg.inner_text("#fwd-note") in ("Copied.", "Select the message and copy it."))
    pg.click("[data-lang-btn=hi]"); check("forward card shows Hindi link", pg.locator("a.l-hi[href*='wa.me']:visible").count() == 1 and pg.locator("a.l-en[href*='wa.me']:visible").count() == 0)
    if SHOTS: pg.screenshot(path=SHOTS + "/forward.png", full_page=True)
    pg.goto(B + "/my-jobs/")
    pg.fill("#mj-title", "<img src=x onerror=window.__pwn=1>"); pg.fill("#mj-url", "https://acme.com/jobs/1"); pg.click("#mj-add")
    pg.fill("#mj-title", "Data Engineer"); pg.fill("#mj-company", "Acme"); pg.fill("#mj-url", "javascript:alert(1)"); pg.click("#mj-add")
    check("javascript: link refused", "starting with https" in pg.inner_text("#mj-addmsg"))
    pg.fill("#mj-url", "https://acme.com/jobs/2"); pg.click("#mj-add"); pg.wait_for_selector(".job[data-id]")
    check("two jobs saved", pg.locator(".job").count() == 2 and pg.evaluate("() => window.__pwn === undefined") and pg.locator("#mj-list img").count() == 0)
    pg.fill("#mj-url", "https://acme.com/jobs/2"); pg.fill("#mj-title", "Data Engineer"); pg.fill("#mj-company", "Acme"); pg.click("#mj-add")
    check("duplicate refused", "already saved" in pg.inner_text("#mj-addmsg") and pg.locator(".job").count() == 2)
    pg.select_option(".job >> nth=0 >> select", "applied"); pg.fill(".card[data-status=applied] textarea", "call Sam"); pg.locator(".card[data-status=applied] textarea").blur()
    check("status moves to applied column", pg.locator(".card[data-status=applied] .job").count() == 1)
    pg.fill("#mj-pass", "short"); pg.click("#mj-make"); check("short passphrase explained", "at least 8" in pg.inner_text("#mj-msg"))
    pg.fill("#mj-pass", "correct horse battery"); pg.click("#mj-make"); pg.wait_for_function("() => document.getElementById('mj-code').value.startsWith('LH')")
    code = pg.input_value("#mj-code"); check("code made and does not show job text", "Acme" not in code and len(code) > 100)
    if SHOTS: pg.screenshot(path=SHOTS + "/myjobs.png", full_page=True)
    # a second, empty browser profile joins from the code
    ctx2 = br.new_context(viewport={"width": 1100, "height": 800}); p2 = ctx2.new_page(); p2.goto(B + "/my-jobs/")
    p2.fill("#mj-code", code); p2.fill("#mj-pass", "wrong passphrase!"); p2.click("#mj-join"); p2.wait_for_function("() => document.getElementById('mj-msg').textContent.length>0")
    check("wrong passphrase refused", "passphrase is wrong" in p2.inner_text("#mj-msg") and p2.locator(".job").count() == 0)
    p2.fill("#mj-pass", "correct horse battery"); p2.click("#mj-join"); p2.wait_for_selector(".job")
    check("second device gets both jobs", p2.locator(".job").count() == 2 and "2 new jobs" in p2.inner_text("#mj-msg"), p2.inner_text("#mj-msg"))
    check("note and status came across", p2.locator(".card[data-status=applied] textarea").input_value() == "call Sam")
    p2.reload(); p2.wait_for_selector(".job"); check("list survives reload", p2.locator(".job").count() == 2)
    p2.fill("#mj-code", code); p2.fill("#mj-pass", "correct horse battery"); p2.click("#mj-join"); p2.wait_for_function("() => document.getElementById('mj-msg').textContent.startsWith('Done. 0')")
    check("joining twice adds nothing", p2.locator(".job").count() == 2)
    check("no page errors or CSP blocks on the site", not errs and not csperr, (errs, csperr))
    # extension page <-> site code
    c3 = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = c3.service_workers[0] if c3.service_workers else c3.wait_for_event("serviceworker", timeout=15000); eid = sw.url.split("/")[2]
    e = c3.new_page(); ee = []; e.on("pageerror", lambda x: ee.append(str(x))); e.goto(f"chrome-extension://{eid}/tracker.html")
    e.fill("#sync-code", code); e.fill("#sync-pass", "correct horse battery"); e.click("#sync-join"); e.wait_for_selector(".job")
    check("extension joins the website's code", e.locator(".job").count() == 2 and "2 new jobs" in e.inner_text("#sync-msg"), e.inner_text("#sync-msg"))
    e.select_option(".job >> nth=0 >> select", "interview"); e.fill("#sync-code", ""); e.fill("#sync-pass", "second passphrase"); e.click("#sync-make")
    e.wait_for_function("() => document.getElementById('sync-code').value.startsWith('LH')"); code2 = e.input_value("#sync-code")
    p2.fill("#mj-code", code2); p2.fill("#mj-pass", "second passphrase"); p2.click("#mj-join"); p2.wait_for_selector(".card[data-status=interview] .job")
    check("website gets the extension's change", p2.locator(".card[data-status=interview] .job").count() == 1 and p2.locator(".job").count() == 2)
    check("no page errors in the extension page", not ee, ee)
    if SHOTS: e.set_viewport_size({"width": 1000, "height": 900}); e.screenshot(path=SHOTS + "/ext.png", full_page=True)
    c3.close(); br.close()
print(f"{sum(R)}/{len(R)} passed"); sys.exit(0 if all(R) else 1)
