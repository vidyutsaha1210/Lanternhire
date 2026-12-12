# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- None right now.

### Claude
- Release 1.4.0 (merged, tagged, site deployed, package submitted to the Chrome Web Store on 12 Dec 2026): check the store status until it is Published (read the store's email through Gmail if connected, otherwise ask Vidyut for a screenshot). Live-site deep scan is done and clean.
- GitHub security: the second AI Scan (12 Dec 2026) closed 2 of the 3 earlier alerts and raised 5 follow-ups (daily page check redirects, slow page reading, data download size, keep-filling details copy, hidden-field detection). All 5 are fixed and tested on branch release-1.5 (not released: it needs another store upload, so it waits until 1.4.0 is Published and is released once, then one more AI Scan). The old replay alert (#6) is still open; it should close after release 1.5 and the next scan, otherwise dismiss it with an explanation. Leave AI Scan for pull requests, Scan for AI applications, agentic autofix and Copilot code review off.
- Review and merge the monthly Dependabot pull requests for the pinned workflow versions once the tests pass.
- Lists loaded by hand because the sources block the bot: Finland (68 employers, 12 Dec 2026), US (FY2026 file, 22,452 employers, 11 Dec 2026), Denmark (991 companies, 11 Dec 2026). Finland is re-loaded through Vidyut's browser pane on each weekly pack check.
- Pack gaps (US H-1B/L-1/O-1 times, Portugal, Saudi Arabia, South Korea E-7): only third-party figures exist, so they stay empty. Qatar pack: keep shipping (owner decision).

## Future / Upcoming tasks

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.

- Claude, after the 1.2.0 deep-scan fixes are done: tell Vidyut whether to add other browsers, with a clear yes or no. My view today: Edge is worth it (same zip, about 11% of desktop users, a few minutes of work); Firefox only if Chrome installs show demand (about 6%, needs a real Firefox test); Safari waits for real users. Vidyut then decides and does the store submissions.
- Claude, with those two submissions: write the Edge and Firefox store listings (same text, browser names changed), add the store links to the website, and fix anything Firefox review flags. The Firefox build has only been tested by unit tests, not in a real Firefox.
- Claude, later: Safari is a separate Mac app (needs a Mac, Xcode and a paid Apple developer account), so it waits for real users.
- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
- Claude, version 1.2 (needs its own regression): translate the popup (Spanish, German, French, Portuguese, Hindi). Held back from 1.1 because it touches every screen and a wrong translation of a permit fact is a real risk.
- Claude, when an official downloadable employer list appears: New Zealand (the INZ list is search-only today), Australia, Norway, Poland, Germany have none, so they stay Level C.
- Claude, only if the layout stays stable: Workday, SmartRecruiters and iCIMS detail readers beyond the page's own job data.
- Claude, before every release: permission and store-policy recheck.
- Vidyut: read the premium plan (https://claude.ai/artifact/UsJrM57mExRmW1VybEjjGA) and answer the four decisions at its end: radar as the flagship idea, how to charge, accepting a tiny license service, and a lawyer's view before the Route Checklist. Claude builds nothing premium until you answer and 1.2.0 is live and fixed.
- Claude: the free 1.2.0 features are built and tested (changes since you saved, dated job record, compare countries, document checklist with steps in plain words, live data updates from the website). Legal assessment is in docs/LEGAL-ASSESSMENT.md. Paid layer waits until usage shows people rely on it. Personal route advice stays out until a lawyer has looked; Vidyut decided no lawyer is needed while nothing is charged.
- Claude: confirm the Denmark (SIRI) and Ireland (DETE) reuse terms when those pages can be read.
- Vidyut: tell people (WhatsApp, LinkedIn) only after the premium version is ready. Claude drafts the messages when Vidyut says "draft". Until then, no announcements.
