from urllib.parse import urlparse
import sys, json, http.server, threading, tempfile, os, time, functools, shutil
from playwright.sync_api import sync_playwright
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
# Test-only copy: the manifest additions the owner will make, plus the local test host.
m = json.load(open(EXT + "/manifest.json")); m["host_permissions"].append("http://127.0.0.1/*")
m["permissions"] += ["alarms"]; m["optional_host_permissions"] = ["https://*/*"]; m["web_accessible_resources"] = m.get("web_accessible_resources", [])
json.dump(m, open(EXT + "/manifest.json", "w"))
_bg = open(EXT + "/background.js").read(); assert "if (!publicHttps(url)) return \"unknown\";" in _bg; open(EXT + "/background.js", "w").write(_bg.replace("if (!publicHttps(url)) return \"unknown\";", ""))  # test-only: the local test server is not a public address; the address check itself is tested in publichttps.test.js
ld = lambda extra: '<html><head><script type="application/ld+json">' + json.dumps(dict({"@type": "JobPosting", "title": "T"}, **extra)) + "</script></head><body>x</body></html>"
open(f"{tmp}/live.html", "w").write(ld({"validThrough": "2099-01-01"}))
open(f"{tmp}/expired.html", "w").write(ld({"validThrough": "2020-01-01"}))
open(f"{tmp}/filled.html", "w").write("<html><body><p>Sorry, this position has been filled.</p></body></html>")
open(f"{tmp}/plain.html", "w").write("<html><body>hello</body></html>")
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
R = []
def check(n, ok, d=""): R.append((n, bool(ok), d)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
B = f"http://127.0.0.1:{port}/"
now = int(time.time() * 1000)
def rec(i, title, url, **kw):
    r = {"id": i, "url": url, "title": title, "company": "Acme", "savedAt": now - 1000, "status": "saved", "verdict": "Looks active", "note": "", "followUp": None, "lastChecked": None, "liveState": "unknown"}; r.update(kw); return r
seed = {"tracker": {"jobs": [rec("a", "Data Engineer, \"Sr\"", B + "live.html", followUp="2020-01-01"), rec("b", "<img src=x onerror=window.__pwn=1>", B + "plain.html", status="applied"),
    rec("c", "Gone job", B + "expired.html"), rec("d", "Filled job", B + "filled.html"), rec("e", "Live job", B + "live.html?x=1"), rec("f", "Closed job", B + "expired.html?y=1", status="closed")]}}
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    ext_id = sw.url.split("/")[2]; errs = []
    sw.evaluate("async (s) => { await chrome.storage.local.set(s); }", seed)
    pg = ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); pg.goto(f"chrome-extension://{ext_id}/tracker.html"); pg.wait_for_selector(".job")
    check("board has six status columns", pg.locator(".col").count() == 6)
    check("five open jobs + closed shown", pg.locator(".job").count() == 6)
    check("counts line shown", "6 saved" in pg.inner_text("#counts") and "1 follow-ups due" in pg.inner_text("#counts"), pg.inner_text("#counts"))
    check("applied column has 1", "applied (1)" in pg.inner_text(".col[data-status=applied]").lower())
    check("markup in title not executed", pg.evaluate("() => window.__pwn === undefined") and "<img" in pg.inner_text(".col[data-status=applied]") and pg.locator("#board img").count() == 0)
    check("due follow-up flagged", "Follow up due" in pg.inner_text(".job[data-id=a]"))
    pg.select_option(".job[data-id=a] select", "interview"); pg.wait_for_selector(".col[data-status=interview] .job[data-id=a]")
    # weekly goal and applied counting (the status change above moved job "a" to interview, which counts as applied)
    pg.fill("#goal-n", "3"); pg.click("#goal-form button");
    for _ in range(20):
        if "of 3" in pg.inner_text("#goal-text"): break
        pg.wait_for_timeout(250)
    check("goal set: progress line shows applications this week", "1 of 3 applications this week" in pg.inner_text("#goal-text"), pg.inner_text("#goal-text"))
    check("goal meter visible", pg.locator("#goal-meter").is_visible())
    check("goal stored on the device", sw.evaluate("async () => (await chrome.storage.local.get('tracker')).tracker.goal.perWeek") == 3)
    check("status change moves the job", sw.evaluate("async () => (await chrome.storage.local.get('tracker')).tracker.jobs.find(j => j.id==='a').status") == "interview")
    pg.fill(".job[data-id=a] textarea", "call Sam"); pg.locator(".job[data-id=a] textarea").blur(); pg.wait_for_timeout(300)
    check("note saved", sw.evaluate("async () => (await chrome.storage.local.get('tracker')).tracker.jobs.find(j => j.id==='a').note") == "call Sam")
    pg.fill(".job[data-id=a] input[type=date]", "2099-01-01"); pg.locator(".job[data-id=a] input[type=date]").blur(); pg.wait_for_timeout(300)
    check("follow-up saved and no longer due", sw.evaluate("async () => (await chrome.storage.local.get('tracker')).tracker.jobs.find(j => j.id==='a').followUp") == "2099-01-01" and "0 follow-ups due" in pg.inner_text("#counts"))
    with pg.expect_download() as d: pg.click("#export")
    csv = open(d.value.path(), encoding="utf-8").read()
    check("CSV contains job, escaped title, note and status", '"Data Engineer, ""Sr"""' in csv and "call Sam" in csv and "interview" in csv and "Gone job" in csv, csv[:200])
    # daily check
    sw.evaluate("async () => { const {settings} = await chrome.storage.local.get('settings'); await chrome.storage.local.set({settings: Object.assign({}, settings)}); }")
    n0 = sw.evaluate("async () => await runDailyCheck({delayMs: 0})")
    check("daily check does nothing while switched off", n0 == 0)
    sw.evaluate("async () => { await chrome.storage.local.set({settings: {dailyCheck: true}}); }"); pg.wait_for_timeout(500)
    check("badge alarm always on (no network)", sw.evaluate("async () => !!(await chrome.alarms.get('lanternhire-badge'))"))
    check("alarm created when switched on", sw.evaluate("async () => !!(await chrome.alarms.get('lanternhire-daily'))"))
    n = sw.evaluate("async () => await runDailyCheck({delayMs: 0})")
    st = sw.evaluate("async () => Object.fromEntries((await chrome.storage.local.get('tracker')).tracker.jobs.map(j => [j.id, [j.liveState, j.lastChecked]]))")
    check("5 open jobs checked, closed skipped", n == 5 and st["f"][1] is None, (n, st))
    check("live page = live", st["a"][0] == "live" and st["e"][0] == "live", st)
    check("expired validThrough and 'filled' text = gone", st["c"][0] == "gone" and st["d"][0] == "gone", st)
    check("plain page = unknown", st["b"][0] == "unknown", st)
    pg.wait_for_timeout(600)
    check("badge counts gone jobs", sw.evaluate("async () => await chrome.action.getBadgeText({})") == "2")
    pg.reload(); pg.wait_for_selector(".job"); check("page shows 'Looks closed' flag", "Looks closed" in pg.inner_text(".job[data-id=c]"))
    # nudges + saved searches
    DAYMS = 86400000
    sw.evaluate("async (d) => { const {tracker} = await chrome.storage.local.get('tracker'); tracker.jobs.find(j => j.id==='b').savedAt = Date.now() - 20*d; await chrome.storage.local.set({tracker, searches: {searches: [{id:'s1', keywords:'data engineer', location:'Berlin', company:'', createdAt: Date.now()-9*d, lastOpened: null}]}}); }", DAYMS)
    pg.reload(); pg.wait_for_selector(".job")
    check("nudge shown for applied job quiet 14+ days", pg.locator("#nudges:not([hidden]) .nudge[data-id=b]").count() == 1, pg.inner_text("#nudges"))
    check("saved search shows stale reminder", "Check again" in pg.inner_text(".srch[data-id=s1]"))
    sw.evaluate("async () => await updateBadge()")
    check("badge counts gone jobs + nudge + stale search", sw.evaluate("async () => await chrome.action.getBadgeText({})") == "4", sw.evaluate("async () => await chrome.action.getBadgeText({})"))
    pg.evaluate("() => localStorage.setItem('jc_lang', 'es')"); pg.reload(); pg.wait_for_selector(".job"); pg.wait_for_timeout(500)
    check("Spanish browser: screen is in Spanish, job text untouched", "Mis ofertas guardadas" in pg.inner_text("h1") and "Gone job" in pg.inner_text("#board"), pg.inner_text("h1"))
    pg.evaluate("() => localStorage.removeItem('jc_lang')"); pg.reload(); pg.wait_for_selector(".job"); pg.wait_for_selector(".nudge[data-id=b]")
    pg.click('.nudge[data-id=b] [data-act=follow-up]')
    check("follow-up draft opens with the job title", "Following up on my application" in pg.input_value(".nudge[data-id=b] textarea"), "")
    check("reply line is shown", "Replies so far:" in pg.inner_text("#reply-line"), "")
    pg.click(".nudge[data-id=b] button"); pg.wait_for_selector("#nudges[hidden]", state="attached"); pg.wait_for_timeout(300)
    check("'Still waiting' clears the nudge", pg.locator(".nudge").count() == 0)
    pg.fill("#s-kw", "<b>python</b> dev"); pg.fill("#s-loc", "Remote"); pg.fill("#s-co", "Acme"); pg.click("#search-form button"); pg.wait_for_timeout(400)
    check("search saved and listed", pg.locator(".srch").count() == 2)
    hrefs = pg.locator(".srch:not([data-id=s1]) .links a").evaluate_all("els => els.map(e => e.href)")
    check("board links are https and encoded", len(hrefs) >= 5 and all(h.startswith("https://") for h in hrefs) and any((urlparse(h).hostname or "") in ("linkedin.com", "www.linkedin.com") for h in hrefs) and not any("<b>" in h for h in hrefs), hrefs)
    pg.evaluate("() => document.querySelectorAll('.srch .links a').forEach(a => a.addEventListener('click', e => e.preventDefault()))")
    pg.click(".srch[data-id=s1] .links a"); pg.wait_for_timeout(400)
    check("opening a link marks the search as opened", sw.evaluate("async () => (await chrome.storage.local.get('searches')).searches.searches.find(x => x.id==='s1').lastOpened") is not None and "Check again" not in pg.inner_text(".srch[data-id=s1]"))
    sw.evaluate("async () => { await chrome.storage.local.set({settings: {dailyCheck: false}}); }"); pg.wait_for_timeout(500)
    check("alarm cleared when switched off", sw.evaluate("async () => !(await chrome.alarms.get('lanternhire-daily'))"))
    # CSV import through the real file picker (the page's own export format)
    csv = "title,company,url,status,match,note\r\nImported Role,Imp Co,https://imp.example.com/1,applied,55,from file\r\nBad,Co,javascript:alert(1),saved,,\r\n"
    open("/tmp/imp.csv", "w").write(csv); pg.set_input_files("#import-csv", "/tmp/imp.csv")
    for _ in range(20):
        if "Imported" in pg.inner_text("#import-msg"): break
        pg.wait_for_timeout(250)
    check("CSV import adds the valid job and skips the unsafe link", "Imported 1 job" in pg.inner_text("#import-msg") and "skipped 1" in pg.inner_text("#import-msg"), pg.inner_text("#import-msg"))
    pg.wait_for_timeout(500); check("Imported job appears on the board with its match", "Imported Role" in pg.inner_text("body") and "Key-word match 55%" in pg.inner_text("body"))
    check("no page errors", not errs, errs)
    ctx.close()
srv.shutdown(); bad = [r for r in R if not r[1]]; print(f"{len(R)-len(bad)}/{len(R)} passed"); sys.exit(1 if bad else 0)
