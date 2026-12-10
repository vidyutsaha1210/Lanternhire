"""Ireland DETE "permits issued to companies" statistics -> data/sponsors_ie.json.
Official pages (checked via WebFetch 2026-12-10):
  https://www.enterprise.gov.ie/en/publications/employment-permit-statistics-<YEAR>.html
Each year page links one xlsx of companies that were issued employment permits from 1 Jan up to the end of the previous
month. The file name changes between years (2025: permits-issued-to-companies-2025.xlsx; 2026:
employment-permits-issued-to-companies-2026.xlsx), so the link is read from the page, never guessed.
DATA LEVEL B, not a sponsor register: a company listed here was issued permits, which is evidence it hires from abroad,
not a promise it will sponsor you. The extension must word it that way.
UNVERIFIED from the dev sandbox (enterprise.gov.ie is blocked there): the real run is on GitHub Actions. The column
layout of the xlsx has not been seen, so the parser looks for a company-name header and refuses to build without one."""
import datetime
import json
import os
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import http_get, download, find_links, read_table, normalize_company

PAGE = "https://www.enterprise.gov.ie/en/publications/employment-permit-statistics-%d.html"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "sponsors_ie.json")
NAME_H = ["Employer", "Employer Name", "Company", "Company Name", "Organisation", "Name of Employer"]
ROUTE = "Permits issued (statistics)"


def company_links(html, base):
    return [u for u in find_links(html, r"compan.*\.xlsx$", base)]


def aggregate(path):
    res = {}
    for r in read_table(path, {"name": NAME_H}):
        key = normalize_company(r["name"])
        if key:
            res.setdefault(key, {"n": 0, "routes": [ROUTE]})["n"] += 1
    return res


def build(out_path=OUT, today=None):
    year = (today or datetime.date.today()).year
    last = None
    for y in (year, year - 1):  # early in a year the new page may not exist yet
        try:
            page = PAGE % y
            links = company_links(http_get(page).decode("utf-8", "replace"), page)
        except Exception as e:  # noqa: BLE001
            last = e
            continue
        if links:
            url = links[0]
            break
    else:
        raise RuntimeError("no 'permits issued to companies' xlsx found for %d/%d (%s)" % (year, year - 1, last))
    with tempfile.TemporaryDirectory() as d:
        data = aggregate(download(url, os.path.join(d, "ie.xlsx")))
    if len(data) < 500:  # thousands of companies get permits each year; a tiny result means the file changed
        raise RuntimeError("suspiciously small IE list: %d" % len(data))
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return {"source_url": url, "rows": len(data)}


if __name__ == "__main__":
    print(build())
