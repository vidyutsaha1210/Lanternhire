import datetime, json, os, shutil, sys, tempfile, unittest
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import check_facts  # noqa: E402


class AllowReview(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.today = datetime.date.today()
        d = json.load(open(os.path.join(ROOT, "extension", "packs", "countries", "de.json"), encoding="utf-8"))
        d["checked"] = self.today.isoformat(); d.pop("review", None)
        self.base = d

    def tearDown(self):
        check_facts.ALLOW_REVIEW = False
        shutil.rmtree(self.tmp, ignore_errors=True)

    def run_pack(self, d):
        p = os.path.join(self.tmp, "de.json"); json.dump(d, open(p, "w", encoding="utf-8"))
        return check_facts.check_pack(p, self.today)

    def test_review_flag_fails_by_default(self):
        d = dict(self.base, review={"since": self.today.isoformat(), "changed_urls": ["https://example.gov/x"], "unreadable_urls": []})
        r = self.run_pack(d)
        self.assertTrue(any("flagged this pack for review" in f for f in r["fail"]))

    def test_review_flag_is_a_warning_when_allowed(self):
        check_facts.ALLOW_REVIEW = True
        d = dict(self.base, review={"since": self.today.isoformat(), "changed_urls": ["https://example.gov/x"], "unreadable_urls": []})
        r = self.run_pack(d)
        self.assertFalse(any("flagged this pack for review" in f for f in r["fail"]), r["fail"])
        self.assertTrue(any("flagged this pack for review" in w for w in r["warn"]))

    def test_unsourced_fact_still_fails_when_review_is_allowed(self):
        check_facts.ALLOW_REVIEW = True
        d = json.loads(json.dumps(self.base)); d["routes"][0]["documents"].append({"text": "A document line with no source"})
        r = self.run_pack(d)
        self.assertTrue(any(f.startswith("unsourced/invalid") for f in r["fail"]), r["fail"])


if __name__ == "__main__":
    unittest.main()
