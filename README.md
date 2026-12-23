# Lanternhire
Free job-seeker browser extension (Chrome, Manifest V3). Everything runs on the user's device: no server, no account, no AI tokens, no tracking. Rules: `docs/ZERO-COST-RULES.md`. Privacy policy: `docs/privacy-policy.md`. Store text: `docs/store-listing.md`.

## What it does (popup, on a job page)
- Is the job real? Ghost-job signals, repost history, "listed on the company's own hiring page" (Greenhouse, Lever, Ashby, Workable), and clues the job may already be promised to an insider.
- Pay, scam and ATS cards: pay range, scam warning signs, which hiring system hosts the page.
- Resume: on-device rating, match against the job, and rule-based tailoring tips. Nothing is uploaded.
- Advice: one plain verdict (apply / tailor / think / skip) with the reasons.
- Visa: sponsor history from official lists (US, UK, Canada, Netherlands), "no sponsorship" wording, permit finder, 29 country visa packs with official sources.
- Tracker: saved jobs, statuses, follow-up nudges, saved searches with one-click job-board links.
- Application helpers: Quick copy of your details, Fill my details (contact fields only, never submits), Cover letter draft (plain template, no AI), Find people (search links for recruiters and hiring managers; nothing collected).

## Layout
- `extension/` the extension. `lib/` is the logic, one small file per feature: extract, score, advice, history, internal, ats, atsdetect, nosponsor, scam, salary, resume, filetext, fit, tailor, sponsor, normalize, countries, permit, tracker, nudges, alerts, quickcopy, autofill, contacts, coverletter.
- `packs/countries/` visa document checklists with official sources, plus an index. `tools/` builds the sponsor lists and checks packs weekly (GitHub Actions, `.github/workflows/`).
- `update-lanternhire.ps1` (owner's PC) pushes the code and builds `Downloads\lanternhire-extension-full.zip`. Backups are made automatically by `Backup-Lanternhire.ps1` in the OneDrive backup folder.

## Tests
- `node tests/*.test.js` for the unit tests.
- `python3 -I tests/<name>.e2e.py` for the browser tests (e2e, tracker, greenhouse, filetext, readers, popup_extra). They load the extension in Chromium.
- Before packaging run `tools/sync_extension_data.sh`. `TEST-GUIDE.md` is the manual test for a real Chrome; `CHECKLIST.md` lists what is pending.

License: all rights reserved, see `LICENSE`. The code is public so you can read and check it; copying or reuse needs written permission.
