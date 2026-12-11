# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload the 1.1.0 zip to the Chrome Web Store developer dashboard (Package > Upload new package), then submit for review. The zip is in OneDrive\Documents\Project-Backups\Lanternhire. Tell Claude when 1.1 is approved.
- Try "keep filling" and the AI buttons in real Chrome once 1.1 is installed (a permission prompt and the model cannot be clicked in the test browser). Report anything odd.
- Say yes when you are ready for the US sponsor list refresh through your own browser (the DOL site refuses automated download).

### Claude
- 1.1.0 merged to main on 11 Dec 2026 after the 1.0 approval (full regression passed: unit tests, 6 browser suites, 32 packs valid, no new permissions). Zip built; waiting for upload.
- Finland (Migri page: 403) and Denmark (SIRI page: timeout) lists not loaded yet: retry on the next bot run, look for another official route for Finland, never bypass the block. USCIS history left out (site blocks automated reading).
- After 1.1 is live: Edge and Firefox publishing, Norway, Poland, Germany and other countries, translation, more job sites (see ROADMAP).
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

### After 1.0 approval (11 Dec 2026, store ID dfbkmiecblipfnifkgadbdnmfncckifg)
- Claude: check the live listing, then change the website button from "Coming to the Chrome Web Store" to the real store link and redeploy getlanternhire.com; then decide on making the repo public.

### Claude
- 14 Dec 2026 (then every Monday): review the weekly pack check and clear or fix flagged countries.
- 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
