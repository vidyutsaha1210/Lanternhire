# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Tell Claude when the Chrome Web Store shows 2.3.0 (submitted 18 Dec, status Pending review; the review is Google's).

### Claude
- 2.3.0 is submitted and in Google's review; nothing to do until it shows live. Then: record the outcome, run one deep scan of the extension and the GitHub AI Scan once on 2.3.0 (rule in `CLAUDE.md`; the 2.1.0 and 2.2.0 scans are replaced by this one), and fix all verified findings in one batch for the next planned release. The live-site scan was done 18 Dec (43 pages at 4 widths, no defects). Per-field fill preview and learn-from-typing saved answers are not planned (decided 15 Dec).
- Company sponsor pages (83 pages for well-known employers, `/sponsors/`) are live since 18 Dec (commit 36a1c1b, deploy green); the sitemap was resubmitted in Search Console on 18 Dec. Bing Webmaster Tools: site verified and sitemap submitted on 18 Dec (check it was read on 21 Dec). Still to do: from Search Console numbers, add more companies and countries (plan in `docs/GROWTH-PLAN.md`).

## Future / Upcoming tasks

- Claude, 21 Dec 2026 (then every Monday, Wednesday and Friday): discovery push, also run in the cloud by the scheduled task 'Lanternhire discovery push cloud' at 14:41 Warsaw time on those days (no computer needed; it uses public sources only, because Search Console and Bing need a login; created 18 Dec; rule in `CLAUDE.md`, plan in `docs/GROWTH-PLAN.md`). Read Search Console and Bing Webmaster Tools through Vidyut's signed-in Chrome and the public store listing (the store dashboard cannot be read by Claude), note the change in one line, research competitors and what job seekers search for, and do at least one free step to reach more people. No announcements or LinkedIn posts unless Vidyut asks.

- Claude, 21 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Jan 2027: permit salary check (asked for 15 Dec) and the Ontario pay transparency note. Research notes are in `docs/salary-thresholds-research.md` (6 countries verified 18 Dec; the other countries still to read). Most figures change on 1 January, so re-read each official page first, then show the owner current-vs-proposed screenshots (UI rule) and ship in the next planned release with source and date on every figure.
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
