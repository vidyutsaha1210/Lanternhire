"""Canada TFWP positive-LMIA employers list -> data/sponsors_ca.json.
Dataset (verified): https://open.canada.ca/data/en/dataset/90fed587-1364-4f33-a9ee-208181dc0b97
The latest English XLSX is discovered through the CKAN API of open.canada.ca
(resources named like tfwp_2026q2_pos_en.xlsx; verified for the 2026Q2 file).
Column names were NOT visible to me: header row is auto-detected (title rows skipped) and matched against
likely names 'Employer' and 'Program Stream' -- UNVERIFIED, check on first CI run. n = rows per employer."""
import json
import os
import re
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import http_get, download
from sponsor_list import aggregate

PKG = "https://open.canada.ca/data/api/action/package_show?id=90fed587-1364-4f33-a9ee-208181dc0b97"
NAME_H = ["Employer", "Employer Name", "Business Operating Name", "Employeur"]
ROUTE_H = ["Program Stream", "Stream", "Program", "Programme"]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "sponsors_ca.json")
URL_RE = re.compile(r"tfwp_(\d{4})q(\d)_pos_en\.(xlsx|csv)$", re.I)


def pick_latest(resource_urls):
    best = None
    for u in resource_urls:
        m = URL_RE.search(u or "")
        if m:
            k = (int(m.group(1)), int(m.group(2)))
            if best is None or k > best[0]:
                best = (k, u)
    if not best:
        raise RuntimeError("no tfwp_YYYYqN_pos_en file in dataset")
    return best[1]


def build(out_path=OUT):
    pkg = json.loads(http_get(PKG).decode("utf-8"))
    url = pick_latest([r.get("url") for r in pkg["result"]["resources"]])
    with tempfile.TemporaryDirectory() as d:
        p = download(url, os.path.join(d, "ca" + os.path.splitext(url)[1]))
        data = aggregate(p, NAME_H, ROUTE_H)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return {"source_url": url, "rows": len(data)}


if __name__ == "__main__":
    print(build())
