"""UK Register of Licensed Sponsors: Workers -> data/sponsors_uk.json.
Official page (verified): https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers
The CSV link (assets.publishing.service.gov.uk/media/<id>/..._Register_-_<date>.csv) changes by date,
so it is discovered from that page at run time.
Expected columns (from the register; matched case/punctuation-insensitively):
Organisation Name, Town/City, County, Type & Rating, Route."""
import json
import os
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import http_get, download, find_links
from sponsor_list import aggregate

PAGE = "https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers"
NAME_H = ["Organisation Name", "Organization Name"]
ROUTE_H = ["Route"]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "sponsors_uk.json")


def find_csv_url(html):
    links = find_links(html, r"assets\.publishing\.service\.gov\.uk/.*\.csv(\?|$)", PAGE)
    if not links:
        raise RuntimeError("no CSV link found on " + PAGE)
    return links[0]


def build(out_path=OUT):
    url = find_csv_url(http_get(PAGE).decode("utf-8", "replace"))
    with tempfile.TemporaryDirectory() as d:
        p = download(url, os.path.join(d, "uk.csv"))
        data = aggregate(p, NAME_H, ROUTE_H)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return {"source_url": url, "rows": len(data)}


if __name__ == "__main__":
    print(build())
