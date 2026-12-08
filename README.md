# Joyvia
Browser extension (Chrome, Manifest V3). Everything runs on the user's device.
- `extension/` the extension. `lib/` has the logic (score, ats, fit, resume, internal, advice, sponsor, history).
- `packs/countries/` document checklists with official sources. `tools/` builds the sponsor lists daily.
- `tests/`: `node tests/unit.test.js`, `node tests/unit2.test.js`, `python3 -I tests/e2e.py`, `python3 -I tests/filetext.e2e.py`, `python3 -I tests/test_normalize.py`, `python3 -I tests/test_builders.py`.
- Before packaging run `tools/sync_extension_data.sh`.
