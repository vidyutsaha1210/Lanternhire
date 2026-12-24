import json, http.server, threading, tempfile, os, functools, shutil
from playwright.sync_api import sync_playwright
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("http://127.0.0.1/*"); json.dump(m, open(EXT + "/manifest.json", "w"))
ld = {"@context": "https://schema.org", "@type": "JobPosting", "title": "Data Engineer", "datePosted": "2026-12-01T00:00:00Z", "hiringOrganization": {"@type": "Organization", "name": "Acme Robotics Ltd"},
      "description": "<p>Build data pipelines in Python and SQL for our platform team. You will own jobs end to end and work with analysts every day.</p>",
      "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": "London", "addressCountry": "GB"}}}
open(f"{tmp}/j.html", "w").write(f'<html><head><meta charset="utf-8"><title>Data Engineer</title><script type="application/ld+json">{json.dumps(ld)}</script></head><body><h1>Data Engineer</h1></body></html>')
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp); srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
sh = functools.partial(http.server.SimpleHTTPRequestHandler, directory="site"); ssrv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), sh); sport = ssrv.server_address[1]
threading.Thread(target=ssrv.serve_forever, daemon=True).start()
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d)[:300] if d and not ok else ""))
TILES = ["save-job", "open-tracker", "open-permit", "open-compare", "quick-copy", "fill-details", "find-people", "cover-letter"]
with sync_playwright() as p:
    for scheme in ("light", "dark"):
        ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, color_scheme=scheme, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"], viewport={"width": 420, "height": 900})
        for u in ("**/boards-api.greenhouse.io/**", "**/api.lever.co/**", "**/api.ashbyhq.com/**"): ctx.route(u, lambda r: r.fulfill(status=404, body="{}"))
        sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000); ext_id = sw.url.split("/")[2]; errs = []
        job = ctx.new_page(); job.goto(f"http://127.0.0.1:{port}/j.html")
        tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
        pop = ctx.new_page(); pop.on("pageerror", lambda e: errs.append(str(e))); pop.goto(f"chrome-extension://{ext_id}/popup.html?tabId={tid}")
        pop.wait_for_selector(".verdict, #app h1", timeout=20000); pop.evaluate("() => document.querySelectorAll(\'details.sec\').forEach(d => d.open = true)"); pop.wait_for_timeout(1500)
        pb = pop.locator("button.btn.primary").first
        check(f"{scheme}: main button is a pill with gradient", pb.count() and pb.evaluate("e => getComputedStyle(e).borderRadius") != "0px" and "gradient" in pb.evaluate("e => getComputedStyle(e).backgroundImage"))
        cols = {}
        for t in TILES:
            el = pop.locator("#" + t)
            if el.count(): cols[t] = el.evaluate("e => getComputedStyle(e).getPropertyValue('--c').trim()")
        check(f"{scheme}: all 8 tiles found and coloured", len(cols) == 8 and all(cols.values()), cols)
        check(f"{scheme}: four colour groups", len(set(cols.values())) == 4, cols)
        check(f"{scheme}: tiles keep their text labels", all(pop.locator("#" + t).inner_text().strip() for t in TILES if pop.locator("#" + t).count()))
        check(f"{scheme}: footer link opens the support page", pop.locator("#foot a").get_attribute("href") == "https://getlanternhire.com/support/")
        check(f"{scheme}: no horizontal scroll in popup", pop.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"))
        check(f"{scheme}: no popup errors", not errs, errs)
        ctx.close()
    b = p.chromium.launch()
    for scheme in ("light", "dark"):
        for w in (360, 768, 1280):
            pg = b.new_page(viewport={"width": w, "height": 800}, color_scheme=scheme); pg.goto(f"http://127.0.0.1:{sport}/support/index.html"); pg.wait_for_timeout(200)
            check(f"site {scheme} {w}px: support page has no sideways scroll", pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"))
            check(f"site {scheme} {w}px: buttons are pills", pg.locator(".tile a.pill").first.evaluate("e => parseFloat(getComputedStyle(e).borderTopLeftRadius) >= 20"))
            pg.close()
    pg = b.new_page(); pg.goto(f"http://127.0.0.1:{sport}/support/index.html")
    check("site: nav Get it on Chrome text is dark on the gradient", pg.locator("nav .links a.pill").evaluate("e => getComputedStyle(e).color") == "rgb(22, 26, 69)", pg.locator("nav .links a.pill").evaluate("e => getComputedStyle(e).color"))
    check("site: two cards (no donation card yet)", pg.locator(".tile").count() == 2)
    pg.goto(f"http://127.0.0.1:{sport}/index.html"); check("site: homepage nav button text is dark", pg.locator("nav .links a.pill").evaluate("e => getComputedStyle(e).color") == "rgb(22, 26, 69)"); check("site: homepage main button is a pill with gradient", "gradient" in pg.locator("a.b1").evaluate("e => getComputedStyle(e).backgroundImage") and pg.locator("a.b1").evaluate("e => getComputedStyle(e).color") == "rgb(22, 26, 69)"); check("site: homepage button style loaded", "gradient" in pg.locator("a.pill").first.evaluate("e => getComputedStyle(e).backgroundImage"))
    b.close()
print(f"{sum(R)}/{len(R)} passed"); raise SystemExit(0 if all(R) else 1)
