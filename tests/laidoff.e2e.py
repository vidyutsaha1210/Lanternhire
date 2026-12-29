"""Laid off? Start here: shown on the saved-jobs screen, official links, fits a narrow window, translated."""
import os, sys, tempfile
from playwright.sync_api import sync_playwright
EXT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "extension")
SHOT = os.environ.get("SHOT")
fails = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), channel="chromium", headless=True, viewport={"width": 900, "height": 900},
        args=[f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker")
    ext_id = sw.url.split("/")[2]
    pg = ctx.new_page(); errors = []; pg.on("pageerror", lambda e: errors.append(str(e)))
    url = f"chrome-extension://{ext_id}/tracker.html"
    pg.goto(url); pg.wait_for_selector("#laidoff")
    ok(pg.locator("#laidoff li").count() == 4, "four steps")
    links = pg.locator("#laidoff a").evaluate_all("a => a.map(x => x.hostname)")
    ok(links == ["www.ecfr.gov", "www.federalregister.gov"], f"official links only {links}")
    if SHOT: pg.screenshot(path=SHOT)
    pg.set_viewport_size({"width": 360, "height": 800})
    ok(pg.evaluate("document.getElementById('laidoff').scrollWidth <= window.innerWidth"), "fits a narrow window")
    for lang in ["es", "de", "fr", "pt", "hi", "ar", "ja", "nl", "zh", "bn"]:
        pg.evaluate("l => localStorage.setItem('jc_lang', l)", lang); pg.reload(); pg.wait_for_selector("#laidoff")
        pg.wait_for_timeout(200)
        t = pg.inner_text("#laidoff")
        ok(not any(s in t for s in ["Start here", "first steps", "working day", "time limit", "in a row", "your resume", "deal-breakers", "legal advice"]), f"{lang} translated")
    ok(not errors, f"no page errors {errors}")
    ctx.close()
print("FAILED:", fails or "none"); sys.exit(1 if fails else 0)
