"""US DOL OFLC LCA (H-1B/H-1B1/E-3) disclosure data -> data/sponsors_us.json.
Official page (verified): https://www.dol.gov/agencies/eta/foreign-labor/performance
Verified column names (LCA record layout FY2026): EMPLOYER_NAME, CASE_STATUS, RECEIVED_DATE,
DECISION_DATE, VISA_CLASS. UNVERIFIED: the exact xlsx file URLs -- I could not see hrefs. The script scrapes
the page for links named LCA_Disclosure_Data_FY<yyyy>_Q<n>.xlsx; if none found it probes the historical
pattern https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/LCA_Disclosure_Data_FY<yyyy>_Q<n>.xlsx
(and the FY26Q4-style subfolder) with HEAD requests, newest first.
Files are cumulative within a fiscal year, so we use the newest quarter of the latest FY, plus the final
quarter of the prior FY. Streaming read; only CERTIFIED cases counted (not 'Certified - Withdrawn')."""
import datetime
import json
import os
import re
import sys
import tempfile
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import http_get, download, find_links, read_table, normalize_company, UA

PAGE = "https://www.dol.gov/agencies/eta/foreign-labor/performance"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "sponsors_us.json")
FILE_RE = re.compile(r"LCA_Disclosure_Data_FY(\d{4})_Q(\d)\.xlsx", re.I)
COLS = {"name": ["EMPLOYER_NAME"], "status": ["CASE_STATUS"]}


def fy_q(url):
    m = FILE_RE.search(url)
    return (int(m.group(1)), int(m.group(2))) if m else None


def discover(html):
    return sorted(find_links(html, FILE_RE.pattern, PAGE), key=fy_q, reverse=True)


def probe_candidates():
    today = datetime.date.today()
    fy = today.year + (1 if today.month >= 10 else 0)
    found = []
    for y in (fy, fy - 1, fy - 2):
        for q in (4, 3, 2, 1):
            for folder in ("pdfs/FY%02dQ%d" % (y % 100, q), "pdfs"):
                u = "https://www.dol.gov/sites/dolgov/files/ETA/oflc/%s/LCA_Disclosure_Data_FY%d_Q%d.xlsx" % (folder, y, q)
                try:
                    urllib.request.urlopen(urllib.request.Request(u, method="HEAD", headers={"User-Agent": UA}), timeout=30)
                    found.append(u)
                    break
                except Exception:
                    pass
    return sorted(found, key=fy_q, reverse=True)


def choose(urls):
    """Newest file of latest FY + newest file of the prior FY."""
    chosen, seen = [], set()
    for u in sorted(urls, key=fy_q, reverse=True):
        fy = fy_q(u)[0]
        if fy not in seen and len(seen) < 2:
            seen.add(fy)
            chosen.append(u)
    return chosen


def count_file(path, fy, acc):
    for r in read_table(path, COLS):
        if r["status"].strip().upper() != "CERTIFIED":
            continue
        key = normalize_company(r["name"])
        if not key:
            continue
        e = acc.setdefault(key, {"n": 0, "last_year": fy})
        e["n"] += 1
        if fy > e["last_year"]:
            e["last_year"] = fy


def build(out_path=OUT):
    urls = discover(http_get(PAGE).decode("utf-8", "replace")) or probe_candidates()
    if not urls:
        raise RuntimeError("no LCA disclosure xlsx found; update URL discovery")
    chosen = choose(urls)
    acc = {}
    for u in sorted(chosen, key=fy_q):  # older FY first
        with tempfile.TemporaryDirectory() as d:
            count_file(download(u, os.path.join(d, "lca.xlsx")), fy_q(u)[0], acc)
    acc = {k: v for k, v in acc.items() if v["n"] >= 1}
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(acc, f, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return {"source_url": " ".join(chosen), "rows": len(acc)}


if __name__ == "__main__":
    print(build())
