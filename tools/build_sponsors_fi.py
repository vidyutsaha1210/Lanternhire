"""Finland Migri list of certified employers -> data/sponsors_fi.json.
Official page (checked via WebFetch 2026-12-10; Migri says it updates the list weekly):
  https://migri.fi/en/employers/certified-employers
Documented as an HTML table with columns: Employer, Business ID, Date of issue, Date of expiry. No download file.
UNVERIFIED from the dev sandbox (migri.fi not fetched here): the real run is on GitHub Actions. The parser follows the
documented format, tolerates extra columns/whitespace, and drops rows whose expiry date is in the past.
Honest meaning: "certified employer" is Finland's fast-track status for employers, not a guarantee of a work permit."""
import datetime
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import http_get, normalize_company
from build_sponsors_nl import _Tables, _canon

URL = "https://migri.fi/en/employers/certified-employers"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "sponsors_fi.json")
ROUTE = "Certified employer"


def _date(s):
    m = re.search(r"(\d{1,2})\.(\d{1,2})\.(\d{4})", s or "")
    if m:
        return datetime.date(int(m.group(3)), int(m.group(2)), int(m.group(1)))
    m = re.search(r"(\d{1,2}) ([A-Za-z]+) (\d{4})", s or "")  # the page shows e.g. "8 March 2028"
    if m:
        try:
            return datetime.datetime.strptime("%s %s %s" % m.groups(), "%d %B %Y").date()
        except ValueError:
            pass
    m = re.search(r"(\d{4})-(\d{2})-(\d{2})", s or "")
    return datetime.date(int(m.group(1)), int(m.group(2)), int(m.group(3))) if m else None


def parse_rows(html, today=None):
    """-> list of employer names from the table whose header has 'Employer'; expired rows are skipped."""
    today = today or datetime.date.today()
    p = _Tables()
    p.feed(html)
    name_i = exp_i = None
    names = []
    for row in p.rows:
        if name_i is None:
            canon = [_canon(c) for c in row]
            if "employer" in canon:
                name_i = canon.index("employer")
                exp_i = next((i for i, c in enumerate(canon) if c in ("dateofexpiry", "expirydate")), None)
            continue
        if name_i < len(row) and row[name_i]:
            if exp_i is not None and exp_i < len(row):
                d = _date(row[exp_i])
                if d and d < today:
                    continue
            names.append(row[name_i])
    if name_i is None:
        raise RuntimeError("no table with an 'Employer' column found")
    return names


def aggregate(html, today=None):
    res = {}
    for name in parse_rows(html, today):
        key = normalize_company(name)
        if not key:
            continue
        e = res.setdefault(key, {"n": 0, "routes": [ROUTE]})
        e["n"] += 1
    return res


def build(out_path=OUT):
    data = aggregate(http_get(URL).decode("utf-8", "replace"))
    if len(data) < 20:  # a tiny result means the page changed
        raise RuntimeError("suspiciously small FI list: %d" % len(data))
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return {"source_url": URL, "rows": len(data)}


if __name__ == "__main__":
    print(build())
