# Lanternhire 2.0 issue list (Stage A, 13 Dec 2026)

Each item from the improvement brief was checked against the code on `main` (version 1.6.6). "Needs approval" means a UI, public-wording or store-text change, which waits for the owner under the UI/UX rule and the public-wording rule.

| # | Brief item | Verified finding | Action |
|---|---|---|---|
| 1 | Guessed Greenhouse board gives a false "not on the company's page" | REAL. `ats.js` returns `not_found` on the first guessed board that has any jobs (`certain:false`) and stops, so Lever and Ashby are never tried. `score.js` ignores `certain` and shows "the company's own hiring page was checked" with a "caution" or "bad" mark. | Fix in 1.7.0: a guessed board can never produce `not_found`; keep trying other providers; uncertain = unknown; score respects `certain`. Tests for all seven cases in the brief. |
| 2 | Job intelligence evidence | PARTLY. The extractor does not read an "updated" date, so no updated date is mistaken for the original one. Warnings already carry text reasons. Not yet verified line by line: "missing data is never negative", "old is never closed". | Review in 1.7.0 with tests where a gap is found. |
| 3 | Sponsorship intelligence | NOT YET AUDITED. Matching and wording exist; publication dates are shown (`list-dates.json`). | Audit company matching against subsidiaries with real names; fix only proven false matches. |
| 4 | Resume wording ("Your resume rating", "strong") | REAL wording issue (`popup.js`). | Needs approval: rename to a clarity checklist and "high keyword overlap". |
| 5 | Popup loads all seven sponsor lists one after another | REAL. `popup.js` awaits seven `getJson` calls in sequence even when the job country is known. | Fix in 1.7.0: load only the list for the known country; load the rest together only when the country is unknown; measure cold and warm start. No UI change. |
| 6 | UX redesign | Not started. | Needs approval: screen-by-screen proposal with screenshots first. |
| 7 | Privacy and security report | The public privacy policy is kept generic by the owner's rule, so a detailed network description belongs in an internal document, not that page. | Write `docs/SECURITY-PRIVACY-REPORT.md` (network requests, permissions, what stays local, removal). Public wording change needs approval. |
| 8 | CI | REAL. No pull-request workflow. `release.yml` runs no tests. In `refresh-packs.yml` pack validation and fact check have `continue-on-error`, so failures are silent. | Fix in 1.7.0: one test workflow on pull requests and extension changes; the release waits for it; a pack with a legitimate review flag still publishes, a malformed or unsourced one fails. |
| 9 | Mistake reporting | REAL. `sponsor.js` builds a GitHub new-issue link, which needs a GitHub account. | Needs approval: add an email option using the owner's contact address. Data-reuse items stay with the checklist (Denmark: no terms on the page; Ireland: PSI licence credited). |
| 10 | Growth | Store text, screenshots and onboarding are public wording and UI. | Needs approval. No announcements, tracking or monetisation. |

Brief rules that conflict with the owner's standing rules (the owner's rules win): one consolidated release, tested once; screenshots and approval before any UI build; the privacy policy stays generic; no announcements.
