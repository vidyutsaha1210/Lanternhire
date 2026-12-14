# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Chrome Web Store dashboard, once the 2.0.0 review is done: send Claude a screenshot of the Analytics page (views, installs, weekly users) so the growth review has numbers.
- Upload `lanternhire-chrome-2.0.0.zip` (GitHub release v2.0.0; 1.8.0 and 1.9.0 were never uploaded, skip them) to the Chrome Web Store and submit for review (needs your login). New store text for "Fill from my resume" is in `docs/store-listing.md`; the store screenshots are in `docs/screenshots/proposal-1.8/`.

### Claude
- Confirm the 2.0.0 backup zip appeared in the Lanternhire backup folder.
- Once the store shows 2.0.0: one deep scan of the live site and the extension (all devices and resolutions), fix every defect in one batch.
- Run the GitHub AI Scan once on 2.0.0 (rule in `CLAUDE.md`), fix all verified findings in one batch for the next planned release.

## Future / Upcoming tasks

- Claude, 21 Dec 2026 (then every Monday, with the weekly pack check): growth review. Read the Chrome Web Store dashboard numbers (listing views, installs, weekly users, uninstalls, ratings) from what Vidyut shares, note the change since last week in one line, and do one free step to reach more people (listing text or screenshots, or a searchable site page built from the official data). No announcements or LinkedIn posts unless Vidyut asks.

- Claude, 21 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
