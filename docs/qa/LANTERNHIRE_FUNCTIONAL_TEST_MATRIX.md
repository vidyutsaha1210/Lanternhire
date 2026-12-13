# Functional test matrix: 1.7.4 candidate
Status: PASS = automated test executed and passed on 13 Dec 2026. MOCK = passed against a mock because the live site is unreachable from the test machine. MANUAL = not executed, needs a human.

| Area | Case | Status | Where |
|---|---|---|---|
| Lifecycle | Install packaged zip, version check, popup opens | PASS | final_validation |
| Lifecycle | Service worker alive, alarms scheduled | PASS | final_validation, watch |
| Lifecycle | Settings and saved data persist | PASS | tracker, answers |
| Lifecycle | Browser restart recovery | MANUAL | beta smoke test |
| Lifecycle | No network: background daily check stays quiet and the badge alarm still runs | PASS | tracker |
| Lifecycle | No network: what the popup shows | NOT TESTED | needs a human (smoke test step 9) |
| Job detection | Greenhouse, Lever, Ashby pages | MOCK | final_validation, readers |
| Job detection | LinkedIn, Indeed, live company pages | MANUAL | not reachable here |
| Job detection | Non-job page, malformed data, markup in title | PASS | e2e |
| ATS confidence | Matching title never proves identity | PASS | unit |
| ATS confidence | Guessed board not verified ownership | PASS | unit |
| ATS confidence | `acme.com.evil`, `acme.evil`, look-alikes rejected | PASS | unit (domain tables) |
| ATS confidence | Shared-host tenants (vercel.app, github.io and 12 more) rejected | PASS | unit |
| ATS confidence | Public Suffix List parsing, IDN, IP, userinfo, malformed | PASS | unit |
| ATS confidence | Unknown identity stays uncertain | PASS | unit, e2e |
| Freshness | Ages -3 to 365 days times six board states | PASS | unit |
| Freshness | Old job is never "closed" by age alone | PASS | unit, e2e |
| Freshness | Missing or invalid dates, expired end date | PASS | unit, e2e |
| Freshness | Reposted listings: repeat-post note, same id twice is not a repost | PASS | unit |
| Freshness | Conflicting or missing dates: the page's own date wins, the API date only fills a gap; future, ancient, invalid and failed answers refused; age alone never closes a job | PASS | unit (2 added 13 Dec) |
| Resume | PDF, DOCX and pasted text rated; over 5 MB refused | PASS | e2e, filetext |
| Resume | Empty and corrupted files | NOT CONFIRMED as dedicated cases | |
| Resume | Zip-bomb, lying-size, wrong-prefix, trailing-byte and .exe fixtures exist in `tests/fixtures` | PASS | JS file-reading tests |
| Resume | Local only (no resume words in any request) | PASS | final_validation |
| Resume | Tables, multi-column, Unicode filenames | PARTIAL | text extraction only; layout not judged |
| Visa | All 32 country packs validate; official links and dates | PASS | validate_packs, check_facts |
| Visa | Missing or old list shows uncertainty | PASS | unit, e2e |
| Visa | Sponsor list found, not found, per-country loading | PASS | e2e, data |
| Saved jobs | Save, status change, note, CSV export and import, persistence | PASS | tracker |
| Saved jobs | Large collections (hundreds of jobs) | NOT TESTED | |
| Reminders | Follow-up set, due flagged, cleared; passed target date on the badge; alarms on and off | PASS | tracker, watch |
| Autofill | Field mapping, hidden fields, no overwrite | PASS | autofill_hidden (43) |
| Autofill | Hidden placeholder, password swap, question swap | PASS | autofill_recheck (11) |
| Autofill | Never submits | PASS | final_validation |
| Security | XSS markup in title and company | PASS | e2e |
| Security | Manifest, CSP, no remote code, sender check | PASS | test_manifest_security |
| Data | Signed data: replay, old, bad signature, oversize | PASS | data variants |
| Accessibility | Keyboard order and focus ring | PASS | axe script |
| Accessibility | axe WCAG 2 A and AA | PASS after fix | axe script |
| Accessibility | Screen reader read-through, 200 percent text, contrast by eye | MANUAL | not executed |
