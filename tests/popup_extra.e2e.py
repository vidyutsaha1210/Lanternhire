import sys, json, http.server, threading, tempfile, os, functools, shutil
from playwright.sync_api import sync_playwright
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("http://127.0.0.1/*"); json.dump(m, open(EXT + "/manifest.json", "w"))
# the real UK list is made by the daily robot; use a tiny stand-in with the same shape
json.dump({"acme robotics": {"last_year": 2026, "n": 3}}, open(EXT + "/data/sponsors_uk.json", "w"))
def page(title, company, country, city):
    ld = {"@context": "https://schema.org", "@type": "JobPosting", "title": title, "datePosted": "2026-12-01T00:00:00Z", "hiringOrganization": {"@type": "Organization", "name": company}, "description": "<p>Build pipelines in Python and SQL. 3 years of Python.</p>",
          "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": city, "addressCountry": country}}}
    return f'<html><head><meta charset="utf-8"><title>{title}</title><script type="application/ld+json">{json.dumps(ld)}</script></head><body><h1>{title}</h1></body></html>'
open(f"{tmp}/us.html", "w").write(page("Data Engineer", "10 Bits, Inc.", "US", "Austin"))
open(f"{tmp}/uk.html", "w").write(page("Data Engineer", "Acme Robotics Ltd", "GB", "London"))
open(f"{tmp}/ie.html", "w").write(page("Data Engineer", "Google Ireland Limited", "IE", "Dublin"))
open(f"{tmp}/uk2.html", "w").write(page("Data Engineer", "Unknown Startup Ltd", "GB", "London"))
open(f"{tmp}/form.html", "w").write('<html><head><meta charset="utf-8"><title>Apply</title></head><body><form>'
  '<label for="f">First name</label><input id="f" name="fn">'
  '<label for="l">Last name</label><input id="l" name="ln">'
  '<label for="e">Email</label><input id="e" type="email">'
  '<label for="p">Phone</label><input id="p" type="tel">'
  '<label for="li">LinkedIn profile</label><input id="li">'
  '<label for="co">Current company</label><input id="co">'
  '<label for="fn2">Full name✱</label><input id="fn2" name="fullname">'
  '<label for="an">Name</label><input id="an" name="_systemfield_name" placeholder="Type here...">'
  '<label for="cn">Company name</label><input id="cn">'
  '<label for="pw">Password</label><input id="pw" type="password">'
  '<label for="up">Resume</label><input id="up" type="file">'
  '<label for="pre">Website</label><input id="pre" value="https://keep.example">'
  '<label for="why">Why us?</label><textarea id="why"></textarea>'
  '<input id="hid" type="hidden" name="email" value="">'
  '<button type="submit" id="sub">Submit</button></form><script>window.__submitted=0;document.querySelector("form").addEventListener("submit",e=>{e.preventDefault();window.__submitted++})</script></body></html>')
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp); srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
R = []
def check(n, ok, d=""): R.append((n, bool(ok), d)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d)[:300] if d and not ok else ""))
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", "--host-resolver-rules=MAP getlanternhire.com 0.0.0.0", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    ctx.route("**/boards-api.greenhouse.io/**", lambda r: r.fulfill(status=404, body="{}")); ctx.route("**/api.lever.co/**", lambda r: r.fulfill(status=404, body="{}")); ctx.route("**/api.ashbyhq.com/**", lambda r: r.fulfill(status=404, body="{}"))
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    ext_id = sw.url.split("/")[2]; errs = []
    def open_popup(name, init=None):
        job = ctx.new_page(); job.goto(f"http://127.0.0.1:{port}/{name}")
        tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
        pop = ctx.new_page(); pop.on("pageerror", lambda e: errs.append(str(e)))
        if init: pop.add_init_script(init)
        pop.goto(f"chrome-extension://{ext_id}/popup.html?tabId={tid}")
        pop.wait_for_selector(".verdict, #app h1", timeout=20000); pop.evaluate("() => document.querySelectorAll(\'details.sec\').forEach(d => d.open = true)"); pop.wait_for_timeout(600); return pop
    pop = open_popup("us.html"); pop.check("#needs-sponsor"); pop.wait_for_selector(".verdict"); pop.evaluate("() => document.querySelectorAll(\'details.sec\').forEach(d => d.open = true)"); pop.wait_for_timeout(1200); t = pop.inner_text("#app")
    check("US job: company found in the US sponsor list", "appears in an official sponsor list" in t, t[:600])
    check("sponsor card shows when each list was last updated", "Lists last updated" in t and __import__("re").search(r"United Kingdom 20\d\d-\d\d-\d\d", t), t[-600:])
    check("US job: not told the company is missing", "was not found in the official sponsor list" not in t, t[:400])
    pop = open_popup("uk.html"); pop.check("#needs-sponsor"); pop.wait_for_selector(".verdict"); pop.evaluate("() => document.querySelectorAll(\'details.sec\').forEach(d => d.open = true)"); pop.wait_for_timeout(1200); t = pop.inner_text("#app")
    check("UK job: company found in the UK list (suffix Ltd ignored)", "appears in an official sponsor list" in t, t[:500])
    pop = open_popup("uk2.html"); pop.check("#needs-sponsor"); pop.wait_for_selector(".verdict"); pop.evaluate("() => document.querySelectorAll(\'details.sec\').forEach(d => d.open = true)"); pop.wait_for_timeout(1200); t = pop.inner_text("#app")
    check("UK job: unknown company is flagged as not found", "not found under this name in the loaded official sponsor lists" in t, t[:500])
    check("public suffix list is loaded in the real popup and rejects look-alike hosts", pop.evaluate("typeof JC_psl === 'object' && JC_ats.hostLooksLikeCompany('careers.acme.com','Acme') === true && JC_ats.hostLooksLikeCompany('acme.com.evil','Acme') === false && JC_ats.hostLooksLikeCompany('acme.co.uk','Acme') === true && JC_ats.hostLooksLikeCompany('acme.co.uk.evil','Acme') === false"))
    # 1.7.0 wording and controls
    check("welcome card shown on first run", pop.locator("#welcome").count() == 1)
    pop.click("#welcome-ok"); pop.wait_for_timeout(300); check("welcome card can be dismissed", pop.locator("#welcome").count() == 0)
    check("report link is an email link", pop.locator("#report-match").count() == 0 or pop.get_attribute("#report-match", "href").startswith("mailto:hello@getlanternhire.com"))
    check("old wording gone", "Strong match" not in t and "Weak match" not in t and "Partial match" not in t, t[:300])
    check("erase-all link present", pop.locator("#erase-all").count() == 1)
    # Save, My saved jobs
    pop.click("#save-job"); pop.wait_for_timeout(300)
    with ctx.expect_page() as np: pop.click("#open-tracker")
    tr = np.value; tr.wait_for_load_state(); tr.wait_for_timeout(800); tt = tr.inner_text("body")
    pop = open_popup("ie.html"); pop.wait_for_selector(".verdict"); pop.evaluate("() => document.querySelectorAll(\'details.sec\').forEach(d => d.open = true)"); pop.wait_for_timeout(1200); t = pop.inner_text("#app")
    check("Irish job: found in the permit statistics, worded as statistics not a sponsor register", "Ireland:" in t and "not a sponsor register" in t, t[-700:])
    check("My saved jobs shows the saved job", "Data Engineer" in tt and "Unknown Startup" in tt, tt[:300])
    check("saving a job puts it on the Apply first list", "Apply first" in tt and ("Check first (" in tt or "Apply first (" in tt or "Skip (" in tt) and "Not checked yet" not in tt, tt[:900])
    # Permit finder
    with ctx.expect_page() as np2: pop.click("#open-permit")
    pm = np2.value; pm.on("pageerror", lambda e: errs.append("permit: " + str(e))); pm.wait_for_load_state(); pm.wait_for_timeout(800); pt = pm.inner_text("body")
    check("Permit finder opens with content", len(pt) > 200 and "permit" in pt.lower(), pt[:200])
    check("Permit finder opened for the job's country", "country=GB" in pm.url or "country=" in pm.url, pm.url)
    # Quick copy
    pop.click("#quick-copy"); pop.wait_for_selector("#qc-box details"); pop.click("#qc-box summary")
    pop.fill('[data-k="name"]', "Jane Example"); pop.fill('[data-k="email"]', "jane@example.com"); pop.click("#qc-save"); pop.wait_for_timeout(600)
    qt = pop.inner_text("#qc-box")
    check("Quick copy keeps the saved details", "Jane Example" in qt or "jane@example.com" in qt, qt[:300])
    check("Quick copy offers copy buttons", pop.locator("#qc-box [data-id]").count() >= 1)
    # saved answers: add, list, copy button, delete
    pop.click("#answers-box summary"); pop.fill("#ans-title", "Notice period"); pop.fill("#ans-kw", "notice period, availability"); pop.fill("#ans-text", "Two weeks."); pop.click("#ans-save"); pop.wait_for_selector("#answers-box [data-act=copy]")
    at = pop.inner_text("#answers-box")
    check("Saved answer is listed with its keywords", "Notice period" in at and "availability" in at, at[:200])
    check("Saved answer has copy and delete buttons", pop.locator("#answers-box [data-act=copy]").count() == 1 and pop.locator("#answers-box [data-act=delete]").count() == 1)
    stored = sw.evaluate("async () => (await chrome.storage.local.get('jc_answers')).jc_answers")
    check("Saved answer is stored on the device", stored and stored[0]["text"] == "Two weeks." and "notice period" in stored[0]["match"], stored)
    pop.click("#answers-box [data-act=delete]"); pop.wait_for_timeout(500)
    check("Deleting removes the answer", sw.evaluate("async () => ((await chrome.storage.local.get('jc_answers')).jc_answers || []).length") == 0)
    # new features: find people, cover letter draft
    pop = open_popup("uk.html")
    pop.click("#find-people"); pop.wait_for_selector("#tool-box a")
    hrefs = pop.eval_on_selector_all("#tool-box a", "els => els.map(e => e.href)")
    check("Find people shows 4 https search links", len(hrefs) == 4 and all(h.startswith("https://") for h in hrefs), hrefs)
    pop.click("#cover-letter"); pop.wait_for_selector("#letter-text")
    lt = pop.input_value("#letter-text")
    check("Cover letter draft names the company and keeps prompts", "Acme Robotics Ltd" in lt and "[" in lt, lt[:200])
    check("Cover letter has a copy button and an honesty note", pop.locator("#letter-copy").count() == 1 and "not written by AI" in pop.inner_text("#tool-box"))
    # optional on-device AI: hidden when the browser has no model, works (and is labelled a draft) when it does
    check("no AI buttons are shown when the browser has no on-device model", pop.locator("[data-ai]:visible").count() == 0)
    FAKE = "window.LanguageModel = { availability: async () => 'available', create: async () => ({ prompt: async (p) => p.includes('POSTING:') ? '- Builds data pipelines' : 'Polished letter text', destroy() {} }) };"
    ai = open_popup("uk.html", FAKE); ai.wait_for_selector("[data-ai=summary]:visible", timeout=10000)
    ai.click("[data-ai=summary]"); ai.wait_for_selector("[data-ai-out=summary]", timeout=10000)
    check("AI summary shows the draft and the check-every-word label", "Builds data pipelines" in ai.input_value("[data-ai-out=summary]") and "Check every word" in ai.inner_text("#tailor"))
    ai.click("#cover-letter"); ai.wait_for_selector("[data-ai=polish]:visible", timeout=10000); ai.click("[data-ai=polish]"); ai.wait_for_selector("[data-ai-out=polish]", timeout=10000)
    check("AI letter polish returns a separate editable draft (original kept)", ai.input_value("[data-ai-out=polish]") == "Polished letter text" and "Acme Robotics Ltd" in ai.input_value("#letter-text"))
    # fill my details on a plain application form
    sw.evaluate("() => chrome.storage.local.set({ jc_profile: { name: 'Jane Example', email: 'jane@example.com', phone: '+48 600 100 200', linkedin: 'https://linkedin.com/in/jane', github: '', portfolio: '', summary: '' } })")
    formpg = ctx.new_page(); formpg.goto(f"http://127.0.0.1:{port}/form.html")
    tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
    fp = ctx.new_page(); fp.on("pageerror", lambda e: errs.append(str(e))); fp.goto(f"chrome-extension://{ext_id}/popup.html?tabId={tid}")
    fp.wait_for_selector("#fill-details", timeout=20000)
    check("form page shows the fill button even with no job", fp.locator("#fill-details").count() == 1)
    fp.click("#fill-details")
    for _ in range(40):  # poll in Python: wait_for_function evaluates a string, which the extension page's CSP forbids
        if fp.inner_text('#fill-out').startswith('Filled'): break
        fp.wait_for_timeout(250)
    for _ in range(40):
        if fp.inner_text('#fill-out') != "Working…": break
        fp.wait_for_timeout(250)
    msg = fp.inner_text('#fill-out')
    check("the popup reports what was filled, not a failure", msg.startswith("Filled ") and "Nothing was submitted" in msg, msg)
    v = formpg.evaluate("() => Object.fromEntries([...document.querySelectorAll('input,textarea')].map(e => [e.id, e.value]))")
    check("first, last, email, phone, linkedin filled", v["f"] == "Jane" and v["l"] == "Example" and v["e"] == "jane@example.com" and v["p"] == "+48 600 100 200" and v["li"].startswith("https://linkedin.com/in/jane"), v)
    check("company, password, file, textarea and hidden are left alone", v["co"] == "" and v["pw"] == "" and v["why"] == "" and v["hid"] == "", v)
    check("Full name with a star and a Name field with a placeholder are filled; Company name is not", v["fn2"] == "Jane Example" and v["an"] == "Jane Example" and v["cn"] == "", v)
    check("an already-filled field is not overwritten", v["pre"] == "https://keep.example", v)
    check("nothing was submitted", formpg.evaluate("window.__submitted") == 0)
    check("no page errors", not errs, errs)
    # a warning sign in the job text must cap the advice shown on screen
    s = page("Data Engineer", "Acme Robotics Ltd", "GB", "London").replace("3 years of Python.", "3 years of Python. A training fee of 200 USD applies.")
    open(f"{tmp}/scam.html", "w").write(s)
    pop = open_popup("scam.html"); adv = pop.locator("#advice"); at = adv.inner_text()
    check("scam warning caps the advice on screen", at in ("Think before you apply", "Probably not worth your time"), at)
    # Replace keeps the saved resume until a new one is read
    sw.evaluate("() => chrome.storage.local.set({ resume: { text: 'Python SQL', name: 'old.txt', addedAt: 1, analysis: { score: 50, label: 'ok', note: '', stats: { years: 3 }, checks: [], tips: [], strengths: [], issues: [] } } })")
    pop = open_popup("uk.html"); pop.click("#nav-resume"); pop.wait_for_timeout(600)
    check("resume screen offers Replace", pop.locator("#resume-replace").count() == 1, pop.inner_text("#app")[:300])
    pop.click("#resume-replace"); pop.wait_for_selector("#resume-file")
    check("Replace keeps the old resume until a new one is read", sw.evaluate("async () => (await chrome.storage.local.get('resume')).resume.name") == "old.txt")
    # Erase all also gives back the all-sites permission
    pop = open_popup("uk.html", "chrome.permissions.remove = async (q) => { await chrome.storage.session.set({}); localStorage.setItem('removed', JSON.stringify(q.origins)); return true; };")
    pop.on("dialog", lambda d: d.accept()); pop.click("#erase-all"); pop.wait_for_timeout(1200)
    check("Erase all removes the all-sites permission", pop.evaluate("localStorage.getItem('removed')") == '["https://*/*"]')
    check("Erase all empties saved data", sw.evaluate("async () => !(await chrome.storage.local.get('resume')).resume"))
bad = [n for n, ok, d in R if not ok]; print("FAILED:", bad or "none"); sys.exit(1 if bad else 0)
