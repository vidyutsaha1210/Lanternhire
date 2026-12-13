# Lanternhire QA report: 1.7.4 candidate (built on 1.7.3)
Date: 13 Dec 2026. Branch `release-1.7.4` (not merged, not released, not published). Scope: your master QA prompt, run on the repository as it stands.

## What was and was not done
- Done: source audit (manifest, messaging, unsafe code, network hosts, vendor libraries, licences), full automated test run, new regression tests, keyboard and accessibility scan (axe-core 4.x, WCAG 2 A/AA and best practice) on the popup, tracker, compare and permit pages, fixes for verified findings.
- Done with a limit: browser tests use Playwright's Chromium (headless "new" mode) with the unpacked extension. This is real Chromium, not the Google Chrome app, and not a clean human profile.
- Not done: live commercial sites (LinkedIn, Indeed, live Greenhouse, Lever, Ashby): this test machine cannot reach them, and the prompt forbids getting around access limits. Job-board APIs and pages were replaced by deterministic mocks. No human smoke test in Chrome.
- The "independent verification agent" was not a separate system. The check of each fix was: the new test fails on the old 1.7.3 code and passes on the new code (shown below). It is the same session, so call it self-verified, not independent.

## Tests executed (exact counts from the run of 13 Dec 2026)
| Suite | Result |
|---|---|
| JavaScript unit and module tests (18 files; `unit.test.js` alone 197) | 0 failures |
| Python tests (`tests/test_*.py`, now including `test_manifest_security.py`, 8 checks) | 37 run, 37 OK |
| Pack validation (`validate_packs.py`) and fact check (`check_facts.py --allow-review`) | 32 packs, 7 lists, 0 failing, 0 warnings |
| Browser: main e2e | 25 pass |
| Browser: popup_extra | 34 pass |
| Browser: readers | 15 pass |
| Browser: autofill_hidden | 43 of 43 |
| Browser: autofill_recheck (new) | 11 of 11 |
| Browser: data (plus REPLAY 2, OLD 1, BAD_SIG 2, BIG 2) | 13 + 7 pass |
| Browser: tracker | 33 pass |
| Browser: answers | 11 pass |
| Browser: filetext | 7 pass |
| Browser: greenhouse | 5 pass |
| Browser: watch | 15 pass |
| Browser: final_validation (the packaged zip, as installed) | 17 pass |
| Accessibility scan (axe) | 1 violation found (fixed), rest 0 |
| Keyboard: 14 Tab presses through the popup | every stop had a visible focus ring |
Failed after fixes: 0. Not executed: see "Not executed" in the readiness report and the NOT TESTED rows in the matrix.

## Findings
See `LANTERNHIRE_DEFECT_REGISTER.md`. Summary: 1 P1, 3 P2, 2 P3 fixed in the candidate; 2 P3 notes remain open.

## Evidence that each fix works (old code fails, new code passes)
- `tests/autofill_recheck.e2e.py` against the 1.7.3 file: 8 FAIL (six hidden-placeholder cases, password swap, question swap). Against the 1.7.4 file: 11 of 11 pass.
- `tests/unit.test.js` shared-host cases (`tenant.vercel.app` as "Vercel" and 13 other hosts) fail on a list without shared hosts and pass with it (197 passed, 0 failed).
- axe: `label` violation on `#resume-file` before; none after.
