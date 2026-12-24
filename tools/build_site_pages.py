"""Builds the website pages that come from the official country packs, plus the support and terms pages.
Run: python3 tools/build_site_pages.py   (writes into site/countries, site/support, site/terms, site/sitemap.xml, site/robots.txt)
Every fact on a country page is copied from extension/packs/countries/<code>.json with its official source link and date; nothing is added by hand.
The contact address is read from the existing published privacy policy page (or from LANTERNHIRE_CONTACT), so it is never typed into code.
"""
import datetime
import glob
import html
import json
import os
import re
import shutil
import sys
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
BASE = "https://getlanternhire.com"
STORE = "https://chromewebstore.google.com/detail/lanternhire/dfbkmiecblipfnifkgadbdnmfncckifg"
E = html.escape


def contact():
    v = os.environ.get("LANTERNHIRE_CONTACT")
    if v:
        return v
    s = open(os.path.join(SITE, "privacy-policy", "index.html"), encoding="utf-8").read()
    m = re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", s)
    if not m:
        raise SystemExit("no contact address found on the privacy page")
    return m.group(0).rstrip(".")


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import site_guides  # noqa: E402
import site_companies  # noqa: E402
import site_offer  # noqa: E402
import site_phone  # noqa: E402
import site_tools  # noqa: E402

EMAIL = contact()

SUPPORT_CSS = (
    "body{background:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px) 0 0/44px 44px,linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px) 0 0/44px 44px,"
    "radial-gradient(90% 40% at 80% 0,rgba(139,92,246,.40),transparent 60%),radial-gradient(60% 30% at 0 10%,rgba(34,211,238,.18),transparent 60%),#0b1020}"
    ".doc.wide{max-width:70rem}.badge{display:inline-block;padding:6px 14px;border-radius:999px;border:1px solid rgba(255,200,87,.45);background:rgba(255,200,87,.10);color:#ffc857;font-size:13px;font-weight:600;box-shadow:0 0 22px rgba(255,200,87,.25)}"
    ".doc.wide h1{font-size:clamp(34px,6vw,56px);margin:16px 0 8px;letter-spacing:-.02em}.doc.wide h1 em{font-style:normal;background:linear-gradient(90deg,#ffc857,#ff8a5b);-webkit-background-clip:text;background-clip:text;color:transparent}"
    ".lead{font-size:18px;color:#a4acd0;max-width:40rem}.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;margin:34px 0}"
    ".tile{position:relative;padding:24px;border-radius:20px;background:radial-gradient(120% 80% at 0% 0%,rgba(255,200,87,.20),transparent 55%),radial-gradient(100% 70% at 100% 100%,rgba(139,92,246,.22),transparent 60%),linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.03));"
    "border:1px solid rgba(255,255,255,.14);box-shadow:0 14px 50px rgba(0,0,0,.45),0 0 40px rgba(255,170,60,.10),inset 0 1px 0 rgba(255,255,255,.22);display:flex;flex-direction:column;gap:10px;overflow:hidden;transition:transform .25s,box-shadow .25s}"
    ".tile::after{content:\"\";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.16),transparent);transform:skewX(-18deg);animation:sheen 6s ease-in-out infinite;pointer-events:none}"
    ".tile:hover{transform:translateY(-4px);box-shadow:0 18px 60px rgba(0,0,0,.5),0 0 60px rgba(255,170,60,.28),inset 0 1px 0 rgba(255,255,255,.3)}"
    ".ico{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,rgba(255,200,87,.25),rgba(139,92,246,.25));border:1px solid rgba(255,255,255,.18);box-shadow:0 0 28px rgba(255,200,87,.45),inset 0 1px 0 rgba(255,255,255,.3)}"
    ".ico svg{width:24px;height:24px;stroke:#ffc857;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
    ".tile h2{margin:6px 0 0;font-size:22px}.tile p{margin:0;color:#c3c9e6}.btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;padding-top:10px}.fine{font-size:13px;color:#a4acd0}.help{margin-top:8px}.help h2{font-size:22px}"
    "@keyframes sheen{0%,55%{left:-60%}100%{left:130%}}@media (prefers-reduced-motion:reduce){.tile::after{animation:none;display:none}.tile{transition:none}.tile:hover{transform:none}}"
)


def template_parts():
    s = open(os.path.join(SITE, "privacy-policy", "index.html"), encoding="utf-8").read()
    a, b = s.index("<style>"), s.index("</style>") + len("</style>")
    extra = (".card{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:18px 22px;margin:18px 0}"
             ".grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;padding:0;list-style:none}"
             ".grid a{display:block;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.06);text-decoration:none}"
             ".src{font-size:13px;color:#a4acd0}.doc ul{padding-left:1.2em}.doc li{margin:.35em 0}a.pill{text-decoration:none}"
             "button.pill{cursor:pointer;font:inherit;font-weight:600}input,select{width:100%;max-width:420px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#eef1ff;font:inherit}select{color-scheme:dark}select option{background:#1b1b3a;color:#eef1ff}"
             "table{border-collapse:collapse;width:100%;font-size:14px}th,td{border-bottom:1px solid rgba(255,255,255,.12);padding:8px 10px;text-align:left;vertical-align:top}"
             ".doc table{overflow-wrap:normal}.doc td{min-width:7em}.doc td.nw{min-width:0}.lr{padding:12px 0;border-top:1px solid rgba(255,255,255,.12)}.lr:first-of-type{border-top:0}.lr h3{margin:0 0 4px;font-size:17px}.lr p{margin:.3em 0}.res{border-left:4px solid #ffc857}.res.ok{border-left-color:#34d399}.caution{color:#ffc857}.nw{white-space:nowrap}.btns{display:flex;flex-wrap:wrap;gap:10px}.btns a.pill,.btns button.pill{white-space:nowrap}.lang-bar{display:flex;gap:10px;margin:8px 0}.lang-bar button[aria-pressed=true]{outline:2px solid #ffc857}")
    return s[a:b].replace("</style>", extra + "</style>")


def page(css, title, desc, path, body, ld=None, scripts=(), wide=False):
    canon = BASE + path
    nav = ('<nav><a class="brand" href="/"><img src="/favicon.svg" width="30" height="30" alt="">Lanternhire</a>'
           '<div class="links"><a href="/tools/">Tools</a><a href="/sponsor-check/">Sponsor check</a><a href="/check-offer/">Check an offer</a><a href="/countries/">Countries</a><a href="/whats-new/">What\'s new</a><a href="/guides/">Guides</a>'
           f'<a class="pill" href="{STORE}" rel="noopener">Get it on Chrome</a></div></nav>')
    foot = ('<footer><span>Free guidance, not legal advice. Always confirm on the official source.</span>'
            f'<span>Contact: <a href="mailto:{EMAIL}">{EMAIL}</a> &middot; <a href="/sponsors/">Company pages</a> &middot; <a href="/support/">Support</a> &middot; <a href="/privacy-policy">Privacy</a> &middot; <a href="/phone/">On your phone</a> &middot; <a href="/terms/">Terms</a> &middot; <a href="/data-sources/">Data sources</a></span></footer>')
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{canon}">'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="Lanternhire"><meta property="og:title" content="{E(title)}">'
            f'<meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{canon}"><meta property="og:image" content="{BASE}/logo-512.png">'
            f'<meta name="twitter:card" content="summary"><meta name="twitter:title" content="{E(title)}"><meta name="twitter:description" content="{E(desc)}">'
            '<link rel="icon" href="/favicon.svg" type="image/svg+xml">' + css
            + "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False).replace("<", chr(92) + "u003c")}</script>' for x in (ld or []))
            + "".join(f'<script src="{E(x)}" defer></script>' for x in scripts)
            + f'</head><body><div class="wrap">{nav}<div class="doc{" wide" if wide else ""}">{body}</div>{foot}</div></body></html>\n')


def link(url, text):
    return f'<a href="{E(url)}" rel="noopener">{E(text)}</a>'


def src(url, label="Official source"):
    return f' <span class="src">({link(url, label)})</span>' if url else ""


def country_body(d):
    n = d["name"]
    sp = d["sponsorship"]
    o = [f"<h1>Working in {E(n)}: permits, documents and sponsorship</h1>",
         f'<p class="muted">Built from official government pages. Pack last updated {E(d["updated"])}. Free guidance, not legal advice.</p>']
    o.append('<div class="card"><h2>Does an employer have to sponsor you?</h2>')
    o.append(f'<p>{E(sp.get("what", ""))}{src(sp.get("source_url"), sp.get("source_name") or "Official source")}</p></div>')
    for r in d["routes"]:
        o.append(f'<div class="card"><h2>{E(r["title"])}</h2><p>{E(r["summary"])}</p>')
        o.append(f'<p><b>Who it is for:</b> {E(r["applies_when"])}</p>')
        if r.get("steps"):
            o.append("<h3>Steps</h3><ol>" + "".join(f'<li>{E(s["text"])}{src(s.get("source_url"))}</li>' for s in r["steps"]) + "</ol>")
        if r.get("documents"):
            o.append("<h3>Documents</h3><ul>" + "".join(f'<li>{E(s["text"])}{src(s.get("source_url"))}</li>' for s in r["documents"]) + "</ul>")
        p = r.get("processing")
        if p and p.get("text"):
            asof = f' Checked {E(p["as_of"])}.' if p.get("as_of") else ""
            o.append(f'<h3>Processing time</h3><p>{E(p["text"])}{asof}{src(p.get("source_url"))}</p>')
        fe = r.get("fees")
        if fe:
            items = fe if isinstance(fe, list) else [fe]
            lines = [f'<li>{E(f["text"])}{src(f.get("source_url"))}</li>' for f in items if isinstance(f, dict) and f.get("text")]
            if lines:
                o.append("<h3>Fees</h3><ul>" + "".join(lines) + "</ul>")
        if r.get("official_url"):
            o.append(f'<p>{link(r["official_url"], "Official page for this route")}</p>')
        o.append("</div>")
    gd = d.get("general_documents") or []
    if gd:
        o.append('<div class="card"><h2>Good to know</h2><ul>' + "".join(f'<li>{E(s["text"])}{src(s.get("source_url"))}</li>' for s in gd) + "</ul></div>")
    cv = d.get("caveats") or []
    if cv:
        o.append("<h2>Limits of this page</h2><ul>" + "".join(f"<li>{E(c)}</li>" for c in cv) + "</ul>")
    o.append(f'<p>To check a real job posting, <a href="{STORE}" rel="noopener">add Lanternhire to Chrome</a> and click it on any job page. It runs on your device and is free.</p>')
    o.append('<p><a href="/countries/">All countries</a></p>')
    return "\n".join(o)


def write(rel, text):
    p = os.path.join(SITE, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(text)

EMAIL_ANCHOR = re.compile(r'<a [^>]*href="mailto:[^"]*"[^>]*>.*?</a>', re.S)
EMAIL_TEXT = re.compile(r'(?<=>)([^<]*?)(' + re.escape(EMAIL) + r')')


def email_off(html):
    """Wrap every visible contact address in Cloudflare's email_off comments, so the edge leaves it as written.
    Without this Cloudflare swaps it for a /cdn-cgi/ link and script that Googlebot cannot use. Idempotent."""
    parts = re.split(r"(<!--email_off-->.*?<!--/email_off-->)", html, flags=re.S)
    for i in range(0, len(parts), 2):
        seg = EMAIL_ANCHOR.sub(lambda m: "<!--email_off-->" + m.group(0) + "<!--/email_off-->", parts[i])
        segs = re.split(r"(<!--email_off-->.*?<!--/email_off-->)", seg, flags=re.S)
        for j in range(0, len(segs), 2):
            segs[j] = EMAIL_TEXT.sub(lambda m: m.group(1) + "<!--email_off-->" + m.group(2) + "<!--/email_off-->", segs[j])
        parts[i] = "".join(segs)
    return "".join(parts)


def apply_email_off():
    for dp, _dn, fns in os.walk(SITE):
        for fn in fns:
            if fn.endswith(".html"):
                fp = os.path.join(dp, fn)
                t = open(fp, encoding="utf-8").read()
                u = email_off(t)
                if u != t:
                    open(fp, "w", encoding="utf-8").write(u)


def main():
    css = template_parts()
    countries = []
    for f in sorted(glob.glob(os.path.join(ROOT, "extension", "packs", "countries", "[a-z][a-z].json"))):
        if f.endswith("index.json"):
            continue
        d = json.load(open(f, encoding="utf-8"))
        code = d["country"].lower()
        if not re.fullmatch(r"[a-z]{2}", code):
            raise SystemExit("bad country code in " + f)
        countries.append((d["name"], code))
        the = "the " if code in ("ae", "nl", "uk", "us") else ""
        t = f"Work visa sponsorship in {the}{d['name']} | Lanternhire"
        desc = f"Routes, documents, processing times and official links for working in {d['name']}, copied from government pages."
        bc = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Lanternhire", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Countries", "item": BASE + "/countries/"},
            {"@type": "ListItem", "position": 3, "name": d["name"], "item": BASE + f"/countries/{code}/"}]}
        write(f"countries/{code}/index.html", page(css, t, desc, f"/countries/{code}/", country_body(d), ld=[bc]))
    countries.sort()
    body = ("<h1>Work permits and sponsorship by country</h1>"
            '<p class="muted">Every page is built from official government sources, with a link and a date next to each fact. Free guidance, not legal advice.</p>'
            '<ul class="grid">' + "".join(f'<li><a href="/countries/{c}/">{E(n)}</a></li>' for n, c in countries) + "</ul>")
    write("countries/index.html", page(css, "Work permits and sponsorship by country | Lanternhire", "Country guides built from official government pages.", "/countries/", body))

    ico = lambda d: f'<div class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg></div>'
    bug_url = f"mailto:{EMAIL}?subject=" + urllib.parse.quote("Lanternhire bug report") + "&body=" + urllib.parse.quote("What happened, and what did you expect? (please do not include personal details)\n\n")
    mail_url = f"mailto:{EMAIL}?subject=" + urllib.parse.quote("Lanternhire feedback") + "&body=" + urllib.parse.quote("What would you like to tell us? (please do not include personal details)\n\n")
    reviews_url = STORE.rstrip("/") + "/reviews"
    tiles = [
        '<div class="tile">' + ico('<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>') + "<h2>Send feedback</h2><p>Found a bug or have an idea? Tell us.</p>"
        f'<div class="btns"><a class="pill" href="{E(bug_url)}">Report a bug</a><a class="pill" href="{E(mail_url)}">Email feedback</a></div></div>',
        '<div class="tile">' + ico('<path d="M12 2l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 16.4 6.1 19.8l1.3-6.5L2.5 8.8 9.1 8z"/>') + "<h2>Reviews</h2><p>Read what others say, or share your own.</p>"
        f'<div class="btns"><a class="pill" href="{E(reviews_url)}" target="_blank" rel="noopener">Leave a review</a><a class="pill" href="{E(reviews_url)}" target="_blank" rel="noopener">Read reviews</a></div>'
        '<p class="fine">We never offer anything in return for a review.</p></div>',
    ]
    support = ('<span class="badge">Free to use</span><h1>We\'d love to <em>hear from you</em></h1><p class="lead">Spotted a mistake, have an idea, or found Lanternhire useful? Pick what suits you.</p>'
               '<div class="tiles">' + "".join(tiles) + "</div>"
               '<div class="help"><h2>Something looks wrong?</h2><ul>'
               "<li>A wrong sponsor match: use <b>Report a wrong match</b> on the result in the extension.</li>"
               "<li>A wrong or outdated fact: every fact has a source link. Check it, then email the country and the link.</li></ul>"
               f'<h2>Contact</h2><p><a href="mailto:{EMAIL}">{EMAIL}</a>. Please allow a few days for a reply.</p>'
               '<h2>Your data</h2><p>Everything is stored on your own device. See the <a href="/privacy-policy">privacy policy</a>.</p></div>')
    write("support/index.html", page(css.replace("</style>", SUPPORT_CSS + "</style>"), "Support | Lanternhire", "Send feedback, read reviews or get help with Lanternhire.", "/support/", support, wide=True))

    terms = ('<h1>Terms of use</h1><p class="muted">Last updated: 2026-12-17</p>'
             "<p>Lanternhire is a free browser extension and website provided by its owner. By using it you agree to these terms.</p>"
             "<h2>Guidance, not advice</h2><p>Lanternhire gives general information about job postings, sponsorship lists and permits, taken from official public sources. It is not legal, immigration or career advice and it does not guarantee any outcome. Always confirm on the official source before you act.</p>"
             "<h2>Checks are signals</h2><p>A verdict such as &ldquo;looks like a ghost job&rdquo; or a sponsor match is a signal based on wording, dates and public lists. It can be wrong. Lists can be incomplete, and a company on a list is not a promise of a job or a visa.</p>"
             "<h2>No warranty</h2><p>The service is provided as is, without warranties. To the extent the law allows, the owner is not liable for losses from using it.</p>"
             "<h2>Your content</h2><p>Your resume, answers and saved jobs stay on your device. We do not receive them.</p>"
             "<h2>Changes</h2><p>These terms may change. The date above changes when they do.</p>"
             f'<h2>Contact</h2><p><a href="mailto:{EMAIL}">{EMAIL}</a></p>')
    write("terms/index.html", page(css, "Terms of use | Lanternhire", "Terms of use for Lanternhire.", "/terms/", terms))

    srcs = ('<h1>Data sources and credits</h1><p class="muted">Last updated: 2026-12-24</p>'
            "<p>Lanternhire reads published government information. It is not affiliated with or endorsed by any of these bodies.</p>"
            "<h2>Sponsor lists</h2><ul>"
            '<li><b>United Kingdom:</b> Home Office, Register of licensed sponsors: workers. Contains public sector information licensed under the Open Government Licence v3.0.</li>'
            '<li><b>Canada:</b> Employment and Social Development Canada. Contains information licensed under the Open Government Licence &ndash; Canada.</li>'
            '<li><b>Netherlands:</b> Source: Immigratie- en Naturalisatiedienst (IND), public register of recognised sponsors.</li>'
            '<li><b>United States:</b> Source: U.S. Department of Labor, Office of Foreign Labor Certification, LCA disclosure data. Certified labor applications are not approved visas.</li>'
            '<li><b>Denmark:</b> Source: Danish Immigration Service (SIRI), certified companies list.</li>'
            '<li><b>Finland:</b> Source: Finnish Immigration Service (Migri), list of certified employers. Certification is not a job offer or a promise of a permit.</li>'
            '<li><b>Ireland:</b> Source: Department of Enterprise, Trade and Employment, employment permit statistics. Re-used under the Irish Public Sector Information licence.</li>'
            "</ul><h2>Country information</h2><p>Each route, document and fee line links to the official government page it comes from. The wording is Lanternhire's own.</p>"
            "<h2>Report a mistake</h2>"
            f'<p>If a credit or a fact is wrong, write to <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>')
    write("data-sources/index.html", page(css, "Data sources and credits | Lanternhire", "Where Lanternhire's information comes from, with credits.", "/data-sources/", srcs))

    # --- growth pages: guides, hub and the company lookup (original wording; list facts read from list-dates.json)
    gl = []
    for slug, t, d, _h, _d2, fn, faq in site_guides.GUIDES:
        write(f"guides/{slug}/index.html", page(css, t, d, f"/guides/{slug}/", fn(STORE), ld=[site_guides.faq_ld(faq)]))
        gl.append(f"/guides/{slug}/")
    write("guides/index.html", page(css, "Job search guides | Lanternhire", "Plain guides on spotting fake job postings, checking visa sponsors and filling applications, from the makers of Lanternhire.", "/guides/", site_guides.hub_body(STORE)))
    write("sponsor-check/index.html", page(css, "Does this company sponsor visas? Free sponsor check | Lanternhire",
          "Type a company name and see whether it appears on the official visa sponsor lists of the UK, US, Canada, Netherlands, Denmark, Finland and Ireland.",
          "/sponsor-check/", site_guides.sponsor_check_body(STORE), scripts=("/js/normalize.js", "/js/sponsor.js", "/js/sponsor-check.js")))
    write("check-offer/index.html", page(css, "Check a job offer or recruiter before you pay | Lanternhire",
          "Free phone-friendly guide to checking an overseas job offer or recruiting agent on official government pages, in English and Hindi. No sign-up.",
          "/check-offer/", site_offer.body(EMAIL, BASE), ld=[site_offer.faq_ld()], scripts=("/js/offer-check.js",)))
    write("phone/index.html", page(css, "Lanternhire on your phone: check jobs, sponsors and visa steps | Lanternhire",
          "Check a job offer, a company's visa sponsorship or a country's visa documents from any phone, free and with no sign-up. Keep your saved jobs on every device.",
          "/phone/", site_phone.hub_body(STORE)))
    write("my-jobs/index.html", page(css, "My jobs: save jobs and follow-ups on your phone | Lanternhire",
          "Save jobs, note where you applied and set follow-up dates in your browser. Join your list with the Lanternhire extension using an encrypted code. Nothing is uploaded.",
          "/my-jobs/", site_phone.body(), scripts=("/js/normalize.js", "/js/tracker.js", "/js/sync.js", "/js/my-jobs.js")))
    # --- tools, what's new, email alerts (alerts stay off until the sending service exists: set LANTERNHIRE_ALERTS=on)
    tcss = css.replace("</style>", site_tools.CSS + "</style>")
    write("tools/index.html", page(tcss, "Visa salary check, start-date planner and scam message check | Lanternhire",
          "Check whether a salary reaches the visa minimum, see government fees, plan your start date and check a recruiter message. Free, no sign-up.",
          "/tools/", site_tools.tools_body(), scripts=("/js/scam.js", "/js/msgcheck.js", "/js/paycheck.js", "/js/planner.js", "/js/tools.js")))
    shutil.copyfile(os.path.join(ROOT, "extension", "packs", "pay.json"), os.path.join(SITE, "tools", "pay.json"))
    # Lowest published visa salary per country, read by the email alerts service.
    with open(os.path.join(ROOT, "extension", "packs", "pay.json"), encoding="utf-8") as f:
        pay = json.load(f)
    today_iso = datetime.date.today().isoformat()
    alias = {"us": ["USA", "US"], "uk": ["UK", "England", "Scotland"], "ae": ["UAE"], "nl": ["Holland"]}
    floors = []
    for code, c in pay["countries"].items():
        amounts = [l["amount"] for l in c.get("levels") or [] if l.get("from", "") <= today_iso <= l.get("to", "9999")]
        if amounts:
            floors.append({"code": code, "names": [c["name"]] + alias.get(code, []), "visa": c["visa"], "currency": c["currency"], "period": c["period"], "floor": min(amounts)})
    with open(os.path.join(SITE, "visa-floor.json"), "w", encoding="utf-8") as f:
        json.dump({"read": pay["read"], "countries": floors}, f, ensure_ascii=False)
    with open(os.path.join(SITE, "news.json"), "w", encoding="utf-8") as f:
        json.dump(site_tools.news_feed(), f, ensure_ascii=False)
    write("whats-new/index.html", page(tcss, "Visa rule changes and new visa sponsors | Lanternhire",
          "Recent and upcoming work visa rule changes with official links, and employers newly added to official sponsor lists.", "/whats-new/", site_tools.news_body()))
    alerts = os.environ.get("LANTERNHIRE_ALERTS") == "on"
    if alerts:
        write("alerts/index.html", page(tcss, "Weekly job alerts by email | Lanternhire", "Open jobs from employers' own job pages, once a week. Your resume is never uploaded.",
              "/alerts/", site_tools.alerts_body(), scripts=("/js/alerts-page.js",)))
    else:
        shutil.rmtree(os.path.join(SITE, "alerts"), ignore_errors=True)
    # --- company sponsor pages (pilot): one page per company, one hub
    cdata = site_companies.load()
    cdates = site_guides.list_dates()
    citems = site_companies.entries(cdata)
    cl = ["/sponsors/"]
    for name, key, sl in citems:
        body, faq = site_companies.page_parts(name, key, cdata, cdates, STORE)
        path = f"/sponsors/{sl}/"
        write(f"sponsors/{sl}/index.html", page(css, f"Does {name} sponsor visas? Official lists checked | Lanternhire",
              f"See which official government sponsor lists {name} appears on, with the source and build date. Free guidance, not legal advice.",
              path, body, ld=[site_guides.faq_ld(faq), site_companies.breadcrumb(name, path, BASE)]))
        cl.append(path)
    write("sponsors/index.html", page(css, "Companies that sponsor visas, checked against official lists | Lanternhire",
          "Pick a company to see which official visa sponsor lists it appears on. Free guidance, not legal advice.", "/sponsors/",
          site_companies.hub_body(citems), ld=[site_companies.breadcrumb(None, "/sponsors/", BASE)]))
    # the lookup runs the extension's own matching code, so the website and the extension can never disagree
    os.makedirs(os.path.join(SITE, "js"), exist_ok=True)
    for f in ("normalize.js", "sponsor.js", "tracker.js", "sync.js", "scam.js", "msgcheck.js", "paycheck.js", "planner.js"):
        shutil.copyfile(os.path.join(ROOT, "extension", "lib", f), os.path.join(SITE, "js", f))

    urls = ["/", "/privacy-policy", "/guides/", "/sponsor-check/", "/tools/", "/whats-new/", "/check-offer/", "/phone/", "/my-jobs/"] + gl + cl + ["/countries/", "/support/", "/terms/", "/data-sources/"] + [f"/countries/{c}/" for _, c in countries] + (["/alerts/"] if alerts else [])
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{BASE}{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    write("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
    apply_email_off()
    print("pages:", len(countries) + 4, "countries:", len(countries))


if __name__ == "__main__":
    main()
