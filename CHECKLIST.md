# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload `Lanternhire-store-upload-1.1.0.zip` (in OneDrive\Documents\Project-Backups\Lanternhire) in the Chrome Web Store dashboard: Package > Upload new package > submit for review. Tell Claude when 1.1 is approved.
- After 1.1 is installed, try "keep filling" and the AI buttons in real Chrome, and Find people and Cover letter draft in the real popup. Report anything odd.
- Say yes when ready for the US sponsor list refresh through your own browser (the DOL site refuses automated download).

### Claude
- 1.0 is live (approved 11 Dec 2026, store ID dfbkmiecblipfnifkgadbdnmfncckifg): check the live listing, change the getlanternhire.com button from "Coming to the Chrome Web Store" to the real store link, redeploy, then decide on making the repo public (repo stays private until then; owner decision).
- Finland list (Migri page returns 403) and Denmark list (SIRI page timed out) are not loaded: retry on the next bot run, look for another official route for Finland, never bypass the block.
- Pack gaps with no official figure obtainable: US H-1B/L-1/O-1 regular times, Portugal (Blue Card, Tech Visa, ICT), Saudi Arabia residence permit, South Korea E-7. Qatar pack has a thin document list: decide whether to keep shipping it.
- After 1.1 goes live: one deep scan of the live extension, fix everything found in one batch.

## Future / Upcoming tasks

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check and clear or fix flagged countries.
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, each time DOL publishes a new quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes before each download).
- Claude, early Jan 2027 (after 1.1 is live): check Free Actions minutes usage on the private repo.
- Claude, after 1.1 (details in docs/ROADMAP.md): Edge and Firefox publishing; translate the popup (Spanish, German, French, Portuguese, Hindi first); sponsor lists and permit packs for New Zealand, Australia, Norway, Poland, Germany; more job sites (Workday, SmartRecruiters, iCIMS); follow-up reminders on saved jobs; website pages per country plus support and terms pages.
- Claude, before every release: permission and store-policy recheck.
- Decide later, with real users: a paid layer.
