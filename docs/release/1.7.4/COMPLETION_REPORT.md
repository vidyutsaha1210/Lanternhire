# Requirement-by-requirement completion report, 1.7.4

Status key: DONE and verified by tests; DONE, not independently verified; OPEN (owner or environment).
"Independent" verification: none by a separate party. Each fix was verified by a new test that fails on 1.7.3 code and passes on 1.7.4. The full suite was run by the same session that wrote the code.

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Alert #47 shared-host tenants must not count as the company (P1) | DONE, verified | `unit.test.js` shared-host cases, `test_manifest_security.py` PSL test; 199/199 |
| 2 | Alert #46 autofill re-check before write (P2) | DONE, verified | `autofill_recheck.e2e.py` 11/11 (8 fail on 1.7.3) |
| 3 | Alert #48 hidden placeholder ignored (P2) | DONE, verified; owner approval taken as given on 13 Dec | `autofill_recheck.e2e.py`, `autofill_hidden.e2e.py` 43/43 |
| 4 | Resume file input accessible name | DONE, verified | axe run on popup screens: no violations left |
| 5 | Compare countries icon | DONE, visual before/after sent | `/docs/qa` defect D-005 |
| 6 | Site tap targets | DONE; live home page has the CSS; phone/tablet re-measure not done | D-006 |
| 7 | Reposted listings and conflicting dates tested | DONE, verified | `unit.test.js` (2 date cases + existing repost counting) |
| 8 | 320 px popup scroll | Closed: not a defect (popup is fixed 400 px) | D-008 |
| 9 | Accented company names never match own domain | OPEN, known P3, no user harm (shows less, never a false "active") | D-007 |
| 10 | Permissions and privacy unchanged | DONE, verified | `test_manifest_security.py` 8 tests; exact permission set, CSP, no remote code, no storage.sync |
| 11 | Full regression | DONE | `TEST_RESULTS.txt`: 31 JS files exit 0, Python 37 OK, 32 packs valid, facts 0 failing, 11 e2e files and 4 data variants pass |
| 12 | Merge, tag, deploy data, live check | DONE | tag v1.7.4, workflows green, live `t` 1797177113 > 1797176656 |
| 13 | Docs, release notes, deploy/rollback, manifest | DONE | this folder, `docs/qa/` |
| 14 | Install and basic function verified in real Google Chrome, clean profile | **OPEN (owner)** | tests ran in Playwright Chromium only |
| 15 | Live job sites (LinkedIn, Indeed, Greenhouse, Lever, Ashby) | OPEN | unreachable from build sandbox; mocked |
| 16 | Store upload, screenshots, text | **OPEN (owner)** | Chrome blocks scripting of Web Store pages |
| 17 | Independent verification by another party | OPEN | not available |

## Outstanding issues
Items 9, 14, 15, 16, 17. Release decision in `docs/qa/LANTERNHIRE_RELEASE_READINESS.md` stays NOT READY for public store release until item 14 passes.
