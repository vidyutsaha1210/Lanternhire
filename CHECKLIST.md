# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Look at the two screenshots for 2.2.0 (current vs new: pay heads-up, visa routes on the sponsor result, "If you lose your job" line on EU Blue Card routes) and say yes or no. The code is built and all tests pass on branch `release-2.2.0`; nothing ships until you say yes.
- Decide: a per-field preview before "Fill from my resume" runs. It means changing the autofill engine, so it needs your yes. Saved answers that learn from what you type are not planned (they would have to watch every page you type on).
- Upload each new release zip to the Chrome Web Store (Claude cannot reach the store dashboard). Nothing else is waiting on you.

### Claude
- After your yes on the 2.2.0 screenshots: merge `release-2.2.0` to `main`, let the release workflow tag it, keep the backup, then run the deep scan of the live site and extension (below) and fix everything found in one batch.
- Permit salary threshold check (posted pay against the permit minimum), asked for on 15 Dec: the European Commission pages carry 2024 figures or point to national pages, so each country's current figure has to come from its own immigration authority first. Build it country by country from those pages, with source and date on every figure, in a later release.
- Pay transparency law note (for example Ontario): only if the official page can be read and the wording can stay free of legal claims.
- One deep scan of the live site (all devices and resolutions) now that the sponsor check and guides are live, fix every defect in one batch. First check done 14 Dec: the live sponsor check works under the real security headers with no console errors.
- Once the store shows 2.1.0: one deep scan of the extension, and run the GitHub AI Scan once on 2.1.0 (rule in `CLAUDE.md`; 2.0.0 was only an interim upload), fix all verified findings in one batch for the next planned release.

## Future / Upcoming tasks

- Claude, 21 Dec 2026 (then every Monday, with the weekly pack check): growth review. Read the Search Console numbers myself through Vidyut's signed-in Chrome (property https://getlanternhire.com/ verified 14 Dec; sitemap submitted, 43 pages found) and the public store listing page; the store dashboard cannot be read by Claude. Note the change since last week in one line, and do one free step to reach more people (listing text or screenshots, or a searchable site page built from the official data). No announcements or LinkedIn posts unless Vidyut asks.

- Claude, 21 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
