"""Real-extension test of the rate and share card: it shows once, after three real job checks, never before the welcome
card is dismissed, never on a page that is not a job, and it stores only counters on the device."""
import json, http.server, threading, tempfile, functools, shutil
from playwright.sync_api import sync_playwright
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("http://127.0.0.1/*"); json.dump(m, open(EXT + "/manifest.json", "w"))
ld = {"@context": "https://schema.org", "@type": "JobPosting", "title": "Data Engineer", "datePosted": "2026-12-01T00:00:00Z", "hiringOrganization": {"@type": "Organization", "name": "Acme Robotics Ltd"},
      "description": "<p>Build pipelines in Python and SQL.</p>", "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": "London", "addressCountry": "GB"}}}
open(f"{tmp}/job.html", "w").write(f'<html><head><meta charset="utf-8"><title>Data Engineer</title><script type="application/ld+json">{json.dumps(ld)}</script></head><body><h1>Data Engineer</h1></body></html>')
open(f"{tmp}/plain.html", "w").write('<html><head><meta charset="utf-8"><title>Blog</title></head><body><h1>Just a blog post</h1></body></html>')
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = []
def check(n, ok, d=""):
    print(("PASS " if ok else "FAIL ") + n + ((" - " + str(d)[:300]) if d and not ok else ""))
    if not ok: bad.append(n)
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    for pat in ("**/boards-api.greenhouse.io/**", "**/api.lever.co/**", "**/api.ashbyhq.com/**"): ctx.route(pat, lambda r: r.fulfill(status=404, body="{}"))
    ctx.route("**/chromewebstore.google.com/**", lambda r: r.fulfill(status=200, body="<html>store</html>", content_type="text/html"))
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    ext_id = sw.url.split("/")[2]; errs = []
    def open_popup(name):
        job = ctx.new_page(); job.goto(f"http://127.0.0.1:{port}/{name}")
        tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
        pop = ctx.new_page(); pop.on("pageerror", lambda e: errs.append(str(e)))
        pop.goto(f"chrome-extension://{ext_id}/popup.html?tabId={tid}")
        pop.wait_for_selector(".verdict, #app h1", timeout=20000); pop.evaluate("() => document.querySelectorAll(\'details.sec\').forEach(d => d.open = true)"); pop.wait_for_timeout(700); return pop
    settings = lambda pop: pop.evaluate("async () => (await chrome.storage.local.get('settings')).settings || {}")
    # first open: the welcome card is showing, so no ask
    pop = open_popup("job.html"); check("welcome card is shown first", pop.locator("#welcome").count() == 1); check("no ask card on the first visit", pop.locator("#ask-card").count() == 0)
    pop.click("#welcome-ok"); pop.wait_for_timeout(300)
    # second and third opens: counted, ask appears on the third check
    check("the first check was counted even though the welcome card was showing", settings(pop).get("checks") == 1, settings(pop))
    pop = open_popup("job.html"); check("no ask card on the second check", pop.locator("#ask-card").count() == 0, settings(pop))
    pop = open_popup("job.html"); check("ask card appears on the third check", pop.locator("#ask-card").count() == 1, settings(pop))
    check("card offers Rate, Copy link and No thanks", pop.locator("#ask-rate").count() == 1 and pop.locator("#ask-share").count() == 1 and pop.locator("#ask-no").count() == 1)
    s = settings(pop); check("only counters are stored (checks, no job or company text)", s.get("checks") == 3 and "Acme" not in json.dumps(s), s)
    # a page that is not a job never shows or counts
    pl = open_popup("plain.html"); check("no ask card on a page that is not a job", pl.locator("#ask-card").count() == 0); pl.close()
    check("a non-job page did not add to the count", settings(pop).get("checks") == 3)
    # copy link
    pop.click("#ask-share"); pop.wait_for_timeout(300); t = pop.inner_text("#ask-share")
    check("copy link gives a clear result", t in ("Link copied", "Copy not allowed here"), t)
    # rate opens the store reviews page once and never asks again
    pop.evaluate("() => { window.__u = null; chrome.tabs.create = (o) => { window.__u = o.url; return Promise.resolve({}); }; }")
    pop.click("#ask-rate"); pop.wait_for_timeout(400); u = pop.evaluate("window.__u")
    check("Rate opens the store reviews page", u == "https://chromewebstore.google.com/detail/lanternhire/dfbkmiecblipfnifkgadbdnmfncckifg/reviews", u)
    check("card disappears after Rate", pop.locator("#ask-card").count() == 0); check("askDone is stored", settings(pop).get("askDone") is True)
    pop = open_popup("job.html"); check("never asked again", pop.locator("#ask-card").count() == 0)
    # No thanks path on a fresh profile
    pop.evaluate("async () => { await chrome.storage.local.set({ settings: { welcomed: true, checks: 2 } }); }")
    pop = open_popup("job.html"); check("ask card shows after the count reaches three again", pop.locator("#ask-card").count() == 1)
    pop.click("#ask-no"); pop.wait_for_timeout(300); check("No thanks removes the card and stores askDone", pop.locator("#ask-card").count() == 0 and settings(pop).get("askDone") is True)
    check("no page errors in the popup", not errs, errs)
    ctx.close()
print("FAILED:", bad or "none"); raise SystemExit(1 if bad else 0)
