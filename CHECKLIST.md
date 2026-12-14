# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Chrome Web Store dashboard, once the 2.0.0 review is done (submitted 14 Dec, status Pending review): upload `lanternhire-chrome-2.1.0.zip` (GitHub release v2.1.0; it replaces 2.0.0 as the version people get) and submit for review (needs your login). The name and short description come from the package; paste the long description from `docs/store-listing.md`.
- After that review: send Claude a screenshot of the Analytics page (views, installs, weekly users) so the growth review has numbers.
- Google Search Console (free, needs your Google login): add getlanternhire.com and submit `https://getlanternhire.com/sitemap.xml`, so Google finds the new guides and sponsor check quickly. Claude gives the exact clicks when you are ready.

### Claude
- Confirm the 2.0.0 and 2.1.0 backup zips appeared in the Lanternhire backup folder.
- One deep scan of the live site (all devices and resolutions) now that the sponsor check and guides are live, fix every defect in one batch. First check done 14 Dec: the live sponsor check works under the real security headers with no console errors.
- Once the store shows 2.1.0: one deep scan of the extension, and run the GitHub AI Scan once on 2.1.0 (rule in `CLAUDE.md`; 2.0.0 was only an interim upload), fix all verified findings in one batch for the next planned release.

## Future / Upcoming tasks

- Claude, 21 Dec 2026 (then every Monday, with the weekly pack check): growth review. Read the Chrome Web Store dashboard numbers (listing views, installs, weekly users, uninstalls, ratings) and, once set up, the Search Console clicks, from what Vidyut shares, note the change since last week in one line, and do one free step to reach more people (listing text or screenshots, or a searchable site page built from the official data). No announcements or LinkedIn posts unless Vidyut asks.

- Claude, 21 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
