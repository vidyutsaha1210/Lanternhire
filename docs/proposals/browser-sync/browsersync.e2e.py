# Browser-account sync (chrome.storage.sync) in the real extension, the QR code and phone link, and the phone page reading #c=.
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
    check("browser sync is off by default and says so", not e.is_checked("#bsync") and "Off by default" in e.inner_text("#bsync-note"))
    items = sw.evaluate("async () => await chrome.storage.sync.get(null)"); check("nothing in browser sync before it is switched on", not items)
    e.check("#bsync"); meta = wait(lambda: sw.evaluate("async () => (await chrome.storage.sync.get('lh_meta')).lh_meta"))
    check("switching on pushes the list to browser sync", meta and meta["n"] >= 1, meta)
    check("page says when it last synced", wait(lambda: "Last in step" in e.inner_text("#bsync-note")), e.inner_text("#bsync-note"))
    # another device changes the list: one job removed, one added
    sw.evaluate("""async (a) => { const p = await JC_browsersync.pack({ jobs: [a.keep, a.neu] }, Date.now() + 60000); await chrome.storage.sync.set(p.items); }""",
        {"keep": rec("a", "Data Engineer", status="applied"), "neu": rec("c", "From my laptop")})
    ok = wait(lambda: sw.evaluate("async () => { const t = (await chrome.storage.local.get('tracker')).tracker; return t.jobs.map((j) => j.id).sort().join(','); }") == "a,c")
    check("remote change replaces the list (removal of b and addition of c both arrive)", ok)
    mine = sw.evaluate("async () => (await chrome.storage.local.get('tracker')).tracker.jobs.find((j) => j.id === 'a')")
    check("status from the other device arrived and this device's saved record was kept", mine["status"] == "applied" and mine.get("evidence") == {"saved": "rec"}, mine)
    e.reload(); e.wait_for_selector(".job"); check("page shows the new list", e.locator(".job").count() == 2 and "From my laptop" in e.inner_text("#board"))
    # a local edit is pushed
    e.select_option(".job[data-id=c] select", "interview")
    pushed = wait(lambda: sw.evaluate("""async () => { const o = await JC_browsersync.unpack(await chrome.storage.sync.get(null)); const j = o && o.store.jobs.find((x) => x.id === 'c'); return j && j.status; }""") == "interview")
    check("local edit is pushed to browser sync", pushed)
    # edits on both sides while sync is off, then switched on again: nothing lost
    e.uncheck("#bsync"); time.sleep(1)
    J = lambda i, t: {"id": i, "url": "https://acme.com/" + i, "title": t, "company": "", "savedAt": int(time.time() * 1000), "status": "saved", "verdict": "", "match": None, "note": "", "followUp": None, "lastChecked": None, "liveState": "unknown"}
    sw.evaluate("async (a) => { const s = await chrome.storage.local.get(['tracker']); s.tracker.jobs.push(a.d); await chrome.storage.local.set({ tracker: s.tracker }); const cur = await JC_browsersync.unpack(await chrome.storage.sync.get(null)); const p = await JC_browsersync.pack({ jobs: cur.store.jobs.concat([a.e]) }, Date.now() + 120000); await chrome.storage.sync.set(p.items); }", {"d": J("d", "Local only"), "e": J("e", "Remote only")})
    time.sleep(1.5); check("off means off: a change in browser sync is ignored", sw.evaluate("async () => (await chrome.storage.local.get('tracker')).tracker.jobs.map((j) => j.id).sort().join(',')") == "a,c,d")
    e.check("#bsync")
    ok = wait(lambda: sw.evaluate("async () => (await chrome.storage.local.get('tracker')).tracker.jobs.map((j) => j.id).sort().join(',')") == "a,c,d,e")
    check("switching on again merges both sides, nothing lost", ok)
    both = wait(lambda: sw.evaluate("async () => { const o = await JC_browsersync.unpack(await chrome.storage.sync.get(null)); return o.store.jobs.map((j) => j.id).sort().join(','); }") == "a,c,d,e")
    check("and the merged list is pushed back", both)
    e.uncheck("#bsync"); time.sleep(0.5)
    # phone link and QR
    e.fill("#sync-pass", "correct horse battery"); e.click("#sync-make"); e.wait_for_function("() => document.getElementById('sync-code').value.startsWith('LH')")
    code = e.input_value("#sync-code"); e.click("#sync-qr"); e.wait_for_selector("#qr svg")
    check("QR code is drawn for a normal list", e.locator("#qr svg").count() == 1 and not e.locator("#qr-box").is_hidden())
    e.click("#sync-link"); check("phone link button answers", wait(lambda: "Link copied" in e.inner_text("#sync-msg") or "Could not copy" in e.inner_text("#sync-msg")), e.inner_text("#sync-msg"))
    check("no page errors in the extension page", not errs, errs)
    # phone page reads the link
    ph = ctx.new_page(); perr = []; ph.on("pageerror", lambda x: perr.append(str(x))); ph.goto(f"http://127.0.0.1:{port}/my-jobs/#c={code}")
    ph.wait_for_function("() => document.getElementById('mj-code').value.startsWith('LH')")
    check("phone page picks the code up from the link and removes it from the address bar", ph.input_value("#mj-code") == code and "#c=" not in ph.url and "Enter your passphrase" in ph.inner_text("#mj-msg"))
    ph.fill("#mj-pass", "correct horse battery"); ph.click("#mj-join"); ph.wait_for_selector(".job")
    check("joining from the link brings the jobs over", ph.locator(".job").count() == 4, ph.locator(".job").count())
    ph.goto(f"http://127.0.0.1:{port}/my-jobs/#c=LH1.%3Cscript%3E"); ph.reload(); time.sleep(0.5)
    check("a malformed link is ignored", ph.input_value("#mj-code") == "")
    check("no page errors on the phone page", not perr, perr)
    ctx.close()
print(f"{sum(R)}/{len(R)} passed"); sys.exit(0 if all(R) else 1)
