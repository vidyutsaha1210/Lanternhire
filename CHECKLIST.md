# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload the 1.5.10 package (the file Claude just sent) to the Chrome Web Store: Items, Lanternhire, Package, Upload new package, Submit for review. It replaces any pending earlier submission, which is fine. This is the last release of this round.

### Claude
- Chrome Web Store: 1.4.0 is Published (store email, 12 Dec 2026). When Vidyut has submitted 1.5.5, check the store's email in Gmail until it says Published.
- Release 1.5.5 (merged, tagged v1.5.5, site re-deployed; one package covering every 1.5 change): seven AI Scans so far. Every scan now only finds new ways to hide a form field from the fill heuristic (the same class each time); all found so far are fixed with tests. GitHub keeps older alerts open until a scan re-reads the code (their text describes code that no longer exists). Ask Vidyut whether to stop scanning for this class and dismiss the stale alerts with an explanation. Leave AI Scan for pull requests, Scan for AI applications, agentic autofix and Copilot code review off.
- Backup: the automatic backup copies GitHub main whenever the version changes (every 2 hours while the PC is on). Confirm `backup-log.txt` shows 1.5.5 after the next run.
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
