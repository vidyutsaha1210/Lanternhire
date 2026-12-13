import json, os, subprocess, sys, unittest, zipfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class Packages(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        subprocess.check_call([sys.executable, "-I", os.path.join(ROOT, "tools", "build_packages.py")], stdout=subprocess.DEVNULL)
        cls.v = json.load(open(os.path.join(ROOT, "extension", "manifest.json")))["version"]

    def manifest(self, kind):
        z = zipfile.ZipFile(os.path.join(ROOT, "dist", f"lanternhire-{kind}-{self.v}.zip"))
        return json.loads(z.read("manifest.json")), z

    def test_chrome_matches_extension(self):
        m, z = self.manifest("chrome")
        self.assertEqual(m, json.load(open(os.path.join(ROOT, "extension", "manifest.json"))))
        self.assertIn("popup.html", z.namelist())

    def test_firefox_manifest(self):
        m, z = self.manifest("firefox")
        self.assertEqual(m["background"], {"scripts": ["background.js"]})
        self.assertIn("gecko", m["browser_specific_settings"])
        c, _ = self.manifest("chrome")
        self.assertEqual(m["permissions"], c["permissions"])  # no extra permissions for Firefox
        self.assertEqual(m["host_permissions"], c["host_permissions"])

    def test_no_secrets_or_tests_shipped(self):
        _, z = self.manifest("chrome")
        for n in z.namelist():
            self.assertFalse(n.startswith(("tests/", ".git", "tools/")), n)

class SitePages(unittest.TestCase):
    def test_every_country_has_a_page_with_sources(self):
        d = os.path.join(ROOT, "extension", "packs", "countries")
        for f in os.listdir(d):
            if f in ("index.json", "_hashes.json") or not f.endswith(".json"):
                continue
            code = f[:-5]
            p = os.path.join(ROOT, "site", "countries", code, "index.html")
            self.assertTrue(os.path.exists(p), code)
            s = open(p, encoding="utf-8").read()
            self.assertIn("Official source", s, code)
            self.assertNotIn("Coming to", s)

class OnlyOneManifest(unittest.TestCase):
    def test_store_allows_one_manifest_json(self):
        # The Chrome Web Store rejects any package holding a second file named manifest.json.
        import zipfile, subprocess, sys
        zp = os.path.join(ROOT, "dist", "lanternhire-chrome-%s.zip" % json.load(open(os.path.join(ROOT, "extension", "manifest.json")))["version"])
        if not os.path.exists(zp):  # dist/ is not in git: build the package first (fresh checkout, CI)
            subprocess.run([sys.executable, "-I", os.path.join(ROOT, "tools", "build_packages.py")], check=True, cwd=ROOT)
        z = zipfile.ZipFile(zp)
        names = [n for n in z.namelist() if n.split("/")[-1].lower() == "manifest.json"]
        self.assertEqual(names, ["manifest.json"])


if __name__ == "__main__":
    unittest.main()
