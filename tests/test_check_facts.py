import datetime
import json
import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "tools"))
import check_facts as cf


class T(unittest.TestCase):
    def test_repo_packs_are_fresh_today_and_stale_later(self):
        # The weekly page check may flag a pack for review. The release workflow runs check_facts with --allow-review (a flagged pack still
        # publishes, with its notice to users), so this freshness test allows it too. Flag handling itself is tested in test_review_flag_and_missing_date_fail.
        cf.ALLOW_REVIEW = True
        self.addCleanup(setattr, cf, "ALLOW_REVIEW", False)
        packs, _ = cf.run(datetime.date(2026, 12, 10), write=False)
        self.assertEqual([p["code"] for p in packs if p["fail"]], [])
        packs, _ = cf.run(datetime.date(2027, 7, 1), write=False)  # ~200 days later: everything is stale
        self.assertTrue(all(p["fail"] for p in packs))
        packs, _ = cf.run(datetime.date(2027, 4, 10), write=False)  # ~110-150 days: warn only
        self.assertTrue(all(p["warn"] and not p["fail"] for p in packs))

    def test_review_flag_and_missing_date_fail(self):
        d = tempfile.mkdtemp(); self.addCleanup(shutil.rmtree, d)
        src = os.path.join(ROOT, "extension/packs/countries/uk.json")
        pack = json.load(open(src, encoding="utf-8"))
        pack["review"] = {"since": "2026-12-01"}
        p = os.path.join(d, "uk.json"); json.dump(pack, open(p, "w"))
        r = cf.check_pack(p, datetime.date(2026, 12, 10))
        self.assertTrue(any("review" in x for x in r["fail"]))
        pack.pop("review"); pack["updated"] = "bad"
        for rt in pack["routes"]: rt["processing"]["as_of"] = "bad"
        json.dump(pack, open(p, "w"))
        self.assertTrue(any("no dates" in x for x in cf.check_pack(p, datetime.date(2026, 12, 10))["fail"]))

    def test_register_renders(self):
        packs, lists = cf.run(datetime.date(2026, 12, 10), write=False)
        md = cf.register(packs, lists, datetime.date(2026, 12, 10))
        self.assertIn("| United Kingdom |", md.replace("United Kingdom", "United Kingdom"))
        self.assertIn("sponsors_us.json", md)


if __name__ == "__main__":
    unittest.main()
