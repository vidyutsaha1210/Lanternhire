"""Builds the website pages that come from the official country packs, plus the support and terms pages.
Run: python3 tools/build_site_pages.py   (writes into site/countries, site/support, site/terms, site/sitemap.xml, site/robots.txt)
Every fact on a country page is copied from extension/packs/countries/<code>.json with its official source link and date; nothing is added by hand.
The contact address is read from the existing published privacy policy page (or from LANTERNHIRE_CONTACT), so it is never typed into code.
"""
import glob
import html
import json
import os
import re
import shutil
import sys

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

EMAIL = contact()
LINKEDIN = "https://www.linkedin.com/in/vidyut-saha-5b85833b/"


def template_parts():
    s = open(os.path.join(SITE, "privacy-policy", "index.html"), encoding="utf-8").read()
    a, b = s.index("<style>"), s.index("</style>") + len("</style>")
    extra = (".card{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:18px 22px;margin:18px 0}"
             ".grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;padding:0;list-style:none}"
             ".grid a{display:block;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.06);text-decoration:none}"
             ".src{font-size:13px;color:#a4acd0}.doc ul{padding-left:1.2em}.doc li{margin:.35em 0}a.pill{text-decoration:none}"
             "button.pill{cursor:pointer;font:inherit;font-weight:600}input,select{width:100%;max-width:420px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#eef1ff;font:inherit}"
             "table{border-collapse:collapse;width:100%;font-size:14px}th,td{border-bottom:1px solid rgba(255,255,255,.12);padding:8px 10px;text-align:left;vertical-align:top}"
             ".res{border-left:4px solid #ffc857}.res.ok{border-left-color:#34d399}.caution{color:#ffc857}.nw{white-space:nowrap}")
    return s[a:b].replace("</style>", extra + "</style>")


def page(css, title, desc, path, body, ld=None, scripts=()):
    canon = BASE + path
    nav = ('<nav><a class="brand" href="/"><img src="/favicon.svg" width="30" height="30" alt="">Lanternhire</a>'
           '<div class="links"><a href="/#features">Features</a><a href="/guides/">Guides</a><a href="/sponsor-check/">Sponsor check</a><a href="/countries/">Countries</a><a href="/privacy-policy">Privacy policy</a>'
           f'<a class="pill" href="{STORE}" rel="noopener">Get it on Chrome</a></div></nav>')
    foot = ('<footer><span>Free guidance, not legal advice. Always confirm on the official source.</span>'
            f'<span>Owner: Vidyut Saha &middot; <a href="mailto:{EMAIL}">{EMAIL}</a> &middot; <a href="{LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a> &middot; <a href="/support/">Support</a> &middot; <a href="/terms/">Terms</a> &middot; <a href="/data-sources/">Data sources</a></span></footer>')
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{canon}">'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="Lanternhire"><meta property="og:title" content="{E(title)}">'
            f'<meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{canon}"><meta property="og:image" content="{BASE}/logo-512.png">'
            f'<meta name="twitter:card" content="summary"><meta name="twitter:title" content="{E(title)}"><meta name="twitter:description" content="{E(desc)}">'
            '<link rel="icon" href="/favicon.svg" type="image/svg+xml">' + css
            + "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False).replace("<", chr(92) + "u003c")}</script>' for x in (ld or []))
            + "".join(f'<script src="{E(x)}" defer></script>' for x in scripts)
            + f'</head><body><div class="wrap">{nav}<div class="doc">{body}</div>{foot}</div></body></html>\n')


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
        t = f"Work permits and sponsorship in {d['name']} | Lanternhire"
        desc = f"Routes, documents, processing times and official links for working in {d['name']}, copied from government pages."
        write(f"countries/{code}/index.html", page(css, t, desc, f"/countries/{code}/", country_body(d)))
    countries.sort()
    body = ("<h1>Work permits and sponsorship by country</h1>"
            '<p class="muted">Every page is built from official government sources, with a link and a date next to each fact. Free guidance, not legal advice.</p>'
            '<ul class="grid">' + "".join(f'<li><a href="/countries/{c}/">{E(n)}</a></li>' for n, c in countries) + "</ul>")
    write("countries/index.html", page(css, "Work permits and sponsorship by country | Lanternhire", "Country guides built from official government pages.", "/countries/", body))

    support = ("<h1>Support</h1><p>Lanternhire has no accounts and no server, so there is nothing to log in to.</p>"
               "<h2>Something looks wrong</h2><ul>"
               "<li>A wrong sponsor match: use <b>Report a wrong match</b> on the result in the extension. It opens a prefilled report.</li>"
               "<li>A wrong or outdated fact: every fact has a source link. Check it, then email the country and the link.</li></ul>"
               f'<h2>Contact</h2><p><a href="mailto:{EMAIL}">{EMAIL}</a>. Owner: Vidyut Saha (<a href="{LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a>). This is run by one person, so please allow a few days for a reply.</p>'
               '<h2>Your data</h2><p>Everything is stored on your own device. Remove the extension, or clear its storage, and it is gone. See the <a href="/privacy-policy">privacy policy</a>.</p>')
    write("support/index.html", page(css, "Support | Lanternhire", "How to report a mistake or get help with Lanternhire.", "/support/", support))

    terms = ('<h1>Terms of use</h1><p class="muted">Last updated: 2026-12-11</p>'
             "<p>Lanternhire is a free browser extension and website provided by Vidyut Saha. By using it you agree to these terms.</p>"
             "<h2>Guidance, not advice</h2><p>Lanternhire gives general information about job postings, sponsorship lists and permits, taken from official public sources. It is not legal, immigration or career advice and it does not guarantee any outcome. Always confirm on the official source before you act.</p>"
             "<h2>Checks are signals</h2><p>A verdict such as &ldquo;looks like a ghost job&rdquo; or a sponsor match is a signal based on wording, dates and public lists. It can be wrong. Lists can be incomplete, and a company on a list is not a promise of a job or a visa.</p>"
             "<h2>No warranty</h2><p>The service is provided as is, without warranties. To the extent the law allows, the owner is not liable for losses from using it.</p>"
             "<h2>Your content</h2><p>Your resume, answers and saved jobs stay on your device. We do not receive them.</p>"
             "<h2>Changes</h2><p>These terms may change. The date above changes when they do.</p>"
             f'<h2>Contact</h2><p><a href="mailto:{EMAIL}">{EMAIL}</a></p>')
    write("terms/index.html", page(css, "Terms of use | Lanternhire", "Terms of use for Lanternhire.", "/terms/", terms))

    srcs = ('<h1>Data sources and credits</h1><p class="muted">Last updated: 2026-12-13</p>'
            "<p>Lanternhire reads published government information. It is not affiliated with or endorsed by any of these bodies.</p>"
            "<h2>Sponsor lists</h2><ul>"
            '<li><b>United Kingdom:</b> Home Office, Register of licensed sponsors: workers. Contains public sector information licensed under the Open Government Licence v3.0.</li>'
            '<li><b>Canada:</b> Employment and Social Development Canada. Contains information licensed under the Open Government Licence &ndash; Canada.</li>'
            '<li><b>Netherlands:</b> Source: Immigratie- en Naturalisatiedienst (IND), public register of recognised sponsors.</li>'
            '<li><b>United States:</b> Source: U.S. Department of Labor, Office of Foreign Labor Certification, LCA disclosure data. Certified labor applications are not approved visas.</li>'
            '<li><b>Denmark:</b> Source: Danish Immigration Service (SIRI), certified companies list.</li>'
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
    # the lookup runs the extension's own matching code, so the website and the extension can never disagree
    os.makedirs(os.path.join(SITE, "js"), exist_ok=True)
    for f in ("normalize.js", "sponsor.js"):
        shutil.copyfile(os.path.join(ROOT, "extension", "lib", f), os.path.join(SITE, "js", f))

    urls = ["/", "/privacy-policy", "/guides/", "/sponsor-check/"] + gl + ["/countries/", "/support/", "/terms/", "/data-sources/"] + [f"/countries/{c}/" for _, c in countries]
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{BASE}{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    write("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
    print("pages:", len(countries) + 4, "countries:", len(countries))


if __name__ == "__main__":
    main()
