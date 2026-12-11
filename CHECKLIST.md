# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Make the repo public (GitHub > Lanternhire > Settings > Danger Zone > Change visibility): the "Report a wrong match" link opens an issue on this repo, which gives other users a 404 while it is private. Secrets scan 11 Dec 2026: nothing found.
- Create a Cloudflare API token (Cloudflare > My Profile > API Tokens > "Edit Cloudflare Pages" template) and add it to the GitHub repo as secret CLOUDFLARE_API_TOKEN (the account ID is already known to Claude). Then the website redeploys by itself on every push and you never do it by hand again. Until then the site shows the old pages.
- When ready: upload `Lanternhire-store-upload-1.1.0.zip` to the Chrome Web Store (everything is built into 1.1). Edge Add-ons takes the same zip; Firefox takes `lanternhire-firefox-1.1.0.zip` (both in the backup folder). Developer accounts are yours.
- After 1.1 is installed, try "keep filling", the AI buttons, Find people and Cover letter draft in real Chrome. Report anything odd.
- Say yes when ready for the US sponsor list refresh through your own browser.

### Claude
- Redeploy getlanternhire.com once the token exists (36 new pages built 11 Dec 2026), then check the live pages.
- Finland list (Migri blocks bots with 403): no other official route found; stays "not loaded", never bypassed. Denmark list: builder retries slow servers; confirm on the next bot run.
- Pack gaps (US H-1B/L-1/O-1 times, Portugal, Saudi Arabia, South Korea E-7): only third-party figures exist, so they stay empty. Qatar pack: keep shipping (owner decision).
- After 1.1 goes live: one deep scan of the live extension, then fix everything found in one batch.

## Future / Upcoming tasks

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check and clear or fix flagged countries.
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
- Claude, version 1.2 (needs its own regression): translate the popup (Spanish, German, French, Portuguese, Hindi). Held back from 1.1 because it touches every screen and a wrong translation of a permit fact is a real risk.
- Claude, when an official downloadable employer list appears: New Zealand (the INZ list is search-only today), Australia, Norway, Poland, Germany have none, so they stay Level C.
- Claude, only if the layout stays stable: Workday, SmartRecruiters and iCIMS detail readers beyond the page's own job data.
- Claude, before every release: permission and store-policy recheck.
- Vidyut, later, with real users: decide on a paid layer.
