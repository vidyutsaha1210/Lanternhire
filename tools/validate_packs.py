#!/usr/bin/env python3
"""Checks country packs: structure, https links, official-looking hosts, processing-time block. Usage: validate_packs.py [files]"""
import json, re, sys, glob
from urllib.parse import urlparse
OFFICIAL = re.compile(r"(\.gov(\.[a-z]{2})?$|^gov\.|\.gov\.|\.gouv\.|\.gob\.|\.govt\.|\.gc\.ca$|^canada\.ca$|europa\.eu$|\.admin\.ch$|\.bund\.de$|auswaertiges-amt\.de$|make-it-in-germany\.com$|\.go\.jp$|\.go\.kr$|\.gv\.at$|\.overheid\.nl$|ind\.nl$|\.belgium\.be$|\.gov\.be$|\.gouv\.lu$|\.gov\.ie$|\.irishimmigration\.ie$|workpermit\.com$|\.gov\.sg$|moe\.gov|\.gov\.ae$|\.government\.nl$|\.migrationsverket\.se$|\.nyidanmark\.dk$|\.migri\.fi$|\.udi\.no$|\.formal\.ee$|\.policja|\.gov\.pl$|\.gov\.cz$|\.mzv\.cz$|\.mai\.gov|\.interior\.gob\.es$|\.inclusion\.gob\.es$|\.esteri\.it$|\.interno\.gov\.it$|\.aima\.gov\.pt$|\.sef\.pt$|\.immi\.gov\.au$|homeaffairs\.gov\.au$|\.immigration\.govt\.nz$|\.gov\.hk$|\.imi\.gov\.my$|\.gov\.qa$|\.moj\.gov\.sa$|(^|\.)irishimmigration\.ie$|fgov\.be$|(^|\.)public\.lu$|migrationsverket\.se$|nyidanmark\.dk$|migri\.fi$|udi\.no$|politsei\.ee$|(^|\.)u\.ae$|esteri\.it$|lavoro\.gov\.it$|\.uscis\.gov$|\.travel\.state\.gov$)", re.I)
KINDS = {"published_standard", "current_average", "varies", "not_published"}
def host(u): return re.sub(r"^www\.", "", (urlparse(u).hostname or "").lower())
def check(path):
    err, warn = [], []
    try: d = json.load(open(path))
    except Exception as e: return [f"bad json: {e}"], []
    for k in ("country", "name", "updated", "routes", "sponsorship"):
        if k not in d: err.append(f"missing {k}")
    for r in d.get("routes", []):
        rid = r.get("id", "?")
        for k in ("id", "title", "summary", "applies_when", "steps", "documents", "processing"):
            if k not in r: err.append(f"{rid}: missing {k}")
        p = r.get("processing") or {}
        for k in ("text", "source_url", "as_of", "kind"):
            if k not in p: err.append(f"{rid}: processing missing {k}")
        if p.get("kind") not in KINDS: err.append(f"{rid}: processing kind {p.get('kind')}")
        if p.get("kind") not in ("not_published", "varies") and not re.search(r"\d|immediate", p.get("text", ""), re.I): warn.append(f"{rid}: processing text has no number")
        jl = r.get("job_loss")
        if jl is not None:
            for k in ("text", "source_url", "as_of"):
                if not (isinstance(jl, dict) and jl.get(k)): err.append(f"{rid}: job_loss missing {k}")
        urls = [p.get("source_url")] + ([jl.get("source_url")] if isinstance(jl, dict) else []) + [x.get("source_url") for x in r.get("steps", []) + r.get("documents", [])] + [r.get("official_url")]
        for x in r.get("steps", []) + r.get("documents", []):
            if not x.get("text") or not x.get("source_url"): err.append(f"{rid}: item without text/source_url")
        for u in filter(None, urls):
            if not u.startswith("https://"): err.append(f"{rid}: non-https {u}")
            elif not OFFICIAL.search(host(u)): warn.append(f"{rid}: host not on official list: {host(u)}")
    return err, warn
if __name__ == "__main__":
    files = sys.argv[1:] or sorted(glob.glob("extension/packs/countries/[a-z][a-z].json"))
    bad = 0
    for f in files:
        e, w = check(f); print(("FAIL " if e else "ok   ") + f + (f"  errors={len(e)}" if e else "") + (f"  warnings={len(w)}" if w else ""))
        for x in e: print("   ERR", x)
        for x in sorted(set(w))[:6]: print("   warn", x)
        bad += bool(e)
    sys.exit(1 if bad else 0)
