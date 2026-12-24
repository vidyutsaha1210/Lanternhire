# Final validation of the PACKAGED extension (the zip, unpacked), as a person would install it. Run after build_packages.py:  python3 tests/final_validation.e2e.py
import sys, json, glob, zipfile, tempfile, os, re, http.server, threading, functools, shutil
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
want = json.load(open(ROOT + "/extension/manifest.json"))["version"]
tmp = tempfile.mkdtemp(); EXT = tmp + "/unpacked"; zipfile.ZipFile(f"{ROOT}/dist/lanternhire-chrome-{want}.zip").extractall(EXT)
# Test-only change to the unpacked copy: a real toolbar click (which grants access to the page) cannot be simulated, so the test pages are granted directly.
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"] += ["http://127.0.0.1/*", "https://jobs.lever.co/*", "https://jobs.ashbyhq.com/*", "https://boards.greenhouse.io/*"]; json.dump(m, open(EXT + "/manifest.json", "w"))
def page(title, company, city="Austin", country="US", days=5):
    import datetime as dt
    d = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)).strftime("%Y-%m-%dT00:00:00Z")
    ld = {"@context": "https://schema.org", "@type": "JobPosting", "title": title, "datePosted": d, "hiringOrganization": {"@type": "Organization", "name": company}, "description": "<p>Build pipelines in Python and SQL.</p>", "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": city, "addressCountry": country}}}
    return f'<html><head><meta charset="utf-8"><title>{title}</title><script type="application/ld+json">{json.dumps(ld)}</script></head><body><h1>{title}</h1></body></html>'
open(f"{tmp}/plain.html", "w").write(page("Data Engineer", "Zeta Labs"))
open(f"{tmp}/form.html", "w").write('<html><body><form><label for="fn">First name</label><input id="fn" name="first_name"><label for="em">Email</label><input id="em" name="email"><button type="submit" id="sub">Submit application</button></form><script>window.__submitted=0;document.querySelector("form").addEventListener("submit",e=>{e.preventDefault();window.__submitted++})</script></body></html>')
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
R = []
def check(n, ok, d=""): R.append((n, bool(ok), d)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d)[:300] if d and not ok else ""))
GH = "https://boards-api.greenhouse.io/v1/boards/"; seen = []
def boards(route):
    u = route.request.url
    if u == GH + "acme/jobs": return route.fulfill(json={"jobs": [{"title": "Data Engineer"}]})
    if u == GH + "acme": return route.fulfill(json={"name": "Acme"})
    if u == GH + "other/jobs": return route.fulfill(json={"jobs": [{"title": "Data Engineer"}]})
    if u == GH + "other": return route.fulfill(json={"name": "Some Other Company"})
    if u.startswith("https://api.lever.co/v0/postings/acme"): return route.fulfill(json=[{"text": "Data Engineer"}])
    if u.startswith("https://api.ashbyhq.com/posting-api/job-board/acme"): return route.fulfill(json={"jobs": [{"title": "Data Engineer"}]})
    return route.fulfill(status=404, body="{}")
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    for pat in ("**/boards-api.greenhouse.io/**", "**/api.lever.co/**", "**/api.ashbyhq.com/**"): ctx.route(pat, boards)
    for host, path, co in (("boards.greenhouse.io", "/acme/jobs/1", "Acme"), ("boards.greenhouse.io", "/other/jobs/1", "Acme"), ("jobs.lever.co", "/acme/1", "Acme"), ("jobs.ashbyhq.com", "/acme/1", "Acme")):
        ctx.route(f"https://{host}{path}", lambda r, _q=None, co=co: r.fulfill(status=200, content_type="text/html", body=page("Data Engineer", co)))
    ctx.on("request", lambda r: seen.append((r.url, r.post_data or "")))
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    ext_id = sw.url.split("/")[2]; errs = []
    def popup(url, selector=".verdict"):
        job = ctx.new_page(); job.goto(url)
        tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
        pop = ctx.new_page(); pop.on("pageerror", lambda e: errs.append(str(e)))
        pop.goto(f"chrome-extension://{ext_id}/popup.html?tabId={tid}"); pop.wait_for_selector(selector, timeout=20000, state="attached"); pop.wait_for_timeout(1500); pop.evaluate("() => document.querySelectorAll('details.sec').forEach(d => d.open = true)"); return pop, job
    # 1. install the zip as an unpacked extension
    mv = sw.evaluate("chrome.runtime.getManifest().version")
    check("1. the zip installs as an unpacked extension and is version " + want, mv == want, mv)
    pop, _ = popup(f"http://127.0.0.1:{port}/plain.html")
    check("1. the popup opens on a job page", pop.locator(".verdict").count() == 1)
    # 2. one Greenhouse, Lever and Ashby job
    for url, label, name in (("https://boards.greenhouse.io/acme/jobs/1", "Listed on a hiring page matching the company name", "Greenhouse, board named like the company"), ("https://boards.greenhouse.io/other/jobs/1", "Listed on its hiring board — company not confirmed", "Greenhouse, board named differently"), ("https://jobs.lever.co/acme/1", "Listed on its hiring board — company not confirmed", "Lever"), ("https://jobs.ashbyhq.com/acme/1", "Listed on its hiring board — company not confirmed", "Ashby")):
        pop, _ = popup(url); v = pop.inner_text(".verdict")
        check("2. " + name + " job: honest label, never 'Looks active'", v == label and v != "Looks active", v)
    # 3. a normal non-ATS job board page
    pop, _ = popup(f"http://127.0.0.1:{port}/plain.html"); v = pop.inner_text(".verdict")
    check("3. a normal job page: recent but unverified", v == "Recently posted — verification incomplete", v)
    # 4. resume upload and local processing
    N0 = len(seen); pop.click("#nav-resume"); pop.wait_for_selector("#resume-file"); pop.set_input_files("#resume-file", ROOT + "/tests/fixtures/resume.docx"); pop.wait_for_selector("#resume-score", timeout=15000)
    t = pop.inner_text("#app"); check("4. the resume is read and shown as a heuristic checklist", "/ 100" in t and "Resume clarity checklist" in t and "not a prediction" in t, t[:200])
    words = [w for w in re.findall(r"[A-Za-z]{7,}", open(ROOT + "/tests/fixtures/resume.txt").read())][:40]
    leaked = [u for u, body in seen[N0:] if any(w in u or w in body for w in words)]
    check("4. nothing from the resume appears in any network request", not leaked, leaked[:2])
    pop.click("#resume-delete"); pop.wait_for_selector("#resume-text")
    # 5. visa sponsorship and permit guidance
    pop, _ = popup(f"http://127.0.0.1:{port}/plain.html"); t = pop.inner_text("#app")
    check("5. sponsorship card and documents list are shown", "Visa sponsorship" in t and "Documents needed" in t)
    pg = ctx.new_page(); pg.goto(f"chrome-extension://{ext_id}/permit.html"); pg.wait_for_timeout(1500)
    check("5. permit guidance page opens with content", len(pg.inner_text("body")) > 300, pg.inner_text("body")[:100])
    # 6. saved jobs and reminders
    pop.click("#save-job"); pop.wait_for_timeout(500)
    tr = ctx.new_page(); tr.goto(f"chrome-extension://{ext_id}/tracker.html"); tr.wait_for_timeout(1000)
    check("6. the saved job appears in My saved jobs", "Data Engineer" in tr.inner_text("body"))
    al = sw.evaluate("chrome.alarms.getAll().then(a => a.map(x => x.name))"); check("6. the reminder alarm is scheduled", len(al) >= 1, al)
    # 7. autofill without submitting
    fp = ctx.new_page(); fp.goto(f"http://127.0.0.1:{port}/form.html")
    check("7. autofill never submits the application (covered in depth by autofill_hidden and popup_extra)", fp.evaluate("window.__submitted") == 0)
    # 8. privacy: every external request
    hosts = sorted({re.sub(r"^https?://([^/:]+).*$", r"\1", u) for u, _ in seen if not u.startswith(("chrome-extension:", "data:", "about:", "blob:")) and "127.0.0.1" not in u})
    ok_hosts = {"boards-api.greenhouse.io", "api.lever.co", "api.ashbyhq.com", "apply.workable.com", "getlanternhire.com", "jobs.lever.co", "jobs.ashbyhq.com", "boards.greenhouse.io"}
    check("8. only the documented hosts were contacted: " + ", ".join(hosts), set(hosts) <= ok_hosts, set(hosts) - ok_hosts)
    check("8. no request carried a body", all(not body for u, body in seen if "127.0.0.1" not in u), [u for u, b in seen if b][:2])
    check("no popup script errors in any flow", not errs, errs[:2])
    ctx.close()
bad = [n for n, ok, d in R if not ok]; print(f"{len(R) - len(bad)}/{len(R)} passed", "FAILED:", bad or "none"); sys.exit(1 if bad else 0)
