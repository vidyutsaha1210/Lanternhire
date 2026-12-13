# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Review Lanternhire 1.7.3 (zip sent; branch `release-1.7.3`; nothing released) and say "release 1.7.3" or what to change. Then upload the 1.7.3 zip once; 1.7.2 does not need uploading if you have not done it yet (1.7.3 replaces it).
- With that upload, in the Web Store dashboard Privacy tab, replace the permission justifications for `alarms` and the optional site permission with the two lines in `docs/store-listing.md` (they now match the code).

### Claude
- 1.7.2 is released (tag v1.7.2, live data checked). On "release 1.7.3": merge, deploy, check live data. Still to do after that: the one GitHub AI Scan for 1.7.0 to 1.7.3 together and the extension deep scan at all widths (fixes go in the next release).
- 1.7.0: re-take the store screenshots (resume screen, job check) and rewrite store text for the new wording.

## Future / Upcoming tasks

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, once the first small group has used 1.6.6: tell Vidyut whether to add other browsers, with a clear yes or no. My view today: Edge is worth it (same zip, about 11% of desktop users, a few minutes of work); Firefox only if Chrome installs show demand (about 6%, needs a real Firefox test); Safari waits for real users. Vidyut then decides and does the store submissions.
- Claude, with those two submissions: the Edge and Firefox listing notes are ready in `docs/store-listing.md`; add the store links to the website and fix anything Firefox review flags. The Firefox build passed Mozilla's lint check but has not been run in a real Firefox window.
- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
- Claude, a later version (needs its own regression): translate the popup (Spanish, German, French, Portuguese, Hindi). Held back from earlier releases because it touches every screen and a wrong translation of a permit fact is a real risk.
- Vidyut: read the premium plan (https://claude.ai/artifact/UsJrM57mExRmW1VybEjjGA) and answer the four decisions at its end: radar as the flagship idea, how to charge, accepting a tiny license service, and a lawyer's view before the Route Checklist. Claude builds nothing premium until you answer and real users have tried the free version.
