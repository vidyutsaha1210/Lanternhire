# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload each new release zip to the Chrome Web Store (Claude cannot reach the store dashboard). Nothing else is waiting on you.

### Claude
- Logo refresh: Vidyut picks one of three new options (A lantern with check, B magnifier with spark, C L with light) or keeps the current hex-flame; then apply it to the extension icons, store listing and site in the next release.
- Next release (build once, test once; Vidyut asked for these on 15 Dec after comparing JobCopilot and other extensions), all on-device and free:
  - Cover letter draft from the resume and the job page (on-device AI assist, nothing sent out).
  - Saved answers that learn from Vidyut's own edits (stored locally).
  - Preview of what will be filled before "Fill from my resume" runs (still never submits).
  - Company posting history kept on the device (how often and for how long a role was seen), as one more real-versus-ghost signal.
  - Application activity log with CSV export (useful as a record, for example for unemployment claims).
  - UI screenshots (current vs new) go to Vidyut before building, per the UI/UX rule.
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
