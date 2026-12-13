# Release readiness: 1.7.4 candidate
## Decision: NOT READY
The candidate passes every automated gate. It is not marked ready for controlled beta because one gate cannot be shown from here: "installation and basic functionality verified in Chrome". The tests ran in Playwright's Chromium, not in Chrome on a clean profile, and not against live job sites. No human smoke test has been done.

## Gates
| Gate | State |
|---|---|
| No unresolved P0 | Met (none found) |
| No unresolved P1 | Met in the candidate (D-001 fixed). The public 1.7.3 still contains D-001 until 1.7.4 is released. |
| All mandatory automated tests pass | Met (see QA report) |
| Privacy and security review | Met for code and the packaged zip; real-Chrome permission prompts unchecked |
| No resume or profile transmitted | Met (no resume words in any request) |
| ATS uncertainty communicated accurately | Met (labels and evidence text tested) |
| No legal or immigration guarantee | Met (wording and tests) |
| Autofill cannot submit | Met |
| Installation and function verified in Chrome | NOT MET: needs the human smoke test |
| Known limitations documented | Met (defect register) |

## Not executed
Live LinkedIn, Indeed and live ATS pages; what the popup shows with no network; empty and corrupted resume files as dedicated cases; hundreds of saved jobs; real Chrome on a clean profile; browser restart; screen-reader read-through; 200 percent text scaling; Firefox in a real window; dedicated tests for reposted and conflicting dates.

## Remaining risks
Name-based company identity is evidence, not proof. Job-board layouts change. Sponsor lists age between refreshes; the screens show dates. The 1.7.3 build on the store still has D-001.

## The only changes needed to reach "ready for controlled beta"
1. Owner approval of the two UI items (icon before and after image, and the placeholder rule for saved answers).
2. Release 1.7.4 (merge, tag, deploy data, scan once as the release rule says).
3. A human runs `LANTERNHIRE_BETA_SMOKE_TEST.md` in Chrome and reports a pass.

## Beta tester sheet (for when the decision changes)
Install from the store, use it on jobs you were going to look at anyway, treat every result as a hint, and email what looks wrong with a screenshot that hides personal details. Do not apply to a job because of a result. Use synthetic resumes if you want to test without exposing your own.
