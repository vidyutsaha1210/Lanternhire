#!/bin/sh
# Copies the daily-refreshed sponsor lists into the extension folder before packaging.
set -e
cd "$(dirname "$0")/.."
mkdir -p extension/data
[ -f data/manifest.json ] && cp data/manifest.json extension/data/list-dates.json || true  # list dates, shown in the popup
for f in data/sponsors_*.json; do [ -f "$f" ] && cp "$f" extension/data/ || true; done
echo synced
python3 tools/publish_site_data.py --bundle  # fingerprints of the data shipped here, so the extension only downloads what differs
