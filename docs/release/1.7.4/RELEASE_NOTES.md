# Lanternhire 1.7.4 release notes (13 Dec 2026)

Fix release. No new permissions, no new network hosts, no new data collected.

## Fixed
- **Shared hosting no longer looks like a company (scan alert #47, P1).** The bundled Public Suffix List now includes the private section, so `tenant.vercel.app`, `acme.github.io`, `acme.netlify.app` and similar are treated as shared hosts. A page on one can no longer earn "Looks active" by matching a company name.
- **Autofill re-checks each field right before writing (alert #46, P2).** A field whose label, type or state changed during the check gets nothing. Password fields and skipped types are never written.
- **Autofill ignores hidden placeholder text (alert #48, P2).** A saved-answer question is matched on the placeholder only if it is really visible.
- **Resume file chooser has an accessible name** (WCAG label violation).
- **Compare countries button shows its icon** (it rendered as a solid orange square).
- **Site: larger invisible tap area on header and footer links**, layout unchanged.

## Added (tests and docs only)
- `tests/autofill_recheck.e2e.py`, `tests/test_manifest_security.py`, `tests/final_validation.e2e.py`, shared-host and date cases in `tests/unit.test.js`.
- QA reports in `docs/qa/` (7 files) and this folder.

## Unchanged
Permissions, CSP, data model, signed live data, country packs.
