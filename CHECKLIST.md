# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload the two new store screenshots and the updated store text (`docs/store-listing.md`) in the Web Store dashboard.
- Run the human Chrome smoke test in `docs/qa/LANTERNHIRE_BETA_SMOKE_TEST.md` on the 1.7.4 zip in a real Chrome. When it passes, upload `lanternhire-chrome-1.7.4.zip` to the Web Store (the zip is in the chat).

### Claude
- Nothing pending for 1.7.4 (merged, tagged v1.7.4, data deployed and checked, deep scan done).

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
