# Sponsor lookup notes (for UI wiring)

## Matching (extension/lib/sponsor.js + normalize.js, mirrored in tools/normalize.py)
- Normalised key: lowercase, accents/punctuation removed, trailing legal suffixes dropped (inc, ltd, pvt, private, pte, nv, ab, srl, spa, sas, se, kg, ...), leading "the" dropped, the word "and" dropped ("Marks and Spencer" == "Marks & Spencer").
- Lookup tries the exact key first, then safe variants: trailing regional words removed (india, uk, usa, canada, netherlands, europe, emea, apac, global, international, worldwide, americas), e.g. "Acme India Pvt Ltd" -> "acme". Keys under 3 chars are never used. No fuzzy/partial matching.
- Each listed result has `matchType` ("exact" | "variant") and `matchedKey`. UI should show a caution for "variant" and offer "Report wrong match".
- `lists.nl` is optional: undefined = skipped (older bundles), null = "no_data". Country aliases: NL / Netherlands.
- After this change, data files must be rebuilt (keys changed for names with "and" or the new suffixes): run tools/build_all.py (daily action does it).

## Report wrong match
- `JC_sponsor.reportWrongMatchUrl({company, country?, results?|lists?})` returns a prefilled GitHub new-issue URL (no network call). Open it with chrome.tabs.create / a link target=_blank.
- Content: company name + matched list names only. Repo is the single constant `REPORT_REPO = "vidyutsaha1210/lanternhire"` at top of sponsor.js (also exported). Change it there only.
- `buildReport(info)` returns {title, body}.

## Netherlands
- tools/build_sponsors_nl.py scrapes IND's register pages (Work, Research) -> data/sponsors_nl.json, wired into build_all.py; sync_extension_data.sh already copies data/sponsors_*.json. The extension must still load `data/sponsors_nl.json` into `lists.nl` (popup/background side).
- Not yet run against the live site (ind.nl is not reachable from the dev sandbox): needs a real run on GitHub Actions.
