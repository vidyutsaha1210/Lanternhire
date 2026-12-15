import glob
import json
import os
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "tools"))
import validate_packs  # noqa: E402

EU_SOURCE = "https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal/eu-blue-card_en"


class T(unittest.TestCase):
    def test_every_blue_card_route_carries_the_sourced_grace_period(self):
        found = 0
        for base in ("extension/packs/countries", "packs/countries"):
            for f in sorted(glob.glob(os.path.join(ROOT, base, "[a-z][a-z].json"))):
                d = json.load(open(f, encoding="utf-8"))
                for r in d["routes"]:
                    if "blue-card" in r["id"]:
                        found += 1
                        jl = r.get("job_loss") or {}
                        self.assertEqual(jl.get("source_url"), EU_SOURCE, f)
                        self.assertIn("three months", jl.get("text", ""), f)
                        self.assertIn("six months", jl.get("text", ""), f)
                        self.assertRegex(jl.get("as_of", ""), r"^\d{4}-\d{2}-\d{2}$", f)
        self.assertEqual(found, 22)  # 11 countries, both pack folders

    def test_both_pack_folders_stay_in_step(self):
        for f in sorted(glob.glob(os.path.join(ROOT, "extension/packs/countries", "[a-z][a-z].json"))):
            other = os.path.join(ROOT, "packs/countries", os.path.basename(f))
            a, b = json.load(open(f, encoding="utf-8")), json.load(open(other, encoding="utf-8"))
            for d in (a, b):
                d.pop("checked", None); d.pop("review", None)
            self.assertEqual([r.get("job_loss") for r in a["routes"]], [r.get("job_loss") for r in b["routes"]], f)

    def test_validator_rejects_a_grace_period_without_a_source(self):
        import tempfile, shutil
        d = tempfile.mkdtemp(); self.addCleanup(shutil.rmtree, d)
        pack = json.load(open(os.path.join(ROOT, "extension/packs/countries/de.json"), encoding="utf-8"))
        for r in pack["routes"]:
            if "blue-card" in r["id"]:
                r["job_loss"] = {"text": "x", "as_of": "2026-11-14"}
        p = os.path.join(d, "de.json"); json.dump(pack, open(p, "w", encoding="utf-8"))
        err, _ = validate_packs.check(p)
        self.assertTrue(any("job_loss missing source_url" in e for e in err), err)


if __name__ == "__main__":
    unittest.main()
