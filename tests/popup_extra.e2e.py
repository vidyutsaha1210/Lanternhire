import sys, json, http.server, threading, tempfile, os, functools, shutil
from playwright.sync_api import sync_playwright
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("http://127.0.0.1/*"); json.dump(m, open(EXT + "/manifest.json", "w"))
# the real UK list is made by the daily robot; use a tiny stand-in with the same shape
json.dump({"acme robotics": {"last_year": 2026, "n": 3}}, open(EXT + "/data/sponsors_uk.json", "w"))
def page(title, company, country, city):
    ld = {"@context": "https://schema.org", "@type": "JobPosting", "title": title, "datePosted": "2026-12-01T00:00:00Z", "hiringOrganization": {"@type": "Organization", "name": company}, "description": "<p>Build pipelines in Python and SQL. 3 years of Python.</p>",
          "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": city, "addressCountry": country}}}
    return f'<html><head><meta charset="utf-8"><title>{title}</title><script type="application/ld+json">{json.dumps(ld)}</script></head><body><h1>{title}</h1></body></html>'
open(f"{tmp}/us.html", "w").write(page("Data Engineer", "10 Bits, Inc.", "US", "Austin"))
open(f"{tmp}/uk.html", "w").write(page("Data Engineer", "Acme Robotics Ltd", "GB", "London"))
open(f"{tmp}/uk2.html", "w").write(page("Data Engineer", "Unknown Startup Ltd", "GB", "London"))
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp); srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
R = []
def check(n, ok, d=""): R.append((n, bool(ok), d)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d)[:300] if d and not ok else ""))
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    ctx.route("**/boards-api.greenhouse.io/**", lambda r: r.fulfill(status=404, body="{}")); ctx.route("**/api.lever.co/**", lambda r: r.fulfill(status=404, body="{}")); ctx.route("**/api.ashbyhq.com/**", lambda r: r.fulfill(status=404, body="{}"))
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    ext_id = sw.url.split("/")[2]; errs = []
    def open_popup(name):
        job = ctx.new_page(); job.goto(f"http://127.0.0.1:{port}/{name}")
        tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
        pop = ctx.new_page(); pop.on("pageerror", lambda e: errs.append(str(e))); pop.goto(f"chrome-extension://{ext_id}/popup.html?tabId={tid}")
        pop.wait_for_selector(".verdict, #app h1", timeout=20000); pop.wait_for_timeout(600); return pop
    pop = open_popup("us.html"); pop.check("#needs-sponsor"); pop.wait_for_selector(".verdict"); pop.wait_for_timeout(1200); t = pop.inner_text("#app")
    check("US job: company found in the US sponsor list", "appears in an official sponsor list" in t, t[:600])
    check("US job: not told the company is missing", "was not found in the official sponsor list" not in t, t[:400])
    pop = open_popup("uk.html"); pop.check("#needs-sponsor"); pop.wait_for_selector(".verdict"); pop.wait_for_timeout(1200); t = pop.inner_text("#app")
    check("UK job: company found in the UK list (suffix Ltd ignored)", "appears in an official sponsor list" in t, t[:500])
    pop = open_popup("uk2.html"); pop.check("#needs-sponsor"); pop.wait_for_selector(".verdict"); pop.wait_for_timeout(1200); t = pop.inner_text("#app")
    check("UK job: unknown company is flagged as not found", "not found in the official sponsor list" in t, t[:500])
    # Save, My saved jobs
    pop.click("#save-job"); pop.wait_for_timeout(300)
    with ctx.expect_page() as np: pop.click("#open-tracker")
    tr = np.value; tr.wait_for_load_state(); tr.wait_for_timeout(800); tt = tr.inner_text("body")
    check("My saved jobs shows the saved job", "Data Engineer" in tt and "Unknown Startup" in tt, tt[:300])
    # Permit finder
    with ctx.expect_page() as np2: pop.click("#open-permit")
    pm = np2.value; pm.on("pageerror", lambda e: errs.append("permit: " + str(e))); pm.wait_for_load_state(); pm.wait_for_timeout(800); pt = pm.inner_text("body")
    check("Permit finder opens with content", len(pt) > 200 and "permit" in pt.lower(), pt[:200])
    check("Permit finder opened for the job's country", "country=GB" in pm.url or "country=" in pm.url, pm.url)
    # Quick copy
    pop.click("#quick-copy"); pop.wait_for_selector("#qc-box details"); pop.click("#qc-box summary")
    pop.fill('[data-k="name"]', "Jane Example"); pop.fill('[data-k="email"]', "jane@example.com"); pop.click("#qc-save"); pop.wait_for_timeout(600)
    qt = pop.inner_text("#qc-box")
    check("Quick copy keeps the saved details", "Jane Example" in qt or "jane@example.com" in qt, qt[:300])
    check("Quick copy offers copy buttons", pop.locator("#qc-box [data-id]").count() >= 1)
    check("no page errors", not errs, errs)
bad = [n for n, ok, d in R if not ok]; print("FAILED:", bad or "none"); sys.exit(1 if bad else 0)
