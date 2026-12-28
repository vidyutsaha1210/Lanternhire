import json, os, shutil, sys, tempfile, unittest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "tools"))
import refresh_packs as R
PACK = {"country": "ZZ", "name": "Zedland", "updated": "2026-12-01", "sponsorship": {"source_url": "https://a.example/s"},
        "routes": [{"id": "r", "official_url": "https://a.example/o", "processing": {"source_url": "https://a.example/p"}, "steps": [{"text": "x", "source_url": "https://a.example/o"}], "documents": []}]}
class T(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.mkdtemp(); json.dump(PACK, open(os.path.join(self.d, "zz.json"), "w")); self.pages = {}
    def f(self, u):
        v = self.pages[u]
        if isinstance(v, Exception): raise v
        return v
    def test_flow(self):
        for u in R.urls_of(PACK): self.pages[u] = "<html><nav>menu</nav><p>Processing takes 30 days</p></html>"
        s = R.run(self.d, "2026-12-07", fetcher=self.f, delay=0); self.assertEqual(s["zz"]["changed"], 0)
        s = R.run(self.d, "2026-12-14", fetcher=self.f, delay=0); self.assertEqual(s["zz"]["changed"], 0); self.assertNotIn("review", json.load(open(os.path.join(self.d, "zz.json"))))
        self.pages["https://a.example/p"] = "<p>Processing takes 45 days</p>"
        R.run(self.d, "2026-12-21", fetcher=self.f, delay=0); p = json.load(open(os.path.join(self.d, "zz.json")))
        self.assertEqual(p["review"]["changed_urls"], ["https://a.example/p"]); self.assertEqual(p["review"]["since"], "2026-12-21")
        R.run(self.d, "2026-12-28", fetcher=self.f, delay=0); self.assertEqual(json.load(open(os.path.join(self.d, "zz.json")))["review"]["since"], "2026-12-21")
        R.run(self.d, "2026-12-29", fetcher=self.f, accept="zz", delay=0); self.assertNotIn("review", json.load(open(os.path.join(self.d, "zz.json"))))
        R.run(self.d, "2027-01-05", fetcher=self.f, delay=0); self.assertNotIn("review", json.load(open(os.path.join(self.d, "zz.json"))))
    def test_menu_noise_ignored(self):
        for u in R.urls_of(PACK): self.pages[u] = "<nav>a</nav><p>same</p>"
        R.run(self.d, "d1", fetcher=self.f, delay=0)
        for u in self.pages: self.pages[u] = "<nav>different menu</nav><p>same</p>"
        self.assertEqual(R.run(self.d, "d2", fetcher=self.f, delay=0)["zz"]["changed"], 0)
    def test_unreadable_needs_three_fails(self):
        for u in R.urls_of(PACK): self.pages[u] = "<p>ok</p>"
        R.run(self.d, "d1", fetcher=self.f, delay=0); self.pages["https://a.example/s"] = IOError("HTTP 404")
        for i in range(2): R.run(self.d, f"d{i+2}", fetcher=self.f, delay=0)
        self.assertNotIn("review", json.load(open(os.path.join(self.d, "zz.json"))))
        R.run(self.d, "d4", fetcher=self.f, delay=0); self.assertEqual(json.load(open(os.path.join(self.d, "zz.json")))["review"]["unreadable_urls"], ["https://a.example/s"])
    def test_pay_pages(self):
        root = tempfile.mkdtemp(); d = os.path.join(root, "countries"); os.mkdir(d)
        json.dump(PACK, open(os.path.join(d, "zz.json"), "w"))
        json.dump({"countries": {"zz": {"source": "https://b.example/pay", "fees": [{"url": "https://a.example/o"}]}}}, open(os.path.join(root, "pay.json"), "w"))
        self.pages["https://b.example/pay"] = "<p>100</p>"
        r = R.check_pay(d, "d1", fetcher=self.f, delay=0); self.assertEqual((r["checked_urls"], r["changed"]), (1, []))
        self.pages["https://b.example/pay"] = "<p>200</p>"
        for day in ("d2", "d3"): self.assertEqual(R.check_pay(d, day, fetcher=self.f, delay=0)["changed"], ["https://b.example/pay"])
        self.assertEqual(R.check_pay(d, "d4", fetcher=self.f, accept="pay", delay=0)["changed"], [])
        self.pages["https://b.example/pay"] = IOError("blocked")
        r = R.check_pay(d, "d5", fetcher=self.f, delay=0); self.assertEqual(r["unreadable"], ["https://b.example/pay"])
        self.assertIn("https://b.example/pay", R.pay_report(r, "d5"))
    def test_manual_check_stops_reflag(self):
        for u in R.urls_of(PACK): self.pages[u] = "<p>ok</p>"
        R.run(self.d, "2026-12-01", fetcher=self.f, delay=0)
        self.pages["https://a.example/s"] = IOError("blocked"); self.pages["https://a.example/p"] = "<p>new text</p>"
        fp = os.path.join(self.d, "zz.json"); p = json.load(open(fp)); p["manual_check"] = {"date": "2026-12-20", "urls": ["https://a.example/s", "https://a.example/p"]}; json.dump(p, open(fp, "w"))
        for i in range(4): R.run(self.d, "2026-12-2%d" % (1 + i), fetcher=self.f, delay=0)
        self.assertNotIn("review", json.load(open(fp)))
        R.run(self.d, "2027-01-10", fetcher=self.f, delay=0)
        self.assertEqual(json.load(open(fp))["review"]["unreadable_urls"], ["https://a.example/s"])
if __name__ == "__main__": unittest.main()
