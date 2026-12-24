import sys, json, http.server, threading, tempfile, os, functools, shutil
from playwright.sync_api import sync_playwright
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("http://127.0.0.1/*"); json.dump(m, open(EXT + "/manifest.json", "w"))
# stand-in UK list with the same shape as the real one (routes per employer)
json.dump({"acme robotics": {"n": 3, "routes": ["Skilled Worker", "Global Business Mobility: Senior or Specialist Worker"]}}, open(EXT + "/data/sponsors_uk.json", "w"))
def page(title, company, country, city, lo, hi):
    ld = {"@context": "https://schema.org", "@type": "JobPosting", "title": title, "datePosted": "2026-12-01T00:00:00Z", "hiringOrganization": {"@type": "Organization", "name": company},
          "description": "<p>Build data pipelines in Python and SQL for our platform team. You will own jobs end to end and work with analysts every day.</p>",
          "baseSalary": {"@type": "MonetaryAmount", "currency": "GBP", "value": {"@type": "QuantitativeValue", "minValue": lo, "maxValue": hi, "unitText": "YEAR"}},
          "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": city, "addressCountry": country}}}
    return f'<html><head><meta charset="utf-8"><title>{title}</title><script type="application/ld+json">{json.dumps(ld)}</script></head><body><h1>{title}</h1></body></html>'
open(f"{tmp}/wide.html", "w").write(page("Data Engineer", "Acme Robotics Ltd", "GB", "London", 30000, 90000))
open(f"{tmp}/normal.html", "w").write(page("Data Engineer", "Acme Robotics Ltd", "GB", "London", 60000, 75000))
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp); srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
R = []
def check(n, ok, d=""): R.append((n, bool(ok), d)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d)[:300] if d and not ok else ""))
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    for u in ("**/boards-api.greenhouse.io/**", "**/api.lever.co/**", "**/api.ashbyhq.com/**"): ctx.route(u, lambda r: r.fulfill(status=404, body="{}"))
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    ext_id = sw.url.split("/")[2]; errs = []
    def open_popup(name):
        job = ctx.new_page(); job.goto(f"http://127.0.0.1:{port}/{name}")
        tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
        pop = ctx.new_page(); pop.on("pageerror", lambda e: errs.append(str(e)))
        pop.goto(f"chrome-extension://{ext_id}/popup.html?tabId={tid}")
        pop.wait_for_selector(".verdict, #app h1", timeout=20000); pop.evaluate("() => document.querySelectorAll(\'details.sec\').forEach(d => d.open = true)"); pop.wait_for_timeout(1500); return pop
    pop = open_popup("wide.html"); t = pop.inner_text("#app")
    check("wide pay range shows the heads-up", pop.locator("#pay-range").count() == 1 and "very wide" in pop.inner_text("#pay-range"), t[:500])
    check("wide range wording makes no claim of fraud or law", not any(w in pop.inner_text("#pay-range").lower() for w in ("scam", "fake", "illegal", "law")))
    check("UK sponsor result names the routes on the list", pop.locator("[data-routes=uk]").count() == 1 and "Skilled Worker" in pop.inner_text("[data-routes=uk]") and "Global Business Mobility" in pop.inner_text("[data-routes=uk]"), t[:600])
    pop.select_option("#country-sel", label="Germany"); pop.wait_for_selector("[data-jobloss]", state="attached", timeout=10000)
    jl = pop.locator("[data-jobloss]").first.text_content()
    check("Germany Blue Card shows the sourced grace period", "three months" in jl and "six months" in jl and "source" in jl, jl)
    check("grace period link is the EU page", pop.locator("[data-jobloss] a").first.get_attribute("href").startswith("https://home-affairs.ec.europa.eu/"))
    pop.select_option("#country-sel", label="United Kingdom"); pop.wait_for_timeout(800)
    check("UK has no grace-period line (no Blue Card route)", pop.locator("[data-jobloss]").count() == 0)
    pop2 = open_popup("normal.html")
    check("normal pay range has no heads-up", pop2.locator("#pay-range").count() == 0)
    check("no page errors in the popup", not errs, errs)
ok = all(r[1] for r in R); print("release220:", sum(r[1] for r in R), "passed,", sum(not r[1] for r in R), "failed"); sys.exit(0 if ok else 1)
