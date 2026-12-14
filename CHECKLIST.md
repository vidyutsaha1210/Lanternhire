# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload `lanternhire-chrome-1.8.0.zip` (GitHub release v1.8.0) to the Chrome Web Store and submit for review (needs your login). New store text for "Fill from my resume" is in `docs/store-listing.md`; the store screenshots are in `docs/screenshots/proposal-1.8/`.

### Claude
- Confirm the 1.8.0 backup zip appeared in the Lanternhire backup folder.
- Once the store shows 1.8.0: one deep scan of the live site and the extension (all devices and resolutions), fix every defect in one batch.
- Run the GitHub AI Scan once on 1.8.0 (rule in `CLAUDE.md`), fix all verified findings in one batch for the next planned release.

## Future / Upcoming tasks

- Claude, 21 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
