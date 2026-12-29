"""Denmark SIRI list of companies certified under the Fast-Track scheme -> data/sponsors_dk.json.
Official page (found via search 2026-12-10; the page says when the list was last updated, at its bottom):
  https://www.nyidanmark.dk/en-GB/Words-and-concepts/SIRI/Certified-companies/The-Fast-track-Scheme%27s-certified-companies
  (moved: the old Certified-companies page is now only an index of two lists; checked 29 Dec 2026)
Documented as a table with columns "Name of company" and "CVR no.". No download file seen.
UNVERIFIED from the dev sandbox (page not fetched here): the real run is on GitHub Actions. The parser follows the
documented format and tolerates extra columns/whitespace.
Honest meaning: certified under Fast-Track = may hire non-EU/EEA staff on the quick route. A new scheme based on
collective agreements starts 1 Jan 2027 and needs a different certification, so its list may be separate."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import http_get, normalize_company
from build_sponsors_nl import _Tables, _canon

URL = "https://www.nyidanmark.dk/en-GB/Words-and-concepts/SIRI/Certified-companies/The-Fast-track-Scheme%27s-certified-companies"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "sponsors_dk.json")
ROUTE = "Fast-Track certified"
HEAD = ("nameofcompany", "company", "virksomhed", "navn")


def parse_names(html):
    p = _Tables()
    p.feed(html)
    col, names = None, []
    for row in p.rows:
        if col is None:
            canon = [_canon(c) for c in row]
            for h in HEAD:
                if h in canon:
                    col = canon.index(h)
                    break
            continue
        if col < len(row) and row[col]:
            names.append(row[col])
    if col is None:
        raise RuntimeError("no table with a 'Name of company' column found")
    return names


def aggregate(html):
    res = {}
    for name in parse_names(html):
        key = normalize_company(name)
        if key:
            res.setdefault(key, {"n": 0, "routes": [ROUTE]})["n"] += 1
    return res


def build(out_path=OUT):
    data = aggregate(http_get(URL).decode("utf-8", "replace"))
    if len(data) < 300:  # the list has hundreds of companies; a tiny result means the page changed
        raise RuntimeError("suspiciously small DK list: %d" % len(data))
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return {"source_url": URL, "rows": len(data)}


if __name__ == "__main__":
    print(build())
