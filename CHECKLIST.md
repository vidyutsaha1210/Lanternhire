# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload the two new store screenshots and the updated store text (`docs/store-listing.md`) in the Web Store dashboard.
- Approve or change the two UI items in 1.7.4 (before and after image sent in chat): the new icon on "Compare countries", and the autofill rule that a saved answer is matched on a placeholder only when it is really visible.
- Run the human Chrome smoke test in `docs/qa/LANTERNHIRE_BETA_SMOKE_TEST.md` on the 1.7.4 zip (needs a real Chrome), then say "release 1.7.4". The QA decision today is NOT READY only because this test has not been done (`docs/qa/LANTERNHIRE_RELEASE_READINESS.md`).

### Claude
- 1.7.4 is built and fully tested on branch `release-1.7.4` (not released). On "release 1.7.4": merge, tag, deploy the site data once, check live data, then the one AI Scan and the deep scan (include the new tap-area CSS on the live site).
- Open QA notes (P3): accented company names never match their own domain (by design); popup at 320 px width scrolls sideways by 80 px (check in the smoke test); reposted and conflicting-date cases have no dedicated test.

## Future / Upcoming tasks

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, once the first small group has used 1.6.6: tell Vidyut whether to add other browsers, with a clear yes or no. My view today: Edge is worth it (same zip, about 11% of desktop users, a few minutes of work); Firefox only if Chrome installs show demand (about 6%, needs a real Firefox test); Safari waits for real users. Vidyut then decides and does the store submissions.
- Claude, with those two submissions: the Edge and Firefox listing notes are ready in `docs/store-listing.md`; add the store links to the website and fix anything Firefox review flags. The Firefox build passed Mozilla's lint check but has not been run in a real Firefox window.
- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
- Claude, a later version (needs its own regression): translate the popup (Spanish, German, French, Portuguese, Hindi). Held back from earlier releases because it touches every screen and a wrong translation of a permit fact is a real risk.
- Vidyut: read the premium plan (https://claude.ai/artifact/UsJrM57mExRmW1VybEjjGA) and answer the four decisions at its end: radar as the flagship idea, how to charge, accepting a tiny license service, and a lawyer's view before the Route Checklist. Claude builds nothing premium until you answer and real users have tried the free version.
