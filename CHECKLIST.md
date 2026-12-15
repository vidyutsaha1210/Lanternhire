# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload each new release zip to the Chrome Web Store (Claude cannot reach the store dashboard). Nothing else is waiting on you.

### Claude
- Next release (build once, test once; Vidyut asked for these on 15 Dec after comparing JobCopilot and other extensions), all on-device and free:
  - Cover letter draft from the resume and the job page (on-device AI assist, nothing sent out).
  - Saved answers that learn from Vidyut's own edits (stored locally).
  - Preview of what will be filled before "Fill from my resume" runs (still never submits).
  - Company posting history kept on the device (how often and for how long a role was seen), as one more real-versus-ghost signal.
  - Application activity log with CSV export (useful as a record, for example for unemployment claims).
  - UK sponsor result: show licence type and visa routes if the official UK register carries them (check the data first; skip if it does not).
  - Pay transparency flag on the job page: pay missing, vague or very wide; where a country's law requires pay ranges, say so with the official source (Ontario is one, from 1 Jan 2026).
  - Scam sign coverage check: compare the existing warning signs with the common ones people report (move to Telegram/WhatsApp or off the platform, asks for payment or personal and financial details, vague company, pay too good to be true) and add any that are missing, as on-device rules with plain-language explanations.
  - Posted pay against the permit salary threshold (start with the EU Blue Card countries already in the packs): shown as a check, official source and date on every figure, added to the weekly pack check because thresholds change yearly and sources disagree.
  - Job-loss grace period on each country's permit page (for example how long a permit holder has to find a new job), official source only.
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
