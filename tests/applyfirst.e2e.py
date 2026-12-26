"""Apply first: sorting on the saved-jobs screen, and facts stored from the popup's save."""
import json, os, sys, tempfile, time, shutil
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = os.path.join(ROOT, "extension")
SHOT = os.environ.get("SHOT")
fails = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), channel="chromium", headless=True, viewport={"width": 900, "height": 1000},
        args=[f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker")
    ext_id = sw.url.split("/")[2]
    now = int(time.time() * 1000); day = 86400000
    f = lambda **k: dict({"pay": "£60,000 to £70,000 a year", "payHint": False, "visa": "none", "language": "", "scam": "none", "posted": time.strftime("%Y-%m-%d", time.gmtime(time.time() - 6 * 86400)), "stale": False, "look": False, "onPage": True, "listed": True, "payLow": False, "weakFit": False}, **k)
    job = lambda i, **k: dict({"id": i, "url": "https://example.com/" + i, "title": "Data Engineer " + i, "company": "Acme", "savedAt": now - day, "status": "saved", "verdict": "", "match": None, "note": "", "followUp": "", "lastChecked": 0, "liveState": "unknown"}, **k)
    jobs = [job("a", facts=f(match=93, missing=["ESP"])), job("b", facts=f(pay="")), job("c", facts=f(visa="no")), job("d", status="applied", savedAt=now - 20 * day, appliedAt=now - 20 * day), job("x", title="<img src=x onerror=alert(1)>", url="javascript:alert(1)", facts=f())]
    sw.evaluate("d => chrome.storage.local.set(d)", {"tracker": {"jobs": jobs}, "settings": {"needsSponsorship": True}})
    pg = ctx.new_page(); errors = []; pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(f"chrome-extension://{ext_id}/tracker.html"); pg.wait_for_selector(".af-card")
    g = pg.locator(".af-group").all_inner_texts()
    ok(g == ["Apply first (3)", "Check first (1)", "Skip (1)"], f"groups {g}")
    ok("No salary listed" in pg.inner_text('.af-card.apply[data-id="b"]'), "missing pay is a note, not a demotion")
    ok("does not sponsor" in pg.inner_text('.af-card.skip[data-id="c"]'), "no-sponsorship ad is skipped")
    ok(pg.locator('.af-card[data-id="d"] a[href="#nudges"]').count() == 1, "follow-up link")
    ok(pg.locator("#af img").count() == 0 and pg.locator('.af-card[data-id="x"] a').count() == 0, "page text stays text, unsafe link dropped")
    ok(pg.get_attribute("#af-feedback", "href").startswith("mailto:hello@getlanternhire.com"), "feedback mail link")
    if SHOT: pg.screenshot(path=SHOT)
    pg.set_viewport_size({"width": 360, "height": 800})
    ok(pg.evaluate("document.getElementById('af').scrollWidth <= window.innerWidth"), "fits a narrow window")
    sw.evaluate("() => chrome.storage.local.set({tracker: {jobs: []}})"); pg.wait_for_timeout(500)
    ok(pg.is_hidden("#af"), "hidden with no saved jobs")
    ok(not errors, f"no page errors {errors}")
    ctx.close()
print("FAILED:", fails or "none"); sys.exit(1 if fails else 0)
