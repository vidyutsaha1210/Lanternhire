"""Job boards that hold the ad outside "description" (Pracuj.pl) or mark it up as RDFa (Canada Job Bank)."""
import json, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LD = {"@context": "https://schema.org", "@type": "JobPosting", "title": "Senior Developer", "hiringOrganization": {"name": "Example"}, "datePosted": "2026-11-26", "description": None,
      "responsibilities": "Look after the billing programs and improve how fast they run.", "experienceRequirements": "Strong COBOL, JCL and DB2.", "jobBenefits": ["Remote work"]}
PAGES = {
    "https://www.pracuj.pl/praca/x,oferta,1": '<html><body><h1>Senior Developer</h1><script type="application/ld+json">' + json.dumps(LD) + "</script></body></html>",
    "https://www.jobbank.gc.ca/jobsearch/jobposting/1": """<html><body><div typeof="JobPosting" vocab="http://schema.org/"><h1><span property="title">developer, software</span></h1>
<span property="datePosted">Posted on December 22, 2026</span><span property="hiringOrganization"><span property="name">Example TV <a href="#">This link will open in a new window</a></span></span>
<span property="addressLocality">Granby</span><span property="addressRegion">QC</span><span property="baseSalary"><span property="currency" content="CAD">$</span><span property="minValue">30.00</span> to <span property="maxValue">45.00</span> <span property="unitText">HOUR</span></span>
<div property="responsibilities"><h3>Tasks</h3><ul><li>Write code</li><li>Test code</li></ul></div><div property="skills"><span>Linux</span></div></div></body></html>"""}
PAGES["https://www.net-empregos.com/1/x/"] = '<html><body><script type="application/ld+json">{"@type":"JobPosting","title":"Developer","description":"Two\nlines\tof text"}</script></body></html>'
src = open(os.path.join(ROOT, "extension", "lib", "extract.js"), encoding="utf-8").read()
checks = {}
with sync_playwright() as p:
    b = p.chromium.launch(channel="chromium", headless=True); pg = b.new_page()
    pg.route("https://**/*", lambda r: r.fulfill(body=PAGES[r.request.url], content_type="text/html") if r.request.url in PAGES else r.abort())
    jobs = []
    for url in PAGES:
        pg.goto(url); jobs.append(pg.evaluate("() => {" + src.replace("else __jcExtract();", "") + "; return __jcExtract(); }"))
    pl, ca, pt = jobs
    checks = {"broken line breaks": pt.get("title") == "Developer" and "lines" in pt.get("description", ""), "pracuj ad text": all(w in pl["description"] for w in ("billing programs", "COBOL", "Remote work")),
              "jobbank read": ca.get("title") == "developer, software" and ca.get("company") == "Example TV", "jobbank date": ca.get("datePosted") == "2026-12-22",
              "jobbank pay": ca.get("salary") == {"min": 30, "max": 45, "currency": "CAD", "period": "HOUR"}, "jobbank country": ca.get("country") == "CA",
              "jobbank text": "Write code Test code" in ca.get("description", "") and "Linux" in ca.get("description", "")}
    for k, v in checks.items(): print(("PASS " if v else "FAIL ") + k)
    if not all(checks.values()): print(jobs)
    b.close()
print("FAILED:", [k for k, v in checks.items() if not v] or "none"); sys.exit(0 if all(checks.values()) else 1)
