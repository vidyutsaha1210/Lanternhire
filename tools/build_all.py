"""Run each builder; write data/manifest.json (date, rows, source URL per file)."""
import datetime
import importlib
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
BUILDERS = ["build_sponsors_uk", "build_sponsors_us", "build_sponsors_ca", "build_sponsors_nl",
            "build_sponsors_fi", "build_sponsors_dk", "build_sponsors_ie"]


def main():
    os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
    mpath = os.path.join(ROOT, "data", "manifest.json")
    try:
        with open(mpath) as f:
            manifest = json.load(f)
    except Exception:
        manifest = {}
    failed = []
    for name in BUILDERS:
        out = "sponsors_%s.json" % name.rsplit("_", 1)[1]
        try:
            info = importlib.import_module(name).build()
            manifest[out] = {"date": datetime.date.today().isoformat(),
                             "rows": info["rows"], "source_url": info["source_url"]}
            print("OK  ", out, info["rows"])
        except Exception as e:  # keep previous file/manifest entry on failure
            failed.append(name)
            print("FAIL", name, repr(e), file=sys.stderr)
    with open(mpath, "w") as f:
        json.dump(manifest, f, indent=1, sort_keys=True)
    return 1 if len(failed) == len(BUILDERS) else 0  # new lists may fail until their real first run is checked


if __name__ == "__main__":
    sys.exit(main())
