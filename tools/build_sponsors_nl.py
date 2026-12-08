"""Netherlands IND public register of recognised sponsors -> data/sponsors_nl.json.
Official pages (checked via WebFetch 2026-12-08; updated monthly by IND):
  https://ind.nl/en/public-register-recognised-sponsors/public-register-work      (route "Work")
  https://ind.nl/en/public-register-recognised-sponsors/public-register-research  (route "Research")
Each page is a single HTML table, no download file, columns: "Organisation", "KVK (Chamber of Commerce) number".
UNVERIFIED from the dev sandbox (ind.nl blocked there): the real run on GitHub Actions. The parser is
written against that documented format and tolerates extra columns/whitespace."""
import json
import os
import re
import sys
from html.parser import HTMLParser

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import http_get, normalize_company

BASE = "https://ind.nl/en/public-register-recognised-sponsors/"
PAGES = {"Work": BASE + "public-register-work", "Research": BASE + "public-register-research"}
NAME_H = ["Organisation", "Organization"]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "sponsors_nl.json")


def _canon(s):
    return re.sub(r"[^a-z0-9]+", "", s.lower())


class _Tables(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows, self._row, self._cell = [], None, None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self._row = []
        elif tag in ("td", "th") and self._row is not None:
            self._cell = []

    def handle_data(self, data):
        if self._cell is not None:
            self._cell.append(data)

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self._cell is not None and self._row is not None:
            self._row.append(re.sub(r"\s+", " ", "".join(self._cell)).strip())
            self._cell = None
        elif tag == "tr" and self._row is not None:
            if self._row:
                self.rows.append(self._row)
            self._row = None


def parse_names(html):
    """Organisation names from the register table (header row must contain 'Organisation')."""
    p = _Tables()
    p.feed(html)
    col, names = None, []
    for row in p.rows:
        if col is None:
            canon = [_canon(c) for c in row]
            for h in NAME_H:
                if _canon(h) in canon:
                    col = canon.index(_canon(h))
                    break
            continue
        if col < len(row) and row[col]:
            names.append(row[col])
    if col is None:
        raise RuntimeError("no table with an 'Organisation' column found")
    return names


def aggregate_pages(pages):
    """pages: {route: html} -> {normalized_name: {"n", "routes"}} (same shape as UK/CA)."""
    res = {}
    for route, html in pages.items():
        for name in parse_names(html):
            key = normalize_company(name)
            if not key:
                continue
            e = res.setdefault(key, {"n": 0, "routes": []})
            e["n"] += 1
            if route not in e["routes"]:
                e["routes"].append(route)
    for e in res.values():
        e["routes"].sort()
    return res


def build(out_path=OUT):
    pages = {r: http_get(u).decode("utf-8", "replace") for r, u in PAGES.items()}
    data = aggregate_pages(pages)
    if len(data) < 1000:  # the Work register has thousands of sponsors; a tiny result means the page changed
        raise RuntimeError("suspiciously small NL list: %d" % len(data))
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return {"source_url": PAGES["Work"], "rows": len(data)}


if __name__ == "__main__":
    print(build())
