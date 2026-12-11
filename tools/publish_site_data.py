#!/usr/bin/env python3
"""Reference-data publishing for live updates.
  python3 tools/publish_site_data.py --bundle   writes extension/data/data-shas.json (fingerprints of the data shipped inside the extension)
  python3 tools/publish_site_data.py            also copies the same files to site/d/ with a manifest.json, so the extension can download newer data
Run tools/sync_extension_data.sh and tools/build_pack_index.py first. Only static JSON is published, never code."""
import hashlib, json, os, re, shutil, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = os.path.join(ROOT, "extension")
KEEP = [re.compile(r"^data/sponsors_[a-z]{2}\.json$"), re.compile(r"^data/list-dates\.json$"), re.compile(r"^packs/countries/(index|[a-z]{2})\.json$")]


def keys():
    out = []
    for base in ("data", "packs/countries"):
        d = os.path.join(EXT, base)
        for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            k = base + "/" + f
            if any(p.match(k) for p in KEEP):
                out.append(k)
    return out


def fingerprints():
    files = {}
    for k in keys():
        b = open(os.path.join(EXT, k), "rb").read()
        json.loads(b.decode("utf-8"))  # must be valid JSON
        files[k] = {"sha": hashlib.sha256(b).hexdigest()[:16], "bytes": len(b)}
    return files


def main():
    files = fingerprints()
    json.dump({"v": 1, "files": files}, open(os.path.join(EXT, "data", "data-shas.json"), "w"), sort_keys=True, separators=(",", ":"))
    if "--bundle" in sys.argv:
        print("bundle fingerprints:", len(files)); return
    out = os.path.join(ROOT, "site", "d")
    shutil.rmtree(out, ignore_errors=True)
    for k in files:
        os.makedirs(os.path.dirname(os.path.join(out, k)), exist_ok=True)
        shutil.copy(os.path.join(EXT, k), os.path.join(out, k))
    json.dump({"v": 1, "built": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d"), "files": files}, open(os.path.join(out, "manifest.json"), "w"), sort_keys=True, separators=(",", ":"))
    print("published", len(files), "files to site/d")


if __name__ == "__main__":
    main()
