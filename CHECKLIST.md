# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload the 2.3.1 zip to the Chrome Web Store (zip `lanternhire-chrome-2.3.1.zip`: GitHub, Releases, Lanternhire 2.3.1; the backup folder also gets a copy). Tell Claude when it shows as published.


## Future / Upcoming tasks

- Claude, when Vidyut says 2.3.1 is published: check the store listing shows 2.3.1 and record it (nothing else is open; the extension deep scan and the AI scan fixes are done, alerts #51 and #52 close at the next AI Scan after the next feature release).
- Claude, 21 Dec 2026 (then every Monday, Wednesday and Friday): discovery push, done in the session whenever Vidyut opens one (no scheduled task in the app, his choice 18 Dec; a hidden backend run would need a paid AI key, so only with his yes; rule in `CLAUDE.md`, plan in `docs/GROWTH-PLAN.md`). Read Search Console and Bing Webmaster Tools through Vidyut's signed-in Chrome and the public store listing (the store dashboard cannot be read by Claude), note the change in one line, research competitors and what job seekers search for, and do at least one free step to reach more people. No announcements or LinkedIn posts unless Vidyut asks.
- Claude, 21 Dec 2026: check Bing Webmaster Tools read the sitemap, and from Search Console numbers add more company pages and countries (83 company pages are live since 18 Dec; plan in `docs/GROWTH-PLAN.md`).

- Claude, 21 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Jan 2027: permit salary check (asked for 15 Dec) and the Ontario pay transparency note. Research notes are in `docs/salary-thresholds-research.md` (6 countries verified 18 Dec; the other countries still to read). Most figures change on 1 January, so re-read each official page first, then show the owner current-vs-proposed screenshots (UI rule) and ship in the next planned release with source and date on every figure.
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
