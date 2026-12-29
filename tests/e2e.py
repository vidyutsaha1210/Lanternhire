import sys, json, http.server, threading, tempfile, os, datetime as dt, functools
from playwright.sync_api import sync_playwright
import shutil
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
# Test-only copy: grant the local test pages directly, because a real click on the toolbar button (which grants access) cannot be simulated.
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("http://127.0.0.1/*"); json.dump(m, open(EXT + "/manifest.json", "w"))
def iso(d): return (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=d)).strftime("%Y-%m-%dT00:00:00Z")
def page(title, company, days, extra=""):
    ld = {"@context": "https://schema.org", "@type": "JobPosting", "title": title, "datePosted": iso(days), "hiringOrganization": {"@type": "Organization", "name": company}, "description": "<p>About the role.</p><h3>Requirements</h3><ul><li>5+ years experience building data platforms</li><li>Python, SQL and Kafka</li><li>Docker and Kubernetes</li><li>Bachelor degree in computer science</li></ul>",
          "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": "Austin", "addressRegion": "TX", "addressCountry": "US"}}}
    ld.update(json.loads(extra or "{}"))
    return f'<html><head><title>{title}</title><script type="application/ld+json">{json.dumps(ld)}</script></head><body><h1>{title}</h1></body></html>'
open(f"{tmp}/fresh.html", "w").write(page("Data Engineer", "Acme Robotics, Inc.", 5))
open(f"{tmp}/old.html", "w").write(page("Data Engineer", "Zeta Labs", 120))
open(f"{tmp}/expired.html", "w").write(page("Data Engineer", "Zeta Labs", 20, json.dumps({"validThrough": iso(3)})))
open(f"{tmp}/plain.html", "w").write("<html><head><title>Blog post</title></head><body>hi</body></html>")
open(f"{tmp}/evil.html", "w").write(page("<img src=x onerror=window.__pwn=1>", "<b>Bad</b> Co", 3))
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp); srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
R = []; 
def check(n, ok, d=""): R.append((n, bool(ok), d)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
def mock_ats(route):
    u = route.request.url
    if u.split("?")[0].endswith("boards-api.greenhouse.io/v1/boards/acmerobotics"): return route.fulfill(json={"name": "Acme Robotics"})
    if "boards-api.greenhouse.io/v1/boards/acmerobotics/" in u: return route.fulfill(json={"jobs": [{"title": "Data Engineer"}, {"title": "Sales Lead"}]})
    if "boards-api.greenhouse.io/v1/boards/zetalabs/" in u: return route.fulfill(json={"jobs": [{"title": "Sales Lead"}]})
    return route.fulfill(status=404, body="{}")
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", "--host-resolver-rules=MAP getlanternhire.com 0.0.0.0", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    ctx.route("**/boards-api.greenhouse.io/**", mock_ats); ctx.route("**/api.lever.co/**", mock_ats); ctx.route("**/api.ashbyhq.com/**", mock_ats); ctx.route("**/apply.workable.com/**", mock_ats)
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    ext_id = sw.url.split("/")[2]; errs = []
    def open_popup(name):
        job = ctx.new_page(); job.goto(f"http://127.0.0.1:{port}/{name}")
        tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
        pop = ctx.new_page(); pop.on("pageerror", lambda e: errs.append(str(e))); pop.goto(f"chrome-extension://{ext_id}/popup.html?tabId={tid}")
        pop.wait_for_selector(".verdict, #app h1", timeout=20000); pop.wait_for_timeout(500); return pop
    pop = open_popup("fresh.html"); t0 = pop.inner_text("#app")
    check("first screen shows the job check without a resume", "Data Engineer" in t0 and "Add your resume" in t0, t0[:60])
    pop.click("#nav-resume"); pop.wait_for_selector("#resume-file")
    t1 = pop.inner_text("#app"); check("Add resume tab asks for the resume", "Start with your resume" in t1 and "never uploaded" in t1, t1[:60])
    pop.set_input_files("#resume-file", "tests/fixtures/resume.docx"); pop.wait_for_selector("#resume-score", timeout=15000)
    check("docx resume upload gets a rating", "/ 100" in pop.inner_text("#resume-score"), pop.inner_text("#app")[:80])
    pop.screenshot(path=tempfile.gettempdir() + "/shot_resume.png", full_page=True)
    pop.click("#resume-delete"); pop.wait_for_selector("#resume-text"); pop.fill("#resume-text", open("tests/fixtures/resume.txt").read()); pop.click("#resume-save"); pop.wait_for_selector("#resume-score")
    check("pasted resume also works", "/ 100" in pop.inner_text("#resume-score"))
    pop.click("#nav-job"); pop.wait_for_selector("#advice"); pop.evaluate("()=>document.querySelectorAll('details').forEach(d=>d.open=true)"); pop.wait_for_timeout(500)
    v = pop.text_content(".verdict"); txt = pop.inner_text("#app")
    check("advice shown for a fresh matching job", "apply" in pop.inner_text("#advice").lower(), pop.inner_text("#advice"))
    check("match card shows matched and missing words", "In your resume" in txt and "Not found in your resume" in txt)
    check("internal-hire section shown", "filled from inside" in txt.lower())
    check("fresh job on a board that only matches by name = listed, not Looks active", "Listed on a hiring page matching the company name" in txt and "Looks active" not in txt, v)
    check("shows title and company", "Data Engineer" in txt and "Acme Robotics" in txt)
    check("says it is not proof", "not proof" in txt); check("privacy line shown", "stay on your device" in txt)
    check("pay line shown", pop.locator("#pay").count() == 1 and "Pay" in pop.inner_text("#pay"))
    check("scam warning card shown", pop.locator("#scam").count() == 1)
    pop.click("#save-job"); pop.wait_for_timeout(300)
    check("save button turns to Saved", "Saved" in pop.inner_text("#save-job"))
    evd = pop.evaluate("new Promise(r=>chrome.storage.local.get('tracker',(o)=>r(o.tracker.jobs[0].evidence||null)))")
    check("saving also keeps a dated record on this device", evd and evd["day"] and evd["appVersion"] == json.load(open(os.path.join(os.path.dirname(__file__), "..", "extension", "manifest.json")))["version"] and "sponsor" in evd, evd)
    check("compare button present", pop.locator("#open-compare").count() == 1)
    check("copy-missing button present", pop.locator("#next-step button").count() == 1 and "missing skill" in pop.inner_text("#next-step"))
    pop.click("#needs-sponsor"); pop.wait_for_selector(".verdict"); pop.wait_for_timeout(400)
    st = pop.evaluate("new Promise(r=>chrome.storage.local.get(['settings','tracker'],r))")
    check("tracker saved one job on device", len(st.get("tracker", {}).get("jobs", [])) == 1, st)
    check("settings merge keeps needsSponsorship", st.get("settings", {}).get("needsSponsorship") is True, st)
    pop.screenshot(path=tempfile.gettempdir() + "/shot_fresh.png", full_page=True)
    pop = open_popup("old.html"); v = pop.text_content(".verdict"); check("120-day job on an unverified board is never Likely stale (age alone, no confirmed closure)", v != "Likely stale", v)
    pop = open_popup("expired.html"); v = pop.text_content(".verdict"); check("expired posting = Likely closed, end date passed", v == "Likely closed: its end date has passed", v)
    pop = open_popup("plain.html"); t2 = pop.inner_text("#app"); check("non-job page says no job found", "No job found" in t2, t2[:80])
    pop = open_popup("evil.html"); check("markup in job title is not executed", pop.evaluate("() => window.__pwn === undefined") and "<img" in pop.inner_text("#app"))
    pop = open_popup("fresh.html"); pop.wait_for_timeout(300)
    hist = sw.evaluate("async () => (await chrome.storage.local.get('history')).history")
    check("history saved on device only", hist and len(hist) >= 2, str(hist)[:80])
    check("no popup script errors", not errs, errs)
    ctx.close()
srv.shutdown(); bad = [r for r in R if not r[1]]; print(f"{len(R)-len(bad)}/{len(R)} passed"); sys.exit(1 if bad else 0)
