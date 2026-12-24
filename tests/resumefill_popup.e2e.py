"""1.8: Fill from my resume in the real extension: upload a resume, review the profile, fill a real application page. Dummy data only."""
import sys, json, http.server, threading, tempfile, os, functools, shutil
from playwright.sync_api import sync_playwright
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("http://127.0.0.1/*"); json.dump(m, open(EXT + "/manifest.json", "w"))
FORM = r'''<html><head><meta charset="utf-8"><style>
body{margin:0;font:14px sans-serif;background:#fff;color:#111} label{display:block;margin-top:6px} input,select,textarea{border:1px solid #888;padding:3px;background:#fff;color:#111}
.dz{border:1px dashed #666;padding:14px;width:300px;margin:6px 0} .vh{position:absolute;opacity:0;width:1px;height:1px}
</style><script type="application/ld+json">{"@context":"https://schema.org","@type":"JobPosting","title":"Data Analyst","datePosted":"2026-12-01T00:00:00Z","hiringOrganization":{"@type":"Organization","name":"Acme Robotics Ltd"},"description":"<p>Work with SQL and Python.</p>","jobLocation":{"@type":"Place","address":{"@type":"PostalAddress","addressLocality":"Berlin","addressCountry":"DE"}}}</script></head><body><form onsubmit="return false"><h1>Data Analyst</h1>
<label for="fn">First name*</label><input id="fn" required>
<label for="ln">Last name*</label><input id="ln" required>
<label for="em">Email*</label><input id="em" type="email" required>
<label for="ph">Phone</label><input id="ph" type="tel">
<label for="loc">Current location</label><input id="loc">
<label for="ctry">Country</label><select id="ctry"><option value="">Select...</option><option value="us">United States</option><option value="de">Germany</option><option value="in">India</option></select>
<label for="cc">Current company</label><input id="cc">
<label for="ct">Current title</label><input id="ct">
<div class="dz"><label for="cv" id="cvl">Resume/CV</label><input id="cv" class="vh" type="file" accept=".pdf,.docx,.txt"></div>
<div class="dz"><label for="cl">Cover letter</label><input id="cl" type="file"></div>
<div style="display:none"><label for="hcv">Resume</label><input id="hcv" type="file"></div>
<fieldset id="work"><legend>Employment history</legend>
<div class="row"><label for="c1">Company</label><input id="c1"><label for="t1">Title</label><input id="t1"><label for="s1">Start date</label><input id="s1" placeholder="MM/YYYY"><label for="e1">End date</label><input id="e1" placeholder="MM/YYYY"></div>
<button type="button" id="addwork">Add another</button></fieldset>
<fieldset id="edu"><legend>Education</legend>
<div class="row"><label for="sc1">School</label><input id="sc1"><label for="dg1">Degree</label><select id="dg1"><option value="">Select...</option><option value="hs">High School</option><option value="b">Bachelor's Degree</option><option value="m">Master's Degree</option><option value="p">Doctorate</option></select></div>
<button type="button" id="addedu">Add another</button></fieldset>
<label for="hid" style="opacity:0">Company</label><input id="hid" style="opacity:0">
<fieldset><legend>Are you legally authorized to work in this country?*</legend><label><input type="radio" name="auth" value="y"> Yes</label><label><input type="radio" name="auth" value="n"> No</label></fieldset>
<label for="spons">Will you now or in the future require visa sponsorship?*</label><select id="spons"><option value="">Select...</option><option>Yes</option><option>No</option></select>
<label for="gen">Gender</label><select id="gen"><option value="">Select...</option><option>Female</option><option>Male</option></select>
<label for="sal">Desired salary</label><input id="sal">
<label for="ach">Describe your biggest achievement*</label><textarea id="ach" required></textarea>
<label for="pw">Password</label><input id="pw" type="password">
<button type="submit" id="sub">Submit application</button></form>
<script>window.__submitted=0;var f=document.querySelector("form");f.addEventListener("submit",function(e){e.preventDefault();window.__submitted++});
var n=1;document.getElementById("addwork").onclick=function(){n++;var d=document.createElement("div");d.className="row";d.innerHTML='<label for="c'+n+'">Company</label><input id="c'+n+'"><label for="t'+n+'">Title</label><input id="t'+n+'"><label for="s'+n+'">Start date</label><input id="s'+n+'" placeholder="MM/YYYY"><label for="e'+n+'">End date</label><input id="e'+n+'" placeholder="MM/YYYY">';this.parentNode.insertBefore(d,this)};
var k=1;document.getElementById("addedu").onclick=function(){k++;var d=document.createElement("div");d.className="row";d.innerHTML='<label for="sc'+k+'">School</label><input id="sc'+k+'"><label for="dg'+k+'">Degree</label><select id="dg'+k+'"><option value="">Select...</option><option value="b">Bachelor\'s Degree</option><option value="m">Master\'s Degree</option></select>';this.parentNode.insertBefore(d,this)};
</script></body></html>'''
open(tmp + "/apply.html", "w").write(FORM)
RES = """ASHA RAO
Berlin, Germany | +49 151 2345 6789 | asha.rao@example.com | linkedin.com/in/asharao

EXPERIENCE
Senior Analyst, Northwind Ltd
Mar 2022 - Present
- Built dashboards
Analyst | Contoso GmbH | Jun 2019 - Feb 2022
- Wrote SQL
Intern at Fabrikam
2018 - 2019

EDUCATION
MSc Data Science, TU Berlin University 2017 - 2019
BSc Statistics
Delhi University, 2014 - 2017

SKILLS
SQL, Python, Tableau
"""
open(tmp + "/Asha-Rao-Resume.txt", "w").write(RES)
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d)[:300] if d and not ok else ""))
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    for u in ("**/boards-api.greenhouse.io/**", "**/api.lever.co/**", "**/api.ashbyhq.com/**"): ctx.route(u, lambda r: r.fulfill(status=404, body="{}"))
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    ext_id = sw.url.split("/")[2]; errs = []
    job = ctx.new_page(); job.goto(f"http://127.0.0.1:{port}/apply.html")
    tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
    pop = ctx.new_page(); pop.on("pageerror", lambda e: errs.append(str(e))); pop.goto(f"chrome-extension://{ext_id}/popup.html?tabId={tid}")
    pop.wait_for_selector(".verdict, #app h1", timeout=20000); pop.evaluate("() => document.querySelectorAll(\'details.sec\').forEach(d => d.open = true)"); pop.wait_for_timeout(800)
    check("no resume yet: no fill card content", pop.locator("#resume-fill").count() == 0)
    pop.click("#nav-resume"); pop.wait_for_selector("#resume-file"); pop.set_input_files("#resume-file", tmp + "/Asha-Rao-Resume.txt"); pop.wait_for_selector("#resume-score", timeout=15000)
    st = sw.evaluate("async () => await chrome.storage.local.get(['jc_resume_profile','resumeFile'])")
    check("the profile and the file are saved on the device", st.get("jc_resume_profile", {}).get("name") == "Asha Rao" and st.get("resumeFile", {}).get("name") == "Asha-Rao-Resume.txt" and st["jc_resume_profile"]["reviewed"] is False, st.get("jc_resume_profile"))
    pop.click("#nav-job"); pop.wait_for_selector("#resume-fill", timeout=15000); pop.wait_for_timeout(300)
    check("fill card asks for a review first", "Review profile first" in pop.inner_text("#resume-fill-card"), pop.inner_text("#resume-fill-card"))
    pop.click("#resume-fill"); pop.wait_for_selector("#pf-name")
    check("review screen shows what was read", pop.input_value("#pf-name") == "Asha Rao" and pop.input_value("#pf-email") == "asha.rao@example.com" and pop.input_value("#pf-city") == "Berlin" and pop.input_value("#pf-jc0") == "Northwind Ltd" and pop.input_value("#pf-jt1") == "Analyst" and pop.input_value("#pf-ss1") == "Delhi University", None)
    check("review screen lists three jobs and two schools", pop.locator("input[id^=pf-jt]").count() == 3 and pop.locator("input[id^=pf-ss]").count() == 2)
    pop.fill("#pf-jc2", "Fabrikam Inc"); pop.click("#pf-ok"); pop.wait_for_selector("#resume-fill", timeout=15000); pop.wait_for_timeout(400)
    st = sw.evaluate("async () => (await chrome.storage.local.get('jc_resume_profile')).jc_resume_profile")
    check("Looks right saves the correction and marks it reviewed", st["reviewed"] is True and st["jobs"][2]["company"] == "Fabrikam Inc", st)
    check("card now says the profile is ready", "Profile ready" in pop.inner_text("#resume-fill-card") and "3 jobs, 2 schools" in pop.inner_text("#resume-fill-card"), pop.inner_text("#resume-fill-card"))
    pop.click("#resume-fill"); pop.wait_for_selector("#resume-fill-result", timeout=20000); pop.wait_for_timeout(300); t = pop.inner_text("#resume-fill-result")
    v = lambda i: job.eval_on_selector("#" + i, "e => e.value")
    check("the application page was filled", v("fn") == "Asha" and v("ln") == "Rao" and v("em") == "asha.rao@example.com" and v("loc") == "Berlin, Germany" and v("ctry") == "de" and v("cc") == "Northwind Ltd", [v("fn"), v("loc"), v("ctry"), v("cc")])
    check("three work rows (two added) and two school rows", [v("c1"), v("c2"), v("c3")] == ["Northwind Ltd", "Contoso GmbH", "Fabrikam Inc"] and v("sc1") == "TU Berlin University" and v("sc2") == "Delhi University", [v("c1"), v("c2"), v("c3"), v("sc1"), v("sc2")])
    check("the resume file was attached", job.eval_on_selector("#cv", "e => e.files.length === 1 && e.files[0].name") == "Asha-Rao-Resume.txt")
    check("nothing legal was filled and nothing was submitted", job.evaluate("window.__submitted") == 0 and v("sal") == "" and v("spons") == "" and job.eval_on_selector_all("input[name=auth]", "a => a.every(x => !x.checked)"))
    check("result lists what was filled and what is left", "Form filled" in t and "Work history: 3 entries" in t and "Resume file attached" in t and "Left for you" in t and "legally authorized" in t and "Could not match" in t, t[:700])
    tr = sw.evaluate("async () => (await chrome.storage.local.get('tracker')).tracker")
    check("the job is added to the tracker once the form is filled", tr and len(tr["jobs"]) == 1 and tr["jobs"][0]["title"] == "Data Analyst" and tr["jobs"][0]["status"] == "saved", tr)
    check("the result says so", "Added to your tracker" in t, t[:400])
    # a second fill does not duplicate rows
    n = job.eval_on_selector_all("#work .row", "a => a.length"); pop.click("#resume-fill"); pop.wait_for_timeout(2500)
    check("a second fill adds no rows", job.eval_on_selector_all("#work .row", "a => a.length") == n)
    # delete the profile
    pop.click("#nav-resume"); pop.wait_for_selector("#resume-review-profile"); pop.click("#resume-review-profile"); pop.wait_for_selector("#pf-delete"); pop.click("#pf-delete"); pop.wait_for_selector("#resume-score", timeout=10000)
    st = sw.evaluate("async () => await chrome.storage.local.get(['jc_resume_profile','resumeFile','resume'])")
    check("Delete this profile removes the profile only", "jc_resume_profile" not in st and "resume" in st and "resumeFile" in st)
    pop.click("#resume-delete"); pop.wait_for_selector("#resume-file"); st = sw.evaluate("async () => await chrome.storage.local.get(['jc_resume_profile','resumeFile','resume'])")
    check("Delete my resume removes the resume, the profile and the file", not st, st)
    check("no script errors in the popup", not errs, errs)
    ctx.close()
print(sum(R), "of", len(R)); sys.exit(0 if all(R) else 1)
