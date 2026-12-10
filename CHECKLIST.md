# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Watch your email and the developer dashboard for the Chrome Web Store review result (submitted 10 Dec 2026). Tell Claude when it is approved or rejected.

### Claude
- Release plan (owner decision, 10 Dec 2026): build everything below on one branch, then run the full regression and the real-form test once, then upload as a single new version after the store approves 1.0 and go live only if every check passes. Items that are not extension code (Edge/Firefox publishing, website pages) follow once 1.1 is live.
- Version 1.1 (build now on a branch, release only after the store approves 1.0, because a new upload would restart the review): (1) saved answers library plus multi-page autofill; (2) tracker goals, notes and a match rate on each saved job; (3) USCIS history added to the US sponsor data, only if the public file can be fetched; (4) check resume tips work for every sector, not only tech; (5) European employer lists from official sources: Finland, Denmark, Ireland first, then research Norway, Poland, Germany and every other country and add each one at the right data level (A official list, B permit statistics, C no list, D no permit needed), in waves starting with EU/EEA and the main destinations (model in docs/ROADMAP.md); (6) optional on-device AI assist for drafting answers, cover-letter polish and bullet rewrites, using Chrome's built-in model only where supported (details in docs/ROADMAP.md). Progress on 1.1 (branch release-1.1): Finland, Denmark and Ireland readers and tests done (their data comes from the real run on GitHub Actions; not wired into the popup yet). Company-name cleaner now strips Oyj, Abp, A/S, AS, ApS, ASA, DAC in both the extension and the tools; before release the data bot must rebuild every list with the new cleaner on the branch, check the first real Finland, Denmark and Ireland files and fix the readers if the layout differs. Sector check done: the resume tailor now knows nursing, accounting, teaching, trades, hospitality, retail, logistics and legal terms, with tests (tests/sector.test.js). Fact check built: tools/check_facts.py fails on stale or flagged facts (warn 90 days, fail 180) and writes docs/FACTS.md; it runs every Monday with the page check, and the three new lists join the daily refresh. Still to build for it: a visible 'last checked' date in the popup (needs screenshots), a monthly summary issue, dead-link checks. Found while testing: the US sponsor list has no date in data/manifest.json (its builder did not record a run), so its age is unknown; check the US builder on the first real run and refresh the list (needs Vidyut's yes before the DOL download). Still open: (b) decide how results show when many countries exist (show only the job's country, plus any list where the company is found) and show Vidyut before/after screenshots. New screens need screenshot approval from Vidyut before they are built. Left out for now: 0-100 scores, crowd reports, AI answers, auto-apply, list badges.
- Find people and Cover letter draft not yet seen in the real popup; fix anything Vidyut reports. (Fill my details was tested on real Greenhouse, Lever and Ashby forms on 10 Dec 2026 and passed.)
- Repo stays private until the store launch (owner decision); then make it public or move the privacy policy to a free host. Free Actions minutes on a private repo are capped, so check usage after the first month.
- Refresh the US sponsor list each time DOL publishes a new quarterly H-1B (LCA) file (the automatic download is refused by the DOL site; the current list of 22,452 employers was built by hand from the FY2026 Q4 file). Needs your yes before each download.
- Pack gaps with no official figure obtainable: US H-1B/L-1/O-1 regular times (the USCIS tool sits behind a bot check, which is not bypassed), Portugal (Blue Card, Tech Visa, ICT), Saudi Arabia residence permit, South Korea E-7. Qatar pack has a thin document list; decide whether to keep shipping it. Recheck when the official pages change.

## Future / Upcoming tasks

### Later, after version 1.1 (full list and reasons in docs/ROADMAP.md)
- Claude: publish the same package to Microsoft Edge Add-ons and Firefox Add-ons (both free).
- Claude: translate the popup (Spanish, German, French, Portuguese, Hindi first).
- Claude: add sponsor lists and permit packs from official public lists, New Zealand and Australia first.
- Claude: read more job sites and application systems (Workday, SmartRecruiters, iCIMS).
- Claude: export and import saved jobs (CSV) and follow-up reminders on saved jobs.
- Claude: accessibility check (keyboard, screen reader, contrast, both themes).
- Claude: website pages per country, built from the official packs, plus support and terms pages.
- Claude: permission and store-policy recheck before every release.
- Decide later, with real users: a paid layer (see docs/ROADMAP.md).

### After approval
- Claude: check the live listing, then change the website button from "Coming to the Chrome Web Store" to the real store link and redeploy getlanternhire.com; then decide on making the repo public.

### Claude
- 14 Dec 2026 (then every Monday): review the weekly pack check and clear or fix flagged countries.
- 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
