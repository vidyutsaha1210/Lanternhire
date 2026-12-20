#!/usr/bin/env python3
"""Weekly check of the official pages behind every country pack.
Fetches each source_url, hashes the readable text, compares with the last run (packs/_hashes.json),
and marks the pack 'review' when a page changed or can no longer be read. It never edits facts itself:
a person (or a reviewed update) changes the pack text, then runs with --accept to reset the baseline.
Usage: refresh_packs.py [--dir extension/packs/countries] [--accept CODE] [--today YYYY-MM-DD]"""
import argparse, glob, hashlib, json, os, re, sys, time, urllib.request
from html.parser import HTMLParser
SKIP = {"script", "style", "noscript", "nav", "footer", "header", "svg", "form"}
class Text(HTMLParser):
    def __init__(s): super().__init__(); s.out = []; s.depth = 0
    def handle_starttag(s, t, a):
        if t in SKIP: s.depth += 1
    def handle_endtag(s, t):
        if t in SKIP and s.depth: s.depth -= 1
    def handle_data(s, d):
        if not s.depth: s.out.append(d)
def readable(html):
    p = Text(); p.feed(html); t = re.sub(r"\s+", " ", " ".join(p.out)).strip()
    return t
def fetch(url, timeout=25):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; LanternhirePackCheck/1.0)"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        if r.status != 200: raise IOError(f"HTTP {r.status}")
        return r.read(3_000_000).decode("utf-8", "replace")
def urls_of(pack):
    u = set()
    def add(x):
        if isinstance(x, str) and x.startswith("https://"): u.add(x)
    add((pack.get("sponsorship") or {}).get("source_url"))
    for r in pack.get("routes", []):
        add(r.get("official_url")); add((r.get("processing") or {}).get("source_url"))
        for k in ("steps", "documents", "fees"):
            for it in r.get(k, []): add(it.get("source_url"))
    for it in pack.get("general_documents", []): add(it.get("source_url") if isinstance(it, dict) else None)
    return sorted(u)
def manual_urls(pack, today, days=14):
    """URLs a person re-read by hand in the last `days` days (pack field manual_check {date, urls}).
    Pages that block robots stay unreadable for the weekly fetch; this stops them re-flagging every Monday."""
    m = pack.get("manual_check") or {}
    try:
        import datetime as dt
        age = (dt.date.fromisoformat(today) - dt.date.fromisoformat(m.get("date", ""))).days
    except Exception:
        return set(), ""
    return (set(m.get("urls", [])), m["date"]) if 0 <= age <= days else (set(), "")

def run(dirp, today, fetcher=fetch, accept=None, delay=0.5):
    hp = os.path.join(dirp, "_hashes.json")
    hashes = json.load(open(hp)) if os.path.exists(hp) else {}
    summary = {}
    for f in sorted(glob.glob(os.path.join(dirp, "[a-z][a-z].json"))):
        pack = json.load(open(f)); code = pack["country"].lower(); changed, unreadable = [], []
        manual, mdate = manual_urls(pack, today)
        for u in urls_of(pack):
            h = hashes.setdefault(u, {})
            try:
                txt = readable(fetcher(u)); dig = hashlib.sha256(txt[:60000].encode()).hexdigest()
                h["fails"] = 0
                if accept == code or "hash" not in h: h["hash"] = dig; h["len"] = len(txt)
                elif h["hash"] != dig:
                    if u in manual and h.get("checked", "") <= mdate: h["hash"] = dig; h["len"] = len(txt)
                    else: changed.append(u)
                h["checked"] = today
            except Exception as e:
                h["fails"] = h.get("fails", 0) + 1; h["error"] = str(e)[:80]
                if h["fails"] >= 3 and u not in manual: unreadable.append(u)
            time.sleep(delay)
        pack["checked"] = today
        if accept == code: pack.pop("review", None)
        elif changed or unreadable:
            pack["review"] = {"since": (pack.get("review") or {}).get("since", today), "changed_urls": changed, "unreadable_urls": unreadable}
        json.dump(pack, open(f, "w"), ensure_ascii=False, indent=1)
        summary[code] = {"changed": len(changed), "unreadable": len(unreadable), "checked_urls": len(urls_of(pack))}
    json.dump(hashes, open(hp, "w"), indent=1, sort_keys=True)
    return summary
if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--dir", default="extension/packs/countries"); ap.add_argument("--accept"); ap.add_argument("--today", default=time.strftime("%Y-%m-%d"))
    a = ap.parse_args(); s = run(a.dir, a.today, accept=a.accept and a.accept.lower())
    for k, v in s.items(): print(k, v)
    sys.exit(0)
