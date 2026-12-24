"""Checks on the generated website pages: structure, links, structured data, wording rules and the shared lookup code."""
import glob
import json
import os
import re
import unittest
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
BASE = "https://getlanternhire.com"


def pages():
    return sorted(glob.glob(os.path.join(SITE, "**", "index.html"), recursive=True))


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.h1 = 0; self.links = []; self.scripts = []; self.ld = []; self.title = ""; self.canon = None; self.meta = {}
        self._in = None; self._buf = ""

    def handle_starttag(self, t, a):
        a = dict(a)
        if t == "h1": self.h1 += 1
        if t == "a" and a.get("href"): self.links.append(a["href"])
        if t == "link" and a.get("rel") == "canonical": self.canon = a.get("href")
        if t == "meta":
            k = a.get("property") or a.get("name")
            if k: self.meta[k] = a.get("content", "")
        if t == "script":
            self._in = "script"; self._buf = ""; self._type = a.get("type"); self.scripts.append(a)
        if t == "title": self._in = "title"; self._buf = ""

    def handle_data(self, d):
        if self._in: self._buf += d

    def handle_endtag(self, t):
        if t == "script" and self._in == "script":
            if self._type == "application/ld+json": self.ld.append(self._buf)
            self._in = None
        if t == "title": self.title = self._buf; self._in = None


def parse(path):
    p = P(); p.feed(open(path, encoding="utf-8").read()); return p


class SitePages(unittest.TestCase):
    def test_every_page_has_basics(self):
        for f in pages():
            rel = "/" + os.path.relpath(os.path.dirname(f), SITE).replace(os.sep, "/") + "/"
            rel = "/" if rel == "/./" else rel
            p = parse(f)
            self.assertEqual(p.h1, 1, f"{rel}: exactly one h1")
            self.assertTrue(p.title.strip(), rel)
            if rel == "/privacy-policy/": continue  # hand-written legal page, kept as it is
            self.assertEqual(p.canon, BASE + rel if rel != "/" else BASE + "/", f"{rel}: canonical")
            self.assertEqual(p.meta.get("og:url"), p.canon, rel)
            self.assertTrue(p.meta.get("og:title") and p.meta.get("og:description") and p.meta.get("twitter:card"), rel)
            self.assertLessEqual(len(p.meta.get("description", "")), 200, rel + ": description length")

    def test_no_inline_executable_scripts(self):
        for f in pages():
            p = parse(f)
            for a in p.scripts:
                ok = a.get("type") == "application/ld+json" or (a.get("src", "").startswith("/js/"))
                self.assertTrue(ok, f"{f}: script must be JSON-LD or a same-site file, got {a}")

    def test_internal_links_exist(self):
        for f in pages():
            for h in parse(f).links:
                if not h.startswith("/") or h.startswith("//"): continue
                path = h.split("#")[0].split("?")[0]
                if not path: continue
                target = os.path.join(SITE, path.lstrip("/"))
                ok = os.path.isfile(target) or os.path.isfile(os.path.join(target, "index.html"))
                self.assertTrue(ok, f"{f}: broken link {h}")

    def test_sitemap_lists_every_page(self):
        sm = open(os.path.join(SITE, "sitemap.xml"), encoding="utf-8").read()
        for f in pages():
            rel = "/" + os.path.relpath(os.path.dirname(f), SITE).replace(os.sep, "/") + "/"
            rel = "/" if rel == "/./" else rel
            if rel == "/privacy-policy/": rel = "/privacy-policy"
            self.assertIn(f"<loc>{BASE}{rel}</loc>", sm, rel)

    def test_faq_json_ld_matches_visible_text(self):
        for slug in ("is-this-job-real", "does-company-sponsor-visas", "job-application-autofill", "../check-offer"):
            f = os.path.join(SITE, "guides", slug, "index.html"); p = parse(f); html = open(f, encoding="utf-8").read()
            self.assertEqual(len(p.ld), 1, slug)
            d = json.loads(p.ld[0].replace("\\u003c", "<"))
            self.assertEqual(d["@type"], "FAQPage")
            self.assertGreaterEqual(len(d["mainEntity"]), 3)
            import html as H
            for q in d["mainEntity"]:
                self.assertIn(H.escape(q["name"]), html, slug)
                self.assertIn(H.escape(q["acceptedAnswer"]["text"]), html, slug)

    def test_home_structured_data(self):
        d = json.loads(parse(os.path.join(SITE, "index.html")).ld[0])
        self.assertEqual(d["@type"], "SoftwareApplication")
        self.assertEqual(d["offers"]["price"], "0")
        self.assertNotIn("aggregateRating", d, "no invented ratings")

    def test_wording_rules(self):
        bad = [(r"\bciti(group|bank|corp)?\b", "employer name"), (r"\b(poland|warsaw|polska)\b", "location"), (r"#1(?![0-9a-fA-F])|number one|best in|world.s best", "unprovable claim")]
        for f in pages() + [os.path.join(SITE, "js", "sponsor-check.js")]:
            t = open(f, encoding="utf-8").read()
            t = re.sub(r"<script type=\"application/ld\+json\">.*?</script>", "", t, flags=re.S)
            t = re.sub(r'<a href="/sponsor-check/#c=[^"]*">[^<]*</a>', "", t)  # company names copied from official registers
            for rx, what in bad:
                if what == "location" and any(x in f.replace(os.sep, "/") for x in ("/countries/", "/whats-new/")): continue  # these pages name destination countries, not the owner's location
                self.assertIsNone(re.search(rx, t, re.I), f"{f}: {what}")

    def test_lookup_uses_the_extensions_own_code(self):
        for n in ("normalize.js", "sponsor.js"):
            a = open(os.path.join(ROOT, "extension", "lib", n), "rb").read(); b = open(os.path.join(SITE, "js", n), "rb").read()
            self.assertEqual(a, b, f"site/js/{n} must be a copy of extension/lib/{n}: run tools/build_site_pages.py")

    def test_csp_allows_only_own_scripts(self):
        h = open(os.path.join(SITE, "_headers"), encoding="utf-8").read()
        self.assertIn("script-src 'self'", h); self.assertIn("connect-src 'self'", h); self.assertIn("default-src 'none'", h)
        self.assertNotIn("unsafe-eval", h); self.assertNotIn("script-src 'unsafe", h)

    def test_guides_state_list_dates_from_data(self):
        dates = json.load(open(os.path.join(ROOT, "extension", "data", "list-dates.json")))
        t = open(os.path.join(SITE, "guides", "does-company-sponsor-visas", "index.html"), encoding="utf-8").read()
        for k, v in dates.items():
            self.assertIn(v["date"], t, k)
            self.assertIn(str(v["rows"]), t, k)


if __name__ == "__main__":
    unittest.main()


class CheckOfferPage(unittest.TestCase):
    def test_every_fact_has_an_official_source_and_both_languages(self):
        t = open(os.path.join(SITE, "check-offer", "index.html"), encoding="utf-8").read()
        self.assertEqual(t.count('class="l-en"'), t.count('class="l-hi" hidden'))
        for host in ("mea.gov.in", "u.ae", "hrsd.gov.sa"):
            self.assertIn(host, t)
        self.assertNotIn("<form", t)
        self.assertIn("/js/offer-check.js", t)


class CrossDevicePages(unittest.TestCase):
    def test_site_copies_match_the_extension_code(self):
        for f in ("tracker.js", "sync.js", "normalize.js"):
            a = open(os.path.join(ROOT, "extension", "lib", f), encoding="utf-8").read()
            b = open(os.path.join(SITE, "js", f), encoding="utf-8").read()
            self.assertEqual(a, b, f)

    def test_phone_pages_are_static_and_listed(self):
        sm = open(os.path.join(SITE, "sitemap.xml"), encoding="utf-8").read()
        for p in ("phone", "my-jobs"):
            t = open(os.path.join(SITE, p, "index.html"), encoding="utf-8").read()
            self.assertNotIn("<form", t)
            self.assertNotRegex(t, r"<script(?![^>]*\bsrc=)[^>]*>(?!\s*{)")  # no inline script except JSON-LD
            self.assertIn(f"/{p}/", sm)
        t = open(os.path.join(SITE, "my-jobs", "index.html"), encoding="utf-8").read()
        for s in ("/js/tracker.js", "/js/sync.js", "/js/my-jobs.js"):
            self.assertIn(s, t)

    def test_forward_card_has_both_languages_and_a_copy_button(self):
        t = open(os.path.join(SITE, "check-offer", "index.html"), encoding="utf-8").read()
        self.assertIn("data-copy-fwd", t)
        self.assertEqual(t.count("wa.me/?text="), 3)  # share (en), forward en, forward hi
