# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Nothing pending. When you are ready, share 1.6.5 with a small group of trusted people and pass their reports to Claude (no public announcement until you say so).

### Claude
- Live testing: about 830 real postings read by 13 Dec 2026 (Greenhouse 257+228, Lever 243+60, Teamtailor 17, a few Ashby, LinkedIn, Indeed, Personio, Recruitee). Still untested: SmartRecruiters, Workable, Workday, Ashby at volume, permit documents and scam flags on live postings. LinkedIn stays at a handful of pages (account safety). Known gaps: Greenhouse and Personio publish no posting date.
- Chrome Web Store: 1.6.5 is Published and public (Vidyut's dashboard screenshot, 13 Dec 2026). Check the store listing version against `extension/manifest.json` at each `status`.
- Claude: AI Scan on 1.6.3 (13 Dec 2026): all 3 alerts (#43, #44, #45) were fixed in 1.6.4 and dismissed on 13 Dec 2026 with Vidyut's yes (GitHub shows 0 open, 45 closed). No new scan until after the next feature release.
- Claude: keep AI Scan for pull requests, Scan for AI applications, agentic autofix and Copilot code review off. (All 42 AI Scan alerts were fixed and dismissed on 12 Dec 2026 with Vidyut's yes; no more repeated scans before the next release.)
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
