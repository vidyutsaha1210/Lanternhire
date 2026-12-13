import os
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

open(f"{tmp}/gh.html", "w").write('<html><head><title>Job Application for Data Engineer at Acme Robotics</title><meta property="og:title" content="Data Engineer"></head><body><h1 class="job__title">Data Engineer</h1><div class="job__location">Anywhere in the United States</div><div class="job__description body"><p>Build pipelines in Python and SQL.</p><h3>Requirements</h3><ul><li>3 years of Python</li><li>SQL</li></ul></div></body></html>')
os.makedirs(f"{tmp}/gusto/jobs/123", exist_ok=True); open(f"{tmp}/gusto/jobs/123/index.html", "w").write('<html><head><title>page_title</title></head><body><img alt="Gusto, Inc. Logo"><div class="job__title"><h1>Partner Manager</h1><div class="job__location">Denver, CO - Hybrid</div></div><div class="job__description">' + "Build things. " * 40 + '</div></body></html>')
open(f"{tmp}/ngl", "w") if False else None
open(f"{tmp}/gh2.html", "w").write('<html><head><title>Job Application for AI Safety Fellow at Anthropic</title></head><body><div class="job__title"><h1>AI Safety Fellow</h1><div>London, UK; San Francisco, CA</div></div><div class="job__description body"><p>Python research.</p></div></body></html>')
R=[]
def check(n, ok, d=""): R.append((n, bool(ok), d)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    # the page-reading fallback only applies on greenhouse.io hosts: test it by running the function with a spoofed hostname
    pg = ctx.new_page(); pg.goto(f"http://127.0.0.1:{port}/gh.html")
    code = open("extension/lib/extract.js").read().replace("location.hostname", "'job-boards.greenhouse.io'")
    r = pg.evaluate("(c) => { return (new Function(c.replace(/if \\(typeof module[\\s\\S]*$/, '') + '; return __jcExtract();'))(); }", code)
    check("greenhouse page without schema data is read from the page", r.get("source") == "page" and r.get("title") == "Data Engineer" and r.get("company") == "Acme Robotics", r)
    check("location and description read", "United States" in r.get("city", "") and "Python" in r.get("description", ""), r)
    pg.goto(f"http://127.0.0.1:{port}/gh2.html")
    r3 = pg.evaluate("(c) => { return (new Function(c.replace(/if \\(typeof module[\\s\\S]*$/, '') + '; return __jcExtract();'))(); }", code)
    check("title does not include the location", r3.get("title") == "AI Safety Fellow" and "London" in r3.get("city", ""), r3)
    pg.goto(f"http://127.0.0.1:{port}/gusto/jobs/123/")
    r4 = pg.evaluate("(c) => { return (new Function(c.replace(/if \\(typeof module[\\s\\S]*$/, '') + '; return __jcExtract();'))(); }", code)
    check("placeholder page title: company from the logo text", r4.get("source") == "page" and r4.get("company") == "Gusto, Inc." and r4.get("title") == "Partner Manager", r4)
    r2 = pg.evaluate("(c) => { return (new Function(c.replace(/if \\(typeof module[\\s\\S]*$/, '') + '; return __jcExtract();'))(); }", open("extension/lib/extract.js").read())
    check("same page on another host stays 'none'-style (no fallback)", r2.get("source") == "none", r2)
bad=[n for n,ok,d in R if not ok]; print("FAILED:", bad or "none"); sys.exit(1 if bad else 0)
