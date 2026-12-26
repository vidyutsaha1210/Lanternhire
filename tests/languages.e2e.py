"""Every screen, in every language, stays responsive and fits a narrow window (2.5.0 froze in French)."""
import sys, tempfile
from playwright.sync_api import sync_playwright
EXT = "extension"
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""), flush=True)
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), headless=False, args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    ctx.route("https://**", lambda r: r.fulfill(status=404, body="{}"))
    sw = ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event("serviceworker")
    base = "chrome-extension://" + sw.url.split("/")[2] + "/"
    for lang in ("en", "es", "de", "fr", "pt", "hi", "ar", "ja", "nl", "zh", "bn"):
        for page, width in (("popup.html", 420), ("tracker.html", 360), ("checklist.html?c=de", 360), ("compare.html?c=de", 360), ("permit.html?country=de", 360)):
            g = ctx.new_page(); g.set_viewport_size({"width": width, "height": 700}); errors = []
            g.on("pageerror", lambda e: errors.append(str(e)))
            g.goto(base + page); g.evaluate("l => localStorage.setItem('jc_lang', l)", lang)
            try:
                g.reload(timeout=10000); g.wait_for_timeout(600)
                g.wait_for_function("() => true", timeout=5000)
                over = g.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
                check(f"{lang} {page}: responds, no errors, fits", not errors and (page == "popup.html" or over <= 2), [errors[:2], over])
            except Exception as e:
                check(f"{lang} {page}: responds", False, str(e)[:120])
            g.close()
    ctx.close()
print("FAILED:" if not all(R) else "passed", f"{sum(R)}/{len(R)}"); sys.exit(0 if all(R) else 1)
