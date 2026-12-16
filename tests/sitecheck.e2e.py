"""Real-browser test of the website's company sponsor check, under the site's real Content-Security-Policy,
against the real bundled official lists (served at /d/data/ the way the deploy publishes them)."""
import functools, http.server, json, os, re, shutil, tempfile, threading
from playwright.sync_api import sync_playwright

tmp = tempfile.mkdtemp(); srv_dir = tmp + "/s"
shutil.copytree("site", srv_dir, ignore=shutil.ignore_patterns("d"))
os.makedirs(srv_dir + "/d/data")
for f in os.listdir("extension/data"):
    if re.match(r"sponsors_[a-z]{2}\.json$|list-dates\.json$", f):
        shutil.copy("extension/data/" + f, srv_dir + "/d/data/" + f)
CSP = re.search(r"Content-Security-Policy: (.+)", open("site/_headers").read()).group(1).strip()


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Content-Security-Policy", CSP); self.send_header("Cache-Control", "no-store"); super().end_headers()


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=srv_dir))
URL = f"http://127.0.0.1:{srv.server_address[1]}"
threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = []
def check(name, ok):
    print(("ok   " if ok else "FAIL ") + name)
    if not ok: bad.append(name)

lists = {c: json.load(open(f"extension/data/sponsors_{c}.json")) for c in ["us", "uk", "ca", "nl", "dk", "fi", "ie"]}
def pick(c):  # a real, plain key: letters only, two or more words, so a typed capitalised version should normalise back to it
    for k in lists[c]:
        if re.fullmatch(r"[a-z]{4,}( [a-z]{3,})+", k) and k.split()[-1] not in ("india", "uk", "us", "usa", "global", "europe", "international"): return k
    raise SystemExit("no sample key for " + c)

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 390, "height": 800})
    errors = []; pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None); pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(URL + "/sponsor-check/"); pg.wait_for_selector("#sc-form")
    check("page loads with no console errors or CSP violations", not errors)
    def ask(company, c):
        pg.select_option("#sc-country", c); pg.fill("#sc-company", company); pg.click("#sc-go")
        pg.wait_for_selector("#sc-out .card", timeout=60000); return pg.inner_text("#sc-out")
    for c in ["uk", "us", "ca", "nl", "dk", "fi", "ie"]:
        k = pick(c); typed = " ".join(w.capitalize() for w in k.split()) + " Ltd."
        t = ask(typed, c)
        check(f"{c}: a real listed company is found when typed with capitals and a suffix", "Appears" in t and "Not found" not in t)
        check(f"{c}: shows when the list was built", "List built" in t)
    check("ie: wording says it is not a sponsor register", "not a sponsor register" in ask(" ".join(w.capitalize() for w in pick("ie").split()), "ie"))
    check("us: wording says certified is not approved", "not approved visas" in ask(" ".join(w.capitalize() for w in pick("us").split()), "us"))
    t = ask("Zzqxv Unlikely Holdings Ltd", "uk")
    check("an unknown company is 'not found' and never called listed", "Not found" in t and "Appears" not in t)
    k = pick("nl"); t = ask(" ".join(w.capitalize() for w in k.split()) + " India", "nl")
    check("a regional-arm name matches as a variant with a caution", "similar company name" in t)
    check("the wrong-match link goes to the contact email", (pg.get_attribute("#sc-out a[href^='mailto:hello@getlanternhire.com']", "href") or "").startswith("mailto:hello@getlanternhire.com"))
    pg.fill("#sc-company", "a"); pg.click("#sc-go"); pg.wait_for_timeout(200)
    check("a one-letter name is refused with a message", "at least two letters" in pg.inner_text("#sc-out"))
    # the company name is never sent anywhere: record every request made while searching
    reqs = []; pg.on("request", lambda r: reqs.append(r.url))
    ask("Secret Employer Name Ltd", "dk")
    check("searching sends the typed name nowhere (only list files are requested)", all("secret" not in u.lower() for u in reqs) and all(u.startswith(URL) for u in reqs))
    w = pg.evaluate("document.documentElement.scrollWidth"); check("no sideways scrolling at phone width", w <= 392)
    # desktop and tablet widths render the form too
    for width in (768, 1280):
        pg.set_viewport_size({"width": width, "height": 900}); check(f"form visible at {width}px", pg.is_visible("#sc-go"))
    # guide pages and hub render, and the home page links to the tools
    for path in ["/guides/", "/guides/is-this-job-real/", "/guides/does-company-sponsor-visas/", "/guides/job-application-autofill/", "/"]:
        errors.clear(); r = pg.goto(URL + path); check(f"{path} loads (200, no errors)", r.status == 200 and not errors)
    check("home links to the sponsor check and guides", pg.locator("a[href='/sponsor-check/']").count() >= 1 and pg.locator("a[href='/guides/']").count() >= 1)
    b.close()
print("FAILED:", bad or "none"); raise SystemExit(1 if bad else 0)
