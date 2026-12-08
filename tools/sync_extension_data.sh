#!/bin/sh
# Copies the country packs and the daily-refreshed sponsor lists into the extension folder before packaging.
set -e
cd "$(dirname "$0")/.."
mkdir -p extension/packs/countries extension/data
cp packs/countries/*.json extension/packs/countries/
for f in data/sponsors_*.json; do [ -f "$f" ] && cp "$f" extension/data/ || true; done
echo synced
