"""1.9: form shapes used by other hiring systems (Lever single name box, Workday-style sections, split dates, React-style inputs). Dummy data only."""
import sys
from playwright.sync_api import sync_playwright
PROF = {"name": "Asha Rao", "email": "asha.rao@example.com", "phone": "+49 151 2345 6789", "linkedin": "https://linkedin.com/in/asharao"}
RICH = {"city": "Berlin", "country": "Germany", "jobs": [{"title": "Senior Analyst", "company": "Northwind Ltd", "start": "Mar 2022", "end": "", "current": True}, {"title": "Analyst", "company": "Contoso GmbH", "start": "Jun 2019", "end": "Feb 2022"}], "schools": [{"degree": "MSc Data Science", "school": "TU Berlin", "start": "2017", "end": "2019"}], "file": None}
LEVER = """<form onsubmit="window.__s=1;return false"><div style="margin:6px 0"><label>Full name<input name=name id=nm></label></div><div style="margin:6px 0"><label>Email<input name=email type=email id=em></label></div><div style="margin:6px 0"><label>Phone<input name=phone id=ph></label></div>
<div style="margin:6px 0"><label>Current location<input name=location id=loc></label></div><div style="margin:6px 0"><label>Current company<input name=org id=org></label></div>
<div style="margin:6px 0"><label>LinkedIn URL<input name=urls[LinkedIn] id=li></label></div><div style="margin:6px 0"><label>Additional information<textarea name=comments id=cm></textarea></label></div>
<fieldset><legend>Are you legally authorized to work in the United States?</legend><label><input type=radio name=a value=y>Yes</label><label><input type=radio name=a value=n>No</label></fieldset>
<button type=submit>Submit application</button></form>"""
WORKDAY = """<form onsubmit="window.__s=1;return false"><h2>My Information</h2>
<label for=fn>First Name*</label><input id=fn data-automation-id=legalNameSection_firstName><label for=ln>Last Name*</label><input id=ln data-automation-id=legalNameSection_lastName>
<label for=em>Email*</label><input id=em type=email><label for=ph>Phone Number*</label><input id=ph type=tel>
<label for=ct>City*</label><input id=ct data-automation-id=addressSection_city>
<h2>Work Experience</h2><div id=work><div class=entry><h3>Work Experience 1</h3><label for=jt1>Job Title*</label><input id=jt1><label for=co1>Company*</label><input id=co1><label for=fm1>From</label><input id=fm1 placeholder="MM/YYYY"></div></div>
<button type=button id=addw onclick="const n=document.querySelectorAll('#work .entry').length+1;const d=document.createElement('div');d.className='entry';d.innerHTML='<h3>Work Experience '+n+'</h3><label for=jt'+n+'>Job Title*</label><input id=jt'+n+'><label for=co'+n+'>Company*</label><input id=co'+n+'><label for=fm'+n+'>From</label><input id=fm'+n+' placeholder=&quot;MM/YYYY&quot;>';document.getElementById('work').appendChild(d)">Add</button>
<h2>Self Identify</h2><label for=gn>Gender</label><input id=gn><button type=submit>Save and Continue</button></form>"""
WORKDAY2 = """<form onsubmit="window.__s=1;return false"><h2>My Experience</h2><h3>Work Experience 1</h3>
<label for=jt1>Job Title*</label><input id=jt1><label for=co1>Company*</label><input id=co1>
<div role=group><div>From</div><label for=fm>Month</label><input id=fm placeholder="MM"><label for=fy>Year</label><input id=fy placeholder="YYYY"></div>
<div role=group><div>To</div><label for=tm>Month</label><input id=tm placeholder="MM"><label for=ty>Year</label><input id=ty placeholder="YYYY"></div>
<h2>Education</h2><div role=group><div>From</div><label for=ef>Year</label><input id=ef placeholder="YYYY"></div>
<label id=cl for=cb>Country*</label><button type=button id=cb aria-haspopup=listbox aria-labelledby=cl>Select One</button><ul id=lst role=listbox hidden></ul>
<script>const b=document.getElementById('cb'),l=document.getElementById('lst');b.onclick=()=>{l.innerHTML='';l.hidden=false;['Germany','Georgia','India'].forEach(x=>{const li=document.createElement('li');li.setAttribute('role','option');li.textContent=x;li.style.cssText='padding:3px;height:18px;width:150px';li.onclick=()=>{b.textContent=x;l.hidden=true;window.pick=x};l.appendChild(li)})};
let blurs=0;document.addEventListener('focusout',()=>blurs++);window.blurCount=()=>blurs;</script></form>"""
# a form whose dropdown button and options have no type, so a plain click on them would send it
UNTYPED = WORKDAY2.replace("<button type=button id=cb", "<button id=cb").replace("document.createElement('li')", "document.createElement('button')")
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d)[:300] if d and not ok else ""))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 900, "height": 900})
    def go(html): pg.set_content(html); pg.add_script_tag(path="extension/lib/autofill.js"); return pg.evaluate("([p, r]) => JC_autofill.fill(p, [], null, r)", [PROF, RICH])
    v = lambda i: pg.eval_on_selector("#" + i, "e => e.value")
    r = go(LEVER)
    check("Lever: one full-name box gets the whole name", v("nm") == "Asha Rao", r)
    check("Lever: contact, company, link filled", v("em") == "asha.rao@example.com" and v("ph") == "+49 151 2345 6789" and v("org") == "Northwind Ltd" and v("li").startswith("https://linkedin.com/in/asharao"), [v("em"), v("org"), v("li")])
    check("Lever: location filled", v("loc") in ("Berlin, Germany", "Berlin"), v("loc"))
    check("Lever: free-text comments and the legal question untouched", v("cm") == "" and pg.eval_on_selector_all("input[name=a]", "a => a.every(x => !x.checked)") and pg.evaluate("window.__s||0") == 0, r)
    check("Lever: legal question is listed for the person", any("authorized" in q for q in r.get("left", [])), r.get("left"))
    r = go(WORKDAY)
    check("Workday-style: names, email, phone, city", v("fn") == "Asha" and v("ln") == "Rao" and v("em") == "asha.rao@example.com" and v("ct") == "Berlin", [v("fn"), v("ln"), v("ct")])
    check("Workday-style: 'Add' button creates the second job row and both are filled", v("co1") == "Northwind Ltd" and v("co2") == "Contoso GmbH" and v("jt2") == "Analyst", [v("co1"), pg.eval_on_selector_all("#work .entry", "a => a.length")])
    check("Workday-style: dates only with a visible format hint", v("fm1") == "03/2022", v("fm1"))
    check("Workday-style: gender (Self Identify) left alone and listed", v("gn") == "" and any("Gender" in q for q in r.get("left", [])), r.get("left"))
    check("Workday-style: nothing submitted", pg.evaluate("window.__s||0") == 0)
    r = go(WORKDAY2)
    check("Workday-style: month and year boxes under From / To are filled", v("fm") == "03" and v("fy") == "2022" and v("ef") == "2017" and v("tm") == "" and v("ty") == "", [v("fm"), v("fy"), v("tm"), v("ty"), v("ef")])
    check("Workday-style: the current job's To boxes stay empty", v("ty") == "" and v("tm") == "")
    check("Workday-style: dropdown button picks Germany", pg.evaluate("window.pick") == "Germany" and pg.inner_text("#cb") == "Germany", [pg.evaluate("window.pick"), r])
    pg.goto("about:blank"); r = go(UNTYPED)
    check("untyped dropdown button: Germany picked, form not sent, buttons unchanged", pg.evaluate("window.pick") == "Germany" and pg.evaluate("window.__s||0") == 0 and pg.get_attribute("#cb", "type") is None, [pg.evaluate("window.pick"), pg.evaluate("window.__s||0"), r])
    check("fields are left (blur) after writing, the way typing does", pg.evaluate("window.blurCount()") >= 3)
    b.close()
print(sum(R), "of", len(R)); sys.exit(0 if all(R) else 1)
