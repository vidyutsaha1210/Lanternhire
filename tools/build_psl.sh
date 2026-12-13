#!/bin/sh
# Rebuilds extension/vendor/psl.min.js from the current Public Suffix List (ICANN section only) and the maintained "psl" parser (MIT).
# Needs node and npm. Run it about twice a year, then run the full tests. Output is a classic script that sets JC_psl.
set -e
cd "$(dirname "$0")/.."
W=$(mktemp -d); cd "$W"; npm init -y >/dev/null 2>&1; npm install psl esbuild >/dev/null 2>&1
curl -sSf -m 60 -o public_suffix_list.dat https://raw.githubusercontent.com/publicsuffix/list/main/public_suffix_list.dat
python3 - <<'PY'
import json
on = False; out = []; seen = set()
for l in open("public_suffix_list.dat", encoding="utf-8"):
    s = l.strip()
    if "===BEGIN ICANN DOMAINS===" in s: on = True; continue
    if "===END ICANN DOMAINS===" in s: on = False; continue
    if not on or not s or s.startswith("//"): continue
    r = s.split()[0]
    if r not in seen: seen.add(r); out.append(r)
open("node_modules/psl/data/rules.js", "w", encoding="utf-8").write("export default " + json.dumps(out, ensure_ascii=False) + ";\n")
print("ICANN rules:", len(out))
PY
npx esbuild node_modules/psl/index.js --bundle --minify --format=iife --global-name=JC_psl --outfile=psl.bundle.js >/dev/null 2>&1
{ printf '(function(g){'; sed 's/^"use strict";//' psl.bundle.js; printf ';g.JC_psl=JC_psl;if(typeof module!=="undefined"&&module.exports)module.exports=JC_psl;})(typeof self!=="undefined"?self:globalThis);\n'; } > "$OLDPWD/extension/vendor/psl.min.js"
echo "wrote extension/vendor/psl.min.js"
