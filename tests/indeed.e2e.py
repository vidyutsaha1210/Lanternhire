"""The newer Indeed job page: style blocks inside the description must not become part of the ad text."""
import os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML = """<html><head><title>Mainframe Batch Support - Telangana - Indeed.com</title></head><body><h1>Mainframe Batch Support</h1>
<div data-testid="company-info-metadata"><a>Example Ltd</a><span>3.8</span><span>Telangana</span></div>
<div data-testid="viewjob-job-content"><h2>Full job description</h2><style>#x { font-family: Helvetica, Arial, Roboto; margin: 0 }</style><p>Monitor mainframe batch jobs with TWS and Control-M.</p><ul><li>TSO/ISPF</li><li>SDSF</li><li>JCL</li></ul>REXX<br>RACF</div></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch(channel="chromium", headless=True); pg = b.new_page()
    pg.route("https://**/*", lambda r: r.fulfill(body=HTML, content_type="text/html") if "indeed.com/viewjob" in r.request.url else r.abort())
    pg.goto("https://in.indeed.com/viewjob?jk=1")
    src = open(os.path.join(ROOT, "extension", "lib", "extract.js"), encoding="utf-8").read()
    job = pg.evaluate("() => {" + src.replace("else __jcExtract();", "") + "; return __jcExtract(); }")
    d = job.get("description", "")
    ok = "Monitor mainframe batch jobs" in d and "Helvetica" not in d and "TSO/ISPF SDSF JCL REXX RACF" in d and job.get("title") == "Mainframe Batch Support" and job.get("company") == "Example Ltd"
    print(("PASS " if ok else "FAIL ") + "Indeed ad text has no style rules " + ("" if ok else str(job)[:600])); b.close()
print("FAILED:", "none" if ok else "indeed"); sys.exit(0 if ok else 1)
