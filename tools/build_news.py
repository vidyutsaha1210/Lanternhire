"""Official visa news for the What's new page and the weekly email: data/news.json.
Only government feeds; titles are copied as published; the status comes from the source's own document type and date, never from guessing.
If a feed fails, the items already held for that country are kept. Germany, Poland and other countries have no dependable feed: their dated
changes are added by hand in data/rule_changes.json during the weekly official-source scan."""
import datetime
import json
import os
import re
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "news.json")
DAYS = 365
PER_COUNTRY = 8
HOSTS = {"US": "https://www.federalregister.gov/", "UK": "https://www.gov.uk/", "CA": "https://www.canada.ca/"}
US_WORDS = re.compile(r"H-1B|H-2B|\bL-1\b|\bO-1\b|nonimmigrant worker|prevailing wage|labor certification|employment authorization|optional practical training|employment-based", re.I)
CA_WORDS = re.compile(r"work permit|foreign worker|express entry|study permit|international student|visa|skilled|permanent resid|immigration levels", re.I)


def fr_url():
    q = [("conditions[agencies][]", a) for a in ("u-s-citizenship-and-immigration-services", "employment-and-training-administration", "state-department")]
    q += [("conditions[type][]", "RULE"), ("conditions[type][]", "PRORULE"), ("per_page", "200"), ("order", "newest")]
    q += [("fields[]", f) for f in ("title", "abstract", "type", "publication_date", "effective_on", "html_url")]
    return "https://www.federalregister.gov/api/v1/documents.json?" + urllib.parse.urlencode(q)


UK_URL = "https://www.gov.uk/api/content/government/collections/immigration-rules-statement-of-changes"
CA_URL = "https://api.io.canada.ca/io-server/gc/news/en/v2?dept=departmentofcitizenshipandimmigration&sort=publishedDate&orderBy=desc&pick=50&format=json"


def parse_us(d):
    out = []
    for r in d["results"]:
        if not US_WORDS.search((r.get("title") or "") + " " + (r.get("abstract") or "")):
            continue
        item = {"c": "US", "title": r["title"], "date": r["publication_date"], "url": r["html_url"], "kind": "proposed" if r["type"].lower().startswith("proposed") else "rule"}
        if item["kind"] == "rule" and r.get("effective_on"):
            item["effective"] = r["effective_on"]
        out.append(item)
    return out


def title_date(title):
    """The publication date written in the title (GOV.UK's public_updated_at is the last edit, not publication)."""
    m = re.search(r"(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})", title)
    return datetime.datetime.strptime(" ".join(m.groups()), "%d %B %Y").date().isoformat() if m else None


def parse_uk(d):
    return [{"c": "UK", "title": x["title"], "date": title_date(x["title"]) or x["public_updated_at"][:10], "url": "https://www.gov.uk" + x["base_path"], "kind": "statement"}
            for x in d["links"]["documents"]]


def parse_ca(d):
    return [{"c": "CA", "title": x["title"], "date": x["publishedDate"][:10], "url": x["link"], "kind": "announcement"}
            for x in d["feed"]["entry"] if CA_WORDS.search(x.get("title", "") + " " + x.get("teaser", ""))]


SOURCES = {"US": (fr_url(), parse_us), "UK": (UK_URL, parse_uk), "CA": (CA_URL, parse_ca)}


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Lanternhire news check (hello@getlanternhire.com)"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.load(r)


def clean(items, country, today):
    keep = (datetime.date.fromisoformat(today) - datetime.timedelta(days=DAYS)).isoformat()
    good = [i for i in items if i["url"].startswith(HOSTS[country]) and keep <= i["date"] <= today]
    return sorted(good, key=lambda i: i["date"], reverse=True)[:PER_COUNTRY]


def build(old, get, today):
    """old: earlier news.json content. get(url) -> parsed JSON. Returns the new content."""
    items, checked = [], dict(old.get("checked", {}))
    for c, (url, parse) in SOURCES.items():
        try:
            found = clean(parse(get(url)), c, today)
            checked[c] = today
        except Exception as e:  # a broken feed must not wipe what was held
            print(f"news {c}: kept earlier items ({type(e).__name__}: {e})")
            found = [i for i in old.get("items", []) if i["c"] == c]
        seen = {i["url"]: i.get("seen") for i in old.get("items", [])}
        items += [dict(i, seen=seen.get(i["url"]) or today) for i in found]
    return {"checked": checked, "items": sorted(items, key=lambda i: (i["date"], i["c"]), reverse=True)}


def main():
    old = json.load(open(OUT, encoding="utf-8")) if os.path.exists(OUT) else {}
    new = build(old, fetch, datetime.date.today().isoformat())
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(new, f, ensure_ascii=False, indent=1)
    print("news items:", len(new["items"]))


if __name__ == "__main__":
    main()
