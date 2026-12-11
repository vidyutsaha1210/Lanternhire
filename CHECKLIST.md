# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- When ready: upload `Lanternhire-store-upload-1.1.0.zip` to the Chrome Web Store (everything is built into 1.1; the website and privacy policy are live and match 1.1). Edge Add-ons takes the same zip; Firefox takes `lanternhire-firefox-1.1.0.zip` (both in the backup folder). Developer accounts are yours.
- After 1.1 is installed, try "keep filling", the AI buttons, Find people and Cover letter draft in real Chrome. Report anything odd.

### Claude
- Finland list (Migri blocks bots with 403) and US list: DOL blocks the bot, so it was refreshed on 11 Dec 2026 through Vidyut's own browser (FY2026 file, 22,452 employers) and is in the 1.1 zip. Denmark list loaded on 11 Dec 2026 (991 companies) and is in the 1.1 zip.
- Pack gaps (US H-1B/L-1/O-1 times, Portugal, Saudi Arabia, South Korea E-7): only third-party figures exist, so they stay empty. Qatar pack: keep shipping (owner decision).
- After 1.1 goes live: one deep scan of the live extension, then fix everything found in one batch.

## Future / Upcoming tasks

- Vidyut, later (after the product has a premium layer; Chrome first): submit the same zip to Microsoft Edge Add-ons (free developer account), then `lanternhire-firefox-1.1.0.zip` to Firefox Add-ons (free account). Brave, Opera and Vivaldi install from the Chrome store, so they need nothing.
- Claude, with those two submissions: write the Edge and Firefox store listings (same text, browser names changed), add the store links to the website, and fix anything Firefox review flags. The Firefox build has only been tested by unit tests, not in a real Firefox.
- Claude, later: Safari is a separate Mac app (needs a Mac, Xcode and a paid Apple developer account), so it waits for real users.

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check and clear or fix flagged countries.
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
- Claude, version 1.2 (needs its own regression): translate the popup (Spanish, German, French, Portuguese, Hindi). Held back from 1.1 because it touches every screen and a wrong translation of a permit fact is a real risk.
- Claude, when an official downloadable employer list appears: New Zealand (the INZ list is search-only today), Australia, Norway, Poland, Germany have none, so they stay Level C.
- Claude, only if the layout stays stable: Workday, SmartRecruiters and iCIMS detail readers beyond the page's own job data.
- Claude, before every release: permission and store-policy recheck.
- Vidyut, later, with real users: decide on a paid layer.
