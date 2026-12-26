# "Say it once" in a real browser: the approved example, permissions, undo, privacy. Run from the repo root.
import json, os, shutil, tempfile, time
from playwright.sync_api import sync_playwright
EXT = tempfile.mkdtemp() + "/ext"; shutil.copytree("extension", EXT); SHOTS = os.environ.get("SHOTS", "")
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("https://jobs.example.org/*"); json.dump(m, open(EXT + "/manifest.json", "w"))  # the permission prompt cannot be clicked in a test
R = []
def check(n, ok, d=""): R.append(ok); print(("PASS " if ok else "FAIL ") + n + ("" if ok else " - " + str(d)[:1500]))
now = int(time.time() * 1000); day = 86400000
def job(i, title, company, status, age, **kw):
    j = {"id": i, "url": f"https://jobs.example.org/{i}", "title": title, "company": company, "savedAt": now - age * day, "status": status, "verdict": "", "match": None, "note": "", "followUp": None, "lastChecked": None, "liveState": "unknown"}; j.update(kw); return j
jobs = [job("j1", "Backend Engineer III", "Monzo", "saved", 2), job("j2", "Principal Engineer", "Fin", "saved", 3), job("j3", "Data Engineer", "Adyen", "applied", 18), job("j4", "Analyst <img src=x onerror=window.__pwn=1>", "Insify", "saved", 5)]
ads = {"j1": "Requirements: Python, SQL, Kafka, Kubernetes. The salary is £85,000 - £110,000 a year.", "j2": "Requirements: Java and AWS. Pay a registration fee by gift card to apply. Contact us on Telegram.", "j3": "Requirements: Python, Spark, Airflow, Kafka, SQL."}
resume = {"text": "Senior engineer. Python and SQL for 8 years. Docker. Bachelor degree in computer science.", "name": "r.txt", "addedAt": now, "analysis": {"stats": {"years": 8}}}
def route(r):
    u = r.request.url
    if u == "https://jobs.example.org/j2": return r.fulfill(status=404, body="gone")
    if u.startswith("https://jobs.example.org/"): return r.fulfill(status=200, content_type="text/html", body='<html><head><script type="application/ld+json">{"@type":"JobPosting","title":"x"}</script></head><body>' + "Apply now. " * 50 + "</body></html>")
    if u.startswith("https://boards-api.greenhouse.io/v1/boards/adyen/jobs"): return r.fulfill(json={"jobs": [{"title": "Data Engineer", "absolute_url": "https://job-boards.greenhouse.io/adyen/jobs/1", "location": {"name": "Amsterdam"}}, {"title": "Sales Lead", "absolute_url": "https://job-boards.greenhouse.io/adyen/jobs/2"}]}, headers={"access-control-allow-origin": "*"})
    return r.fulfill(status=404, body="{}")
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"], viewport={"width": 620, "height": 900})
    outside = []
    ctx.on("request", lambda q: outside.append(q.url) if q.url.startswith("http") else None); ctx.route("https://**/*", route)
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000); eid = sw.url.split("/")[2]
    time.sleep(1); sw.evaluate("async (o)=>{await chrome.storage.local.set(o)}", {"tracker": {"jobs": jobs}, "adtext": ads, "resume": resume})
    pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.goto(f"chrome-extension://{eid}/say.html")
    pg.fill("#cmd", "Check my saved jobs, drop the fake-looking ones, tell me where my resume is weak and remind me to follow up")
    if SHOTS: pg.screenshot(path=SHOTS + "/1-say.png", full_page=True)
    pg.click("#plan"); pg.wait_for_selector("#understood .card"); u = pg.inner_text("#understood")
    check("four tasks listed, nothing unknown", "4 tasks" in u and "Not understood: nothing" in u, u)
    if SHOTS: pg.screenshot(path=SHOTS + "/2-understood.png", full_page=True)
    outside.clear(); pg.click("#understood .btn.primary"); pg.wait_for_selector("#report .card:nth-child(4)", timeout=60000); r = pg.inner_text("#report")
    if SHOTS: pg.screenshot(path=SHOTS + "/3-report.png", full_page=True)
    check("the closed job is found by the check", "3 still shown, 1 looks closed" in r, r)
    check("it asks before closing anything", "Needs your OK" in r and next(j for j in sw.evaluate("async()=>(await chrome.storage.local.get('tracker')).tracker.jobs") if j["id"] == "j2")["status"] == "saved", r)
    check("resume gaps say what was not read", "Partly done · Resume (3 of 4 jobs)" in r and "kubernetes" in r.lower(), r)
    check("follow-up reminder is set", "Reminder set for Monday" in r, r)
    check("only the saved job links were opened", all(x.startswith("https://jobs.example.org/") for x in outside), outside)
    status = lambda i: next(j for j in sw.evaluate("async()=>(await chrome.storage.local.get('tracker')).tracker.jobs") if j["id"] == i)
    pg.get_by_role("button", name="Mark as closed").first.click(); pg.wait_for_timeout(300); closed = [j["id"] for j in sw.evaluate("async()=>(await chrome.storage.local.get('tracker')).tracker.jobs") if j["status"] == "closed"]
    pg.get_by_role("button", name="Undo").nth(0).click(); pg.wait_for_timeout(300)
    check("mark as closed works and can be undone", len(closed) == 1 and status(closed[0])["status"] == "saved", closed)
    pg.fill("#cmd", "does Monzo sponsor visas, find data engineer openings at Adyen, cover letter for Monzo, rank my jobs, apply to all of them"); pg.click("#plan"); pg.wait_for_selector("#understood .card")
    u = pg.inner_text("#understood"); check("applying is not understood", "apply to all of them" in u, u)
    pg.click("#understood .btn.primary"); pg.wait_for_selector("#report .card:nth-child(4)", timeout=60000); r = pg.inner_text("#report")
    if SHOTS: pg.screenshot(path=SHOTS + "/4-more.png", full_page=True)
    check("sponsor lookup finds the legal name", "monzo bank" in r, r); check("openings are listed", "Data Engineer" in r and "1 of 2 open roles match" in r, r)
    check("cover letter is partly done with brackets", "Partly done · Cover letter: Monzo" in r and "Dear Hiring Team at Monzo" in pg.input_value("#report textarea"), r)
    check("ranking uses the resume", "Best matches" in r, r)
    check("no script runs from a job title, no page errors", not pg.evaluate("window.__pwn") and not errs, errs)
    check("microphone stays hidden without on-device speech", pg.is_hidden("#speak") or pg.evaluate("!!(window.SpeechRecognition||window.webkitSpeechRecognition||{}).available"), "")
    ctx.close()
print("FAILED:", "none" if all(R) else R.count(False))
if not all(R): raise SystemExit(1)
