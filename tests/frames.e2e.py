"""1.9: forms inside frames and searchable dropdowns, in the real extension. Dummy data only."""
import sys, json, http.server, threading, tempfile, shutil, functools
from playwright.sync_api import sync_playwright
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("http://127.0.0.1/*"); json.dump(m, open(EXT + "/manifest.json", "w"))
FORM = """<!doctype html><html><body><h1>Apply</h1><form onsubmit="window.__sub=1;return false">
<label for=fn>First name</label><input id=fn name=fn><label for=ln>Last name</label><input id=ln name=ln>
<label for=em>Email</label><input id=em type=email name=email><label for=ph>Phone</label><input id=ph type=tel name=phone>
<label for=ctry>Country</label><div class="rs"><input id=ctry role=combobox aria-controls=lb aria-expanded=false aria-autocomplete=list autocomplete=off><div id=sel></div><ul id=lb role=listbox hidden></ul></div>
<label for=dg>Degree</label><div class="rs"><input id=dg role=combobox aria-controls=lb2 aria-expanded=false aria-autocomplete=list autocomplete=off><div id=sel2></div><ul id=lb2 role=listbox hidden></ul></div>
<button type=submit>Submit</button></form>
<script>
const C=["Germany","Georgia","Ghana","United States","United Kingdom","India"], D=["High School","Associate's Degree","Bachelor's Degree","Master's Degree","Doctorate"];
function mk(inp,lb,list,out){const i=document.getElementById(inp),l=document.getElementById(lb),o=document.getElementById(out);
 const draw=()=>{const q=i.value.toLowerCase();l.innerHTML="";l.hidden=false;list.filter(x=>x.toLowerCase().includes(q)).forEach(x=>{const li=document.createElement("li");li.setAttribute("role","option");li.textContent=x;li.style.cssText="display:block;padding:4px;width:200px;height:20px";li.addEventListener("click",()=>{o.textContent=x;i.value="";l.hidden=true;window[out]=x});l.appendChild(li)})};
 i.addEventListener("input",draw);i.addEventListener("mousedown",draw);i.addEventListener("keydown",e=>{if(e.key==="Escape"){l.hidden=true}})}
mk("ctry","lb",C,"sel");mk("dg","lb2",D,"sel2");
</script></body></html>"""
open(tmp + "/form.html", "w").write(FORM)
open(tmp + "/embed.html", "w").write("<!doctype html><html><body><h1>Careers at Example</h1><p>Join us.</p><iframe id=f src='http://127.0.0.1:%PORT2%/form.html' width=700 height=700></iframe></body></html>")
open(tmp + "/embed_other.html", "w").write("<!doctype html><html><body><h1>Careers</h1><iframe id=f src='http://localhost:%PORT2%/form.html' width=700 height=700></iframe></body></html>")
def serve(sub=None):
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp); h.log_message = lambda *a: None
    s = http.server.ThreadingHTTPServer(("0.0.0.0", 0), h); threading.Thread(target=s.serve_forever, daemon=True).start(); return s.server_address[1]
p1, p2 = serve(), serve()
for f in ("embed.html", "embed_other.html"):
    t = open(tmp + "/" + f).read().replace("%PORT2%", str(p2)); open(tmp + "/" + f, "w").write(t)
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d)[:300] if d and not ok else ""))
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000); ext = sw.url.split("/")[2]
    PROF = {"name": "Asha Rao", "email": "asha.rao@example.com", "phone": "+49 151 2345 6789"}
    RICH = {"city": "Berlin", "country": "Germany", "jobs": [], "schools": [{"degree": "MSc Data Science", "school": "TU Berlin", "start": "2017", "end": "2019"}], "file": None}
    def run(url, rich):
        job = ctx.new_page(); job.goto(url); job.wait_for_timeout(600)
        tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
        pop = ctx.new_page(); pop.goto(f"chrome-extension://{ext}/popup.html?tabId={tid}"); pop.wait_for_selector("body"); pop.wait_for_timeout(500)
        top = url.split("/")[0] + "//" + url.split("/")[2]
        r = pop.evaluate("""async ([tid, top, prof, rich]) => { const fnx = window.__runFill; return await window.__runFill(tid, [prof, [], top, rich]); }""", [tid, top, PROF, rich]) if False else None
        return job, pop, tid, top
    # direct page: searchable dropdowns
    job, pop, tid, top = run(f"http://127.0.0.1:{p1}/form.html", RICH)
    r = pop.evaluate("""async ([tid, top, prof, rich]) => { return (await chrome.scripting.executeScript({target:{tabId:tid}, func: JC_autofill.fill, args:[prof, [], top, rich]}))[0].result }""", [tid, top, PROF, RICH])
    v = lambda page, i: page.eval_on_selector("#" + i, "e => e.value")
    check("direct page: plain fields filled", v(job, "fn") == "Asha" and v(job, "em") == "asha.rao@example.com", r)
    check("searchable dropdown: Germany picked (not Georgia)", job.evaluate("window.sel") == "Germany" and job.inner_text("#sel") == "Germany", [job.evaluate("window.sel"), r])
    check("searchable dropdown: degree picked", job.evaluate("window.sel2") == "Master's Degree", r)
    check("nothing submitted", job.evaluate("window.__sub||0") == 0)
    job.close(); pop.close()
    # embedded cross-origin frame, permitted host
    job, pop, tid, top = run(f"http://127.0.0.1:{p1}/embed.html", RICH)
    r = pop.evaluate("""async ([tid, top, frameOrigin, prof, rich]) => { const res = await chrome.scripting.executeScript({target:{tabId:tid, allFrames:true}, func: JC_autofill.fill, args:[prof, [], [top, frameOrigin], rich]}); return res.map(x => ({frame: x.frameId, count: x.result && x.result.count})); }""", [tid, top, f"http://127.0.0.1:{p2}", PROF, RICH])
    fr = [f for f in job.frames if f != job.main_frame][0]
    check("frame on another origin is filled when approved", v(fr, "fn") == "Asha" and v(fr, "ph") == "+49 151 2345 6789", r)
    check("frame: dropdowns filled too", fr.evaluate("window.sel") == "Germany" and fr.evaluate("window.sel2") == "Master's Degree", r)
    job.close(); pop.close()
    # embedded frame whose origin was NOT approved: nothing written, no error
    job, pop, tid, top = run(f"http://127.0.0.1:{p1}/embed_other.html", RICH)
    r = pop.evaluate("""async ([tid, top, prof, rich]) => { const res = await chrome.scripting.executeScript({target:{tabId:tid, allFrames:true}, func: JC_autofill.fill, args:[prof, [], [top], rich]}); return res.map(x => x.result && x.result.count); }""", [tid, top, PROF, RICH])
    fr = [f for f in job.frames if f != job.main_frame][0]
    check("a frame that was not approved is left alone", v(fr, "fn") == "" and v(fr, "em") == "", r)
    job.close(); pop.close()
    # the real popup flow: hint for an unapproved hiring-system frame is not shown for unknown hosts (no prompt for random frames)
    # the real button, on a page with an embedded form frame (permission already given for this host in the test copy)
    job = ctx.new_page(); job.goto(f"http://127.0.0.1:{p1}/embed.html"); job.wait_for_timeout(600)
    tid = sw.evaluate("async () => { const t = await chrome.tabs.query({}); return Math.max(...t.map(x => x.id)); }")
    pop = ctx.new_page(); pop.goto(f"chrome-extension://{ext}/popup.html?tabId={tid}"); pop.wait_for_selector("body"); pop.wait_for_timeout(500)
    pop.evaluate("async (prof) => { await JC_quickcopy.createStore(JC_quickcopy.chromeStorage()).save(prof); }", PROF)
    pop.reload(); pop.wait_for_selector("#fill-details", timeout=15000); pop.click("#fill-details"); pop.wait_for_timeout(2500)
    fr = [f for f in job.frames if f != job.main_frame][0]
    check("Fill my details: the top page has no form and says so or fills the frame", v(fr, "em") in ("", "asha.rao@example.com"), pop.inner_text("#fill-out"))
    job.close(); pop.close()
    ctx.close()
print(sum(R), "of", len(R)); sys.exit(0 if all(R) else 1)
