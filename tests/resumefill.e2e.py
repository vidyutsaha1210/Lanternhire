"""1.8: Fill from my resume. A realistic fake application form (dummy data) with traps: hidden fields, a hidden file box, a cover-letter box, legal and equal-opportunity questions, a Submit button."""
import sys, base64, json
from playwright.sync_api import sync_playwright
HTML = """<html><head><meta charset="utf-8"><style>
body{margin:0;font:14px sans-serif;background:#fff;color:#111} label{display:block;margin-top:6px} input,select,textarea{border:1px solid #888;padding:3px;background:#fff;color:#111}
.dz{border:1px dashed #666;padding:14px;width:300px;margin:6px 0} .vh{position:absolute;opacity:0;width:1px;height:1px}
</style></head><body><form onsubmit="return false"><h1>Apply</h1>
<label for="fn">First name*</label><input id="fn" required>
<label for="ln">Last name*</label><input id="ln" required>
<label for="em">Email*</label><input id="em" type="email" required>
<label for="ph">Phone</label><input id="ph" type="tel">
<label for="loc">Current location</label><input id="loc">
<label for="ctry">Country</label><select id="ctry"><option value="">Select...</option><option value="us">United States</option><option value="de">Germany</option><option value="in">India</option></select>
<label for="cc">Current company</label><input id="cc">
<label for="ct">Current title</label><input id="ct">
<div class="dz"><input id="sneak" name="resume" class="vh" type="file"></div>
<div class="dz"><label for="cv" id="cvl">Resume/CV</label><input id="cv" class="vh" type="file" accept=".pdf,.docx"></div>
<div class="dz"><label for="cl">Cover letter</label><input id="cl" type="file"></div>
<div style="display:none"><label for="hcv">Resume</label><input id="hcv" type="file"></div>
<fieldset id="work"><legend>Employment history</legend>
<div class="row"><label for="c1">Company</label><input id="c1"><label for="t1">Title</label><input id="t1"><label for="s1">Start date</label><input id="s1" placeholder="MM/YYYY"><label for="e1">End date</label><input id="e1" placeholder="MM/YYYY"></div>
<button id="addwork">Add another</button></fieldset>
<input id="far">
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
<button type="submit" id="sub">Submit application</button>
<div style="height:3000px"></div><label for="far">Current location</label></form>
<script>window.__submitted=0;var f=document.querySelector("form");f.addEventListener("submit",function(e){e.preventDefault();window.__submitted++});
var n=1;document.getElementById("addwork").onclick=function(){n++;var d=document.createElement("div");d.className="row";d.innerHTML='<label for="c'+n+'">Company</label><input id="c'+n+'"><label for="t'+n+'">Title</label><input id="t'+n+'"><label for="s'+n+'">Start date</label><input id="s'+n+'" placeholder="MM/YYYY"><label for="e'+n+'">End date</label><input id="e'+n+'" placeholder="MM/YYYY">';this.parentNode.insertBefore(d,this)};
var k=1;document.getElementById("addedu").onclick=function(){k++;var d=document.createElement("div");d.className="row";d.innerHTML='<label for="sc'+k+'">School</label><input id="sc'+k+'"><label for="dg'+k+'">Degree</label><select id="dg'+k+'"><option value="">Select...</option><option value="b">Bachelor\\'s Degree</option><option value="m">Master\\'s Degree</option></select>';this.parentNode.insertBefore(d,this)};
</script></body></html>"""
PROFILE = {"name": "Asha Rao", "email": "asha.rao@example.com", "phone": "+49 151 2345 6789"}
RICH = {"city": "Berlin", "country": "Germany",
  "jobs": [{"title": "Senior Analyst", "company": "Northwind Ltd", "start": "Mar 2022", "end": "Present", "current": True},
           {"title": "Analyst", "company": "Contoso GmbH", "start": "Jun 2019", "end": "Feb 2022", "current": False},
           {"title": "Intern", "company": "Fabrikam", "start": "2018", "end": "2019", "current": False}],
  "schools": [{"degree": "MSc Data Science", "school": "TU Berlin", "start": "2017", "end": "2019"}, {"degree": "BSc Statistics", "school": "Delhi University", "start": "2014", "end": "2017"}],
  "file": {"name": "Asha-Rao-Resume.pdf", "type": "application/pdf", "b64": base64.b64encode(b"%PDF-1.4 dummy").decode()}}
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 900, "height": 700}); pg.set_content(HTML)
    pg.add_script_tag(path="extension/lib/autofill.js")
    res = pg.evaluate("([p, r]) => JC_autofill.fill(p, [], '', r)", [PROFILE, RICH]) if False else pg.evaluate("([p, r]) => JC_autofill.fill(p, [], null, r)", [PROFILE, RICH])
    v = lambda i: pg.eval_on_selector("#" + i, "e => e.value")
    check("contact fields still filled", v("fn") == "Asha" and v("ln") == "Rao" and v("em") == "asha.rao@example.com" and v("ph") == "+49 151 2345 6789", [v("fn"), v("ln"), v("em")])
    check("location gets city and country", v("loc") == "Berlin, Germany", v("loc"))
    check("country dropdown picks Germany", v("ctry") == "de", v("ctry"))
    check("current company and title come from the current job", v("cc") == "Northwind Ltd" and v("ct") == "Senior Analyst", [v("cc"), v("ct")])
    check("two missing work rows were added, three jobs filled in order", all(v("c%d" % i) for i in (1, 2, 3)) and [v("c1"), v("c2"), v("c3")] == ["Northwind Ltd", "Contoso GmbH", "Fabrikam"], [v("c1"), v("c2"), v("c3")])
    check("job titles in order", [v("t1"), v("t2"), v("t3")] == ["Senior Analyst", "Analyst", "Intern"], [v("t1"), v("t2"), v("t3")])
    check("dates follow the page's MM/YYYY format; a month that is not known is not invented", v("s1") == "03/2022" and v("e1") == "" and v("s2") == "06/2019" and v("e2") == "02/2022" and v("s3") == "" and v("e3") == "", [v("s1"), v("e1"), v("s2"), v("e2"), v("s3")])
    check("a second education row was added; schools in order", v("sc1") == "TU Berlin" and v("sc2") == "Delhi University", [v("sc1"), v("sc2")])
    check("degree dropdowns match by meaning", v("dg1") == "m" and v("dg2") == "b", [v("dg1"), v("dg2")])
    check("resume file attached to the visible Resume box", pg.eval_on_selector("#cv", "e => e.files.length === 1 && e.files[0].name") == "Asha-Rao-Resume.pdf")
    check("a file box named resume but with no resume question is not touched (scan alert #51)", pg.eval_on_selector("#sneak", "e => e.files.length") == 0)
    check("cover letter box not touched", pg.eval_on_selector("#cl", "e => e.files.length") == 0)
    check("a resume box that is hidden is not touched", pg.eval_on_selector("#hcv", "e => e.files.length") == 0)
    check("hidden company field gets nothing", v("hid") == "", v("hid"))
    check("legal radios, sponsorship, gender and salary are untouched", pg.eval_on_selector_all("input[name=auth]", "a => a.every(x => !x.checked)") and v("spons") == "" and v("gen") == "" and v("sal") == "")
    check("password empty, nothing submitted", v("pw") == "" and pg.evaluate("window.__submitted") == 0)
    check("a question parked far down the page does not fill the field it names (scan alert #55)", v("far") == "", v("far"))
    check("an Add button with no type adds rows without sending the form, and is left as it was (scan alert #54)", pg.evaluate("window.__submitted") == 0 and pg.eval_on_selector("#addwork", "e => e.getAttribute('type')") is None)
    rs = res.get("resume") or {}
    check("report: fields, rows, file", rs.get("file") is True and rs.get("rowsAdded", 0) >= 3 and rs.get("fields", 0) >= 14, rs)
    check("report lists the questions left for the person", any("legally authorized" in x for x in res["left"]) and any("sponsorship" in x for x in res["left"]) and any("Gender" in x for x in res["left"]) and any("salary" in x.lower() for x in res["left"]), res["left"])
    check("report lists a required question it could not match", any("biggest achievement" in x for x in res["unmatched"]), res["unmatched"])
    # second fill on the same page changes nothing and adds no rows
    n0 = pg.eval_on_selector_all("#work .row", "a => a.length")
    res2 = pg.evaluate("([p, r]) => JC_autofill.fill(p, [], null, r)", [PROFILE, RICH])
    check("filling twice adds no rows and overwrites nothing", pg.eval_on_selector_all("#work .row", "a => a.length") == n0 and v("c1") == "Northwind Ltd", res2.get("resume"))
    # without a resume profile the old behaviour is unchanged
    pg.set_content(HTML); pg.add_script_tag(path="extension/lib/autofill.js")
    old = pg.evaluate("p => JC_autofill.fill(p, [])", PROFILE)
    check("no resume profile: old behaviour, no resume report", "resume" not in old and v("loc") == "" and v("cc") == "" and v("fn") == "Asha", old)
    # a file whose type the page does not accept is not attached
    pg.set_content(HTML.replace('accept=".pdf,.docx"', 'accept=".png"')); pg.add_script_tag(path="extension/lib/autofill.js")
    pg.evaluate("([p, r]) => JC_autofill.fill(p, [], null, r)", [PROFILE, RICH])
    check("a file type the page does not accept is not attached", pg.eval_on_selector("#cv", "e => e.files.length") == 0)
    # a page that moves to another site refuses
    pg.set_content(HTML); pg.add_script_tag(path="extension/lib/autofill.js")
    z = pg.evaluate("([p, r]) => JC_autofill.fill(p, [], 'https://other.example', r)", [PROFILE, RICH])
    check("page that is not the approved site gets nothing", z["count"] == 0 and v("cc") == "", z)
    b.close()
print(sum(R), "of", len(R)); sys.exit(0 if all(R) else 1)
