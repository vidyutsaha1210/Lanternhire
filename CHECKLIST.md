# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Watch your email and the developer dashboard for the Chrome Web Store review result (submitted 10 Dec 2026). Tell Claude when it is approved or rejected.

### Claude
- Release plan (owner decision, 10 Dec 2026): build everything below on one branch, then run the full regression and the real-form test once, then upload as a single new version after the store approves 1.0 and go live only if every check passes. Items that are not extension code (Edge/Firefox publishing, website pages) follow once 1.1 is live.
- Version 1.1 is BUILT on branch release-1.1 (version 1.1.0, full regression passed 10 Dec 2026; not merged, not uploaded). Done: saved answers library and answers in autofill, optional keep-filling on next pages, tracker weekly goal / key-word match / applied date, Finland-Denmark-Ireland readers wired into the sponsor check with a shorter card when the country is unknown, list update dates in the popup, non-tech resume tips, optional on-device AI (letter polish, posting summary), fact-freshness checker and docs/FACTS.md, CSV import of saved jobs (reads the tracker's own export, skips duplicates and unsafe links), accessibility check passed (automated axe scan, popup and saved-jobs page, light and dark: 0 violations; three unlabeled boxes fixed). Left out: USCIS history (its site blocks automated reading, so file layout cannot be verified; revisit only with a file the bot can read). Still to do before release: (a) screens approved by Vidyut as owner decision on 10 Dec 2026 (shown as built, no changes); (b) data bot run on the branch 10 Dec 2026: Ireland worked (9,083 companies, now in the extension); Finland's Migri page answered 403 Forbidden and Denmark's SIRI page timed out, so those two lists are not loaded yet (the popup says so; never bypass the block); the US list also got 403 from the DOL site, which is why it has no recorded date. Denmark was retried the same day and timed out again; Finland 403 again. Next: retry both on the next scheduled bot run, look for another official route for Finland, and refresh the US list through Vidyut's own browser with his yes; (c) try 'keep filling' and the AI buttons in real Chrome (a permission prompt and the model cannot be clicked in the test browser); (d) after the store approves 1.0: merge to main, rerun the full regression and real-form test, build one zip, Vidyut uploads it. Next waves (after 1.1): Norway, Poland, Germany and other countries at the right data level; Edge and Firefox; translation; more job sites.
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
- Claude: website pages per country, built from the official packs, plus support and terms pages.
- Claude: permission and store-policy recheck before every release.
- Decide later, with real users: a paid layer (see docs/ROADMAP.md).

### After approval
- Claude: check the live listing, then change the website button from "Coming to the Chrome Web Store" to the real store link and redeploy getlanternhire.com; then decide on making the repo public.

### Claude
- 14 Dec 2026 (then every Monday): review the weekly pack check and clear or fix flagged countries.
- 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
