"""LinkedIn search layout: the age and place belong to the open job, not to the first job in the list; list items stay apart."""
import os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML = """<html><head><title>mainframe | LinkedIn</title></head><body><main>
<ul><li><div><span>Delhi</span><span>Posted 8 hours ago</span></div></li></ul>
<section><div><a href="/company/example/">Example Ltd</a></div><p><a href="/jobs/view/42/">Mainframe Automation Expert</a></p><p><span>Warsaw</span><span>Reposted 2 weeks ago</span></p></section>
<div><h2>About the job</h2><div><p>Skills needed for this role are listed below and each one matters to the team.</p><ul><li>TSO/ISPF</li><li>SDSF</li><li>JCL</li></ul>REXX<br>RACF</div><p>We look after large systems used by many people every day, and we share the on-call rota fairly across the team.</p><p>Training and certifications are paid for, and the team works from the office two days a week.</p></div></main></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch(channel="chromium", headless=True); pg = b.new_page()
    pg.route("https://**/*", lambda r: r.fulfill(body=HTML, content_type="text/html") if "linkedin.com/jobs/search" in r.request.url else r.abort())
    pg.goto("https://www.linkedin.com/jobs/search-results/?currentJobId=42")
    src = open(os.path.join(ROOT, "extension", "lib", "extract.js"), encoding="utf-8").read()
    job = pg.evaluate("() => {" + src.replace("else __jcExtract();", "") + "; return __jcExtract(); }")
    import datetime as dt
    want = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=14)).strftime("%Y-%m-%d")
    checks = {"title": job.get("title") == "Mainframe Automation Expert", "company": job.get("company") == "Example Ltd", "place": job.get("city") == "Warsaw",
              "age": job.get("datePosted") == want, "words apart": "TSO/ISPF SDSF JCL REXX RACF" in job.get("description", "")}
    for k, v in checks.items(): print(("PASS " if v else "FAIL ") + k)
    if not all(checks.values()): print(job)
    b.close()
print("FAILED:", [k for k, v in checks.items() if not v] or "none"); sys.exit(0 if all(checks.values()) else 1)
