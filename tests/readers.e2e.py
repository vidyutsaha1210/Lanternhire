import sys, http.server, threading, tempfile, os, functools
from playwright.sync_api import sync_playwright
tmp = tempfile.mkdtemp(); os.makedirs(tmp + "/jobs/view")
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp); srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
LONG = " ".join(["Build data pipelines in Python and SQL for the platform team."] * 8)
open(tmp + "/jobs/view/li.html", "w").write('<html><head><title>(3) Senior Dev Engineer | ING Poland | LinkedIn</title></head><body><main><div><a href="https://www.linkedin.com/company/ing/">ING Poland</a><p><span>Warsaw, Mazowieckie, Poland</span> <span>·</span> <span>Reposted 1 week ago</span></p></div><div><span>Posted 2 weeks ago</span></div><div><h2>About the job</h2><div><p>' + LONG + '</p></div></div></main></body></html>')
open(tmp + "/viewjob.html", "w").write('<html><head><meta charset="utf-8"><title>Software Engineer \u2014 nStudio - Remote - Indeed.com</title></head><body><main><h5 data-testid="vj-job-title">Software Engineer \u2014 nStudio - job post</h5><a href="/cmp/DaqScribe">DaqScribe Solutions</a><div>Remote</div><div>' + 'x ' * 3000 + '</div><div>Remote $110,000 \u2013 $145,000 a year</div><div><h2>Full job description</h2><div><p>' + LONG + '</p></div></div></main></body></html>')
R = []
def check(n, ok, d=""): R.append((n, bool(ok), d)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
code = open("extension/lib/extract.js").read()
def run(pg, host):
    c = code.replace("location.hostname", "'" + host + "'")
    return pg.evaluate("(c) => { return (new Function(c.replace(/if \\(typeof module[\\s\\S]*$/, '') + '; return __jcExtract();'))(); }", c)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.goto(f"http://127.0.0.1:{port}/jobs/view/li.html"); r = run(pg, "www.linkedin.com")
    check("linkedin page read", r.get("source") == "page" and r.get("title") == "Senior Dev Engineer" and r.get("company") == "ING Poland", r)
    check("linkedin location and original posted date", r.get("city") == "Warsaw, Mazowieckie, Poland" and len(r.get("datePosted", "")) == 10, r)
    check("linkedin description from About the job", "Python" in r.get("description", "") and len(r.get("description", "")) > 300, r)
    pg.goto(f"http://127.0.0.1:{port}/viewjob.html"); r = run(pg, "www.indeed.com")
    check("indeed page read", r.get("source") == "page" and r.get("title") == "Software Engineer \u2014 nStudio" and r.get("company") == "DaqScribe Solutions" and r.get("city") == "Remote", r)
    check("indeed has no invented date", r.get("datePosted") == "", r)
    check("indeed description and pay seen", "Python" in r.get("description", "") and r.get("hasSalary") is True, r)
    pg.goto(f"http://127.0.0.1:{port}/jobs/view/li.html"); r = run(pg, "example.com")
    check("other hosts not read by the page fallback", r.get("source") == "none", r)
    b.close()
bad = [n for n, ok, d in R if not ok]; print("FAILED:", bad or "none"); sys.exit(1 if bad else 0)
