import json, tempfile, os, shutil, time
from playwright.sync_api import sync_playwright
tmp = tempfile.mkdtemp(); EXT = tmp + "_ext"; shutil.copytree("extension", EXT)
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
now = int(time.time() * 1000)
# Baseline says the company WAS on the UK list; the shipped list does not contain this made-up name, so the watch must flag it.
ev = {"v": 1, "at": now, "day": "2026-12-01", "verdict": "Looks active", "posted": "", "appVersion": "1.1.0", "sponsor": {"uk": {"s": "listed", "d": "2026-12-01"}}, "pack": {"country": "pl", "updated": "2020-01-01", "checked": "", "review": False}}
job = {"id": "w1", "url": "https://example.com/j/1", "title": "Data Engineer", "company": "Zzqx Imaginary Holdings", "savedAt": now - 1000, "status": "saved", "verdict": "Looks active", "note": "", "followUp": None, "lastChecked": None, "liveState": "unknown", "evidence": ev}
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker", timeout=15000)
    ext_id = sw.url.split("/")[2]; errs = []
    sw.evaluate("async (s) => { await chrome.storage.local.set(s); }", {"tracker": {"jobs": [job]}})
    pg = ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); pg.goto(f"chrome-extension://{ext_id}/tracker.html"); pg.wait_for_selector(".job")
    pg.wait_for_selector(".job[data-id=w1] .watch", timeout=15000)
    txt = pg.inner_text(".job[data-id=w1] .watch")
    check("sponsor-list change is shown", "United Kingdom" in txt and "not found on the current list" in txt, txt)
    check("country-information update is shown", "Country information was updated" in txt, txt)
    check("section heading counts it", "(1)" in pg.inner_text("#watch"), pg.inner_text("#watch"))
    check("badge count stored", sw.evaluate("async () => (await chrome.storage.local.get('watchCount')).watchCount") == 1)
    with pg.expect_download() as d: pg.click(".job[data-id=w1] [data-act=record]")
    body = open(d.value.path(), encoding="utf-8").read()
    check("record downloads with date and disclaimer", "Saved on: 2026-12-01" in body and "not proof" in body, body[:200])
    pg.click(".job[data-id=w1] [data-act=got-it]"); pg.wait_for_function("() => !document.querySelector('.watch')", timeout=15000)
    check("Got it clears the notice", pg.locator(".watch").count() == 0 and pg.locator("#watch").is_hidden())
    check("badge count back to zero", sw.evaluate("async () => (await chrome.storage.local.get('watchCount')).watchCount") == 0)
    cp = ctx.new_page(); cp.on("pageerror", lambda e: errs.append(str(e))); cp.goto(f"chrome-extension://{ext_id}/compare.html?c=pl"); cp.wait_for_selector(".col")
    cp.click("input[aria-label='Germany']")
    cp.wait_for_timeout(500)
    check("compare shows two countries side by side", cp.locator(".col").count() == 2, cp.locator(".col").count())
    check("compare shows processing time and official link", "Processing time" in cp.inner_text("#out") and cp.locator("#out a").count() > 0)
    for c in ["Austria", "Belgium", "France"]:
        if cp.locator(f"input[aria-label='{c}']").count(): cp.click(f"input[aria-label='{c}']")
    cp.wait_for_timeout(500)
    check("at most four countries", cp.locator(".col").count() <= 4, cp.locator(".col").count())
    kp = ctx.new_page(); kp.on("pageerror", lambda e: errs.append(str(e))); kp.goto(f"chrome-extension://{ext_id}/checklist.html?c=pl&r=pl-work-permit"); kp.wait_for_selector(".item")
    check("checklist shows steps with official links", kp.locator("ol.steps li").count() >= 1 and kp.locator("ol.steps a").count() >= 1)
    check("checklist lists documents", kp.locator(".item").count() >= 1)
    kp.locator(".item input[type=checkbox]").first.click(); kp.wait_for_function("() => (document.getElementById('progress')||{textContent:''}).textContent.startsWith('1 of')")
    kp.locator(".item input[type=date]").first.fill("2020-01-01"); kp.locator(".item input[type=date]").first.blur(); kp.wait_for_timeout(400)
    kp.fill("#target", "2020-01-01"); kp.locator("#target").blur(); kp.wait_for_timeout(400)
    kp.reload(); kp.wait_for_selector(".item")
    check("ticks and dates survive a reload", "1 of" in kp.inner_text("#progress") and kp.input_value("#target") == "2020-01-01")
    sw.evaluate("async () => { const t=(await chrome.storage.local.get('tracker')).tracker; await chrome.storage.local.set({tracker:t}); }"); kp.wait_for_timeout(800)
    check("passed target date shows on the icon badge", int(sw.evaluate("async () => { const o = await chrome.action.getBadgeText({}); return o || '0'; }")) >= 1)
    check("no page errors", not errs, errs)
    ctx.close()
print(f"{sum(R)}/{len(R)} passed"); raise SystemExit(0 if all(R) else 1)
