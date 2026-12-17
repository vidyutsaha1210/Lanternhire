"""Company sponsor pages (pilot): facts come from the list files; wording stays careful; nothing about the owner or an employer."""
import glob, json, os, re, sys, unittest
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import site_companies  # noqa: E402


def read(p):
    return open(os.path.join(ROOT, p), encoding="utf-8").read()


class CompanyPages(unittest.TestCase):
    def setUp(self):
        self.data = site_companies.load()
        self.items = site_companies.entries(self.data)

    def test_every_pilot_company_is_on_a_list_and_has_a_page(self):
        self.assertGreaterEqual(len(self.items), 80)
        for name, key, sl in self.items:
            self.assertTrue(any(key in self.data[c] for c in site_companies.ORDER), key)
            self.assertTrue(os.path.isfile(os.path.join(ROOT, "site", "sponsors", sl, "index.html")), sl)

    def test_slugs_unique(self):
        slugs = [s for _, _, s in self.items]
        self.assertEqual(len(slugs), len(set(slugs)))

    def test_page_facts_match_the_data(self):
        for name, key, sl in self.items:
            t = read(f"site/sponsors/{sl}/index.html")
            if key in self.data["us"]:
                e = self.data["us"][key]
                self.assertIn(f'{e["n"]} certified labor condition applications', t, name)
            found = [c for c in site_companies.ORDER if key in self.data[c]]
            for c in found:
                self.assertIn(site_companies.NAMES[c], t, (name, c))
            self.assertEqual(t.count("<h1>"), 1)
            self.assertIn('rel="canonical"', t)
            self.assertIn("application/ld+json", t)

    def test_careful_wording(self):
        for f in glob.glob(os.path.join(ROOT, "site", "sponsors", "**", "*.html"), recursive=True):
            t = read(os.path.relpath(f, ROOT)).lower()
            for bad in ("guarantee", "will sponsor you", "does not sponsor", "never sponsors", "best", "citi", "vidyut", "saha"):
                self.assertFalse(bad in re.sub(r"<style>.*?</style>", "", t, flags=re.S), (f, bad))
            if not f.endswith(os.path.join("sponsors", "index.html")):
                self.assertTrue("not a promise" in t, f)

    def test_hub_and_sitemap(self):
        hub = read("site/sponsors/index.html")
        sm = read("site/sitemap.xml")
        self.assertIn("/sponsors/</loc>", sm)
        for name, key, sl in self.items:
            self.assertIn(f"/sponsors/{sl}/", hub)
            self.assertIn(f"/sponsors/{sl}/</loc>", sm)

    def test_irish_list_is_not_called_a_sponsor_register(self):
        for name, key, sl in self.items:
            if key in self.data["ie"]:
                self.assertIn("not a register of sponsors", read(f"site/sponsors/{sl}/index.html"))

    def test_country_pages_have_structured_data(self):
        for f in glob.glob(os.path.join(ROOT, "site", "countries", "*", "index.html")):
            self.assertIn("BreadcrumbList", open(f, encoding="utf-8").read(), f)


if __name__ == "__main__":
    unittest.main()
