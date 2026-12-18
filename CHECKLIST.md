# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Say yes or no to dismissing scan alert #47 (stale: it describes shared hosts such as vercel.app counting as an employer's own site; fixed already and covered by a test) and alert #50 (won't fix: a warning that a future quantum computer could forge the signing key, and moving to a bigger curve would break the data check for everyone on older versions). Alerts are only dismissed with your yes.
- Say yes or no to showing the autofill fixes first (UI rule): alert #51 means a hidden file box named "resume" with no resume question on screen no longer receives your resume; alert #52 means a placeholder squeezed out of sight by padding no longer counts as a question. Nothing visible changes for normal forms.

### Claude
- Branch `fix/scan-2.3.0` holds the fixes for scan alerts #49, #51 and #52 (all unit tests and the autofill and resume tests pass; new test fails without the fix). It is not merged: it ships with the next planned release, after your yes above. Then run one deep scan of the extension (rule in `CLAUDE.md`). The live-site scan was done 18 Dec (43 pages at 4 widths, no defects). Per-field fill preview and learn-from-typing saved answers are not planned (decided 15 Dec).
- Company sponsor pages (83 pages for well-known employers, `/sponsors/`) are live since 18 Dec (commit 36a1c1b, deploy green); the sitemap was resubmitted in Search Console on 18 Dec. Bing Webmaster Tools: site verified and sitemap submitted on 18 Dec (check it was read on 21 Dec). Still to do: from Search Console numbers, add more companies and countries (plan in `docs/GROWTH-PLAN.md`).

## Future / Upcoming tasks

- Claude, 21 Dec 2026 (then every Monday, Wednesday and Friday): discovery push, done in the session whenever Vidyut opens one (no scheduled task in the app, his choice 18 Dec; a hidden backend run would need a paid AI key, so only with his yes; rule in `CLAUDE.md`, plan in `docs/GROWTH-PLAN.md`). Read Search Console and Bing Webmaster Tools through Vidyut's signed-in Chrome and the public store listing (the store dashboard cannot be read by Claude), note the change in one line, research competitors and what job seekers search for, and do at least one free step to reach more people. No announcements or LinkedIn posts unless Vidyut asks.

- Claude, 21 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Jan 2027: permit salary check (asked for 15 Dec) and the Ontario pay transparency note. Research notes are in `docs/salary-thresholds-research.md` (6 countries verified 18 Dec; the other countries still to read). Most figures change on 1 January, so re-read each official page first, then show the owner current-vs-proposed screenshots (UI rule) and ship in the next planned release with source and date on every figure.
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
