"""Builds the store packages from the one extension folder.
  dist/lanternhire-chrome-<version>.zip    Chrome Web Store (also accepted as-is by Microsoft Edge Add-ons)
  dist/lanternhire-firefox-<version>.zip   Firefox Add-ons (manifest adjusted: background scripts, add-on id)
Run: python3 tools/build_packages.py
Same code, same permissions, same data; only the manifest differs for Firefox. Nothing is uploaded by this script.
"""
import json
import os
import shutil
import tempfile
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = os.path.join(ROOT, "extension")
DIST = os.path.join(ROOT, "dist")
FIREFOX_ID = "lanternhire@getlanternhire.com"
SKIP_SUFFIX = (".map",)
SKIP_NAMES = ("_hashes.json",)  # written by the weekly pack check; not part of the extension


def zip_dir(src, dest):
    if os.path.exists(dest):
        os.remove(dest)
    with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as z:
        for base, dirs, files in os.walk(src):
            dirs[:] = [d for d in dirs if d != "__pycache__"]
            for f in sorted(files):
                if f.endswith(SKIP_SUFFIX) or f in SKIP_NAMES:
                    continue
                p = os.path.join(base, f)
                z.write(p, os.path.relpath(p, src).replace(os.sep, "/"))
    return dest


def main():
    os.makedirs(DIST, exist_ok=True)
    m = json.load(open(os.path.join(EXT, "manifest.json"), encoding="utf-8"))
    v = m["version"]
    out = [zip_dir(EXT, os.path.join(DIST, f"lanternhire-chrome-{v}.zip"))]
    tmp = tempfile.mkdtemp()
    try:
        ff = os.path.join(tmp, "ext")
        shutil.copytree(EXT, ff)
        fm = json.loads(json.dumps(m))
        sw = fm.get("background", {}).get("service_worker")
        if sw:
            fm["background"] = {"scripts": [sw]}
        fm["browser_specific_settings"] = {"gecko": {"id": FIREFOX_ID, "strict_min_version": "128.0",
                                                     "data_collection_permissions": {"required": ["none"]}}}
        json.dump(fm, open(os.path.join(ff, "manifest.json"), "w", encoding="utf-8"), indent=2)
        out.append(zip_dir(ff, os.path.join(DIST, f"lanternhire-firefox-{v}.zip")))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    for p in out:
        print(os.path.basename(p), os.path.getsize(p), "bytes")


if __name__ == "__main__":
    main()
