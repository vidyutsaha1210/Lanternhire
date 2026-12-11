# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload `Lanternhire-store-upload-1.1.0.zip` in the Chrome Web Store dashboard (Package > Upload new package > submit for review). Tell Claude when 1.1 is approved.
- Make the repo public (GitHub > Lanternhire > Settings > Danger Zone > Change visibility). Why: the "Report a wrong match" link in the extension opens an issue on this repo, which gives every other user a 404 while it is private. Secrets scan done 11 Dec 2026: nothing found; no employer references.
- Sign in to Cloudflare in the browser pane (or tell Claude how getlanternhire.com is deployed) so Claude can redeploy the site: the live site still shows the old "Coming to Chrome" button and the old privacy policy (both fixed on main 11 Dec 2026).
- After 1.1 is installed, try "keep filling", the AI buttons, Find people and Cover letter draft in real Chrome. Report anything odd.
- Say yes when ready for the US sponsor list refresh through your own browser.

### Claude
- Redeploy getlanternhire.com as soon as Cloudflare access exists, then check the live pages (store link, privacy policy dated 11 Dec 2026).
- Finland list (Migri blocks bots with 403): no other official route found 11 Dec 2026; stays "not loaded", never bypassed. Denmark list: builder now retries slow servers (11 Dec 2026); confirm on the next bot run.
- Pack gaps (US H-1B/L-1/O-1 times, Portugal, Saudi Arabia, South Korea E-7): searched again 11 Dec 2026, only third-party figures exist, so they stay empty. Qatar pack: owner decision, keep shipping (it says plainly what the official pages do not list).
- After 1.1 goes live: one deep scan of the live extension, then fix everything found in one batch.

## Future / Upcoming tasks

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check and clear or fix flagged countries.
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, each time DOL publishes a new quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes before each download).
- Claude, after 1.1 (details in docs/ROADMAP.md): Edge and Firefox publishing; translate the popup (Spanish, German, French, Portuguese, Hindi first); sponsor lists and permit packs for New Zealand, Australia, Norway, Poland, Germany; more job sites (Workday, SmartRecruiters, iCIMS); follow-up reminders on saved jobs; website pages per country plus support and terms pages.
- Claude, before every release: permission and store-policy recheck.
- Decide later, with real users: a paid layer.
