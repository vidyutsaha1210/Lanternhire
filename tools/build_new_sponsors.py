#!/usr/bin/env python3
"""Keeps data/new_sponsors.json: names that newly appear on an official sponsor list, kept for DAYS days.
Run after the lists are rebuilt and before they are committed (the old lists are read from git HEAD), or once with --baseline <commit>.
A name can be new because a company was renamed; the page says so."""
import datetime
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "new_sponsors.json")
LISTS = ["uk", "nl", "ca", "us", "dk", "ie", "fi"]
DAYS = 14
BULK = 2000  # more additions than this in one run means the source changed shape, not that thousands of employers joined


def additions(old, new):
    return sorted(k for k in new if k not in old)


def update(entries, found, today):
    """entries: earlier rows. found: {country: [(name, routes)]}. Returns rows newest first, without old or repeated ones."""
    keep = (datetime.date.fromisoformat(today) - datetime.timedelta(days=DAYS)).isoformat()
    rows = [e for e in entries if e["seen"] > keep]
    have = {(e["c"], e["name"]) for e in rows}
    for c, items in found.items():
        if len(items) > BULK:
            continue
        rows += [{"c": c, "name": n, "routes": r, "seen": today} for n, r in items if (c, n) not in have]
    return sorted(rows, key=lambda e: (-datetime.date.fromisoformat(e["seen"]).toordinal(), e["c"], e["name"]))


def old_list(ref, c):
    r = subprocess.run(["git", "show", f"{ref}:data/sponsors_{c}.json"], cwd=ROOT, capture_output=True, text=True)
    return json.loads(r.stdout) if r.returncode == 0 else None


def main(argv):
    ref = argv[argv.index("--baseline") + 1] if "--baseline" in argv else "HEAD"
    today = argv[argv.index("--date") + 1] if "--date" in argv else datetime.date.today().isoformat()
    found = {}
    for c in LISTS:
        path = os.path.join(ROOT, "data", f"sponsors_{c}.json")
        old = old_list(ref, c)
        if old is None or not os.path.exists(path):
            continue
        new = json.load(open(path, encoding="utf-8"))
        found[c] = [(k, new[k].get("routes", [])) for k in additions(old, new)]
    state = json.load(open(OUT, encoding="utf-8")) if os.path.exists(OUT) else {"since": today, "rows": []}
    since = state["since"]
    if "--baseline" in argv:
        since = subprocess.run(["git", "show", "-s", "--format=%cs", ref], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    state = {"since": since, "updated": today, "rows": update(state["rows"], found, today)}
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, separators=(",", ":"))
    print("new sponsor rows:", len(state["rows"]))


if __name__ == "__main__":
    main(sys.argv[1:])
