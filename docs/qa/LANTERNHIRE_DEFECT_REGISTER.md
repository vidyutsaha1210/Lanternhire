# Defect register
| ID | Sev | Where | Finding | Status | Regression test |
|---|---|---|---|---|---|
| D-001 | P1 | `extension/lib/ats.js` `hostLooksLikeCompany` (scan #47) | A page on `tenant.vercel.app` was taken as Vercel's own site, so a fake page could reach high confidence and "Looks active". Repro: 1.7.3, company "Vercel", host `tenant.vercel.app`, link to a matching board. Expected: never high confidence. | Fixed in 1.7.4 candidate (shared hosts in the list, tenants never match) | unit: 14 shared hosts, real sites still match, `registeredDomain` flags `shared`; flow test |
| D-002 | P2 | `extension/lib/autofill.js` `fill` (scan #46) | A page could change a field to a password field, or change its question, while autofill waited, and still get the saved value. | Fixed (recheck right before write) | `autofill_recheck.e2e.py` (2 cases; fail on 1.7.3) |
| D-003 | P2 | `autofill.js` (scan #48) | A saved answer could match a placeholder the page hid with styling. | Fixed (only a visible placeholder) | `autofill_recheck.e2e.py` (6 cases; fail on 1.7.3) |
| D-004 | P2 | `popup.js` resume chooser | File input had no accessible name (axe `label`). | Fixed (aria-label) | axe script, rerun clean |
| D-005 | P3 | `popup.css` | "Compare countries" had no icon and showed a solid square. | Fixed; needs owner screenshot approval (UI rule) | visual before and after image |
| D-006 | P3 | site CSS | Header and footer links 16 to 22 px tall on phones. | Fixed with an invisible larger tap area; not yet deployed or re-measured on the live site | measure after deploy |
| D-007 | P3 | `ats.js` | A company with an accented name (for example Bücher) never matches its own domain. Conservative by design. | Open, documented | unit documents the behaviour |
| D-008 | P3 | popup | Sideways scroll at 320 px was measured on an extension page opened as a tab. The real popup has a fixed 400 px body (`popup.css`) and Chrome sizes it by content, so it does not occur. | Closed as not a defect (the smoke test still glances at it) | none |
Known limits (not defects): a domain match is a name match, not legal proof of ownership; the Firefox build is lint-checked only; Reposted and conflicting dates have no dedicated test.
| D-009 | P2 | extract | Real Ashby job page (jobs.ashbyhq.com) showed "No job found on this page": Ashby pages carry no schema.org data and had no page reader. Found in the owner's real-Chrome smoke test 13 Dec 2026; earlier tests used a mocked Ashby page. | Fixed in 1.7.5 candidate (branch release-1.7.5) with Ashby reader tests | readers.e2e.py |
| D-010 | P3 | scoring | A demo posting whose page says it is not a real position (Lever demo) is still rated like any listed job; page disclaimers are not read. | Open, known | none |
| D-011 | P3 | extract | A job-board list page that embeds many job records (remoteok.com) was read as its first listing. Found in the owner's real-Chrome smoke test 13 Dec 2026. | Fixed in 1.7.5 candidate (3 or more different records = list page) | readers.e2e.py |
| D-012 | P3 | fit | "Missing words" suggested the company's own name and "visa". Found in the real-Chrome smoke test. | Fixed in 1.7.5 candidate | unit2.test.js |
