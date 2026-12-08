#!/usr/bin/env python3
"""Writes extension/packs/countries/index.json (code, name, routes, updated, checked, review flag) from the pack files."""
import glob, json, os, sys
d = sys.argv[1] if len(sys.argv) > 1 else "extension/packs/countries"
out = []
for f in sorted(glob.glob(os.path.join(d, "[a-z][a-z].json"))):
    p = json.load(open(f)); out.append({"code": p["country"].lower(), "name": p["name"], "routes": len(p.get("routes", [])), "updated": p.get("updated"), "checked": p.get("checked"), "review": bool(p.get("review"))})
out.sort(key=lambda x: x["name"])
json.dump({"countries": out}, open(os.path.join(d, "index.json"), "w"), indent=1)
print(len(out), "countries")
