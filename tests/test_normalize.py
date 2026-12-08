import json
import os
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "tools"))
from normalize import normalize_company


class T(unittest.TestCase):
    def test_cases(self):
        with open(os.path.join(HERE, "normalize_cases.json"), encoding="utf-8") as f:
            cases = json.load(f)
        self.assertEqual(len(cases), 24)
        for c in cases:
            self.assertEqual(normalize_company(c["in"]), c["out"], c["in"])


if __name__ == "__main__":
    unittest.main()
