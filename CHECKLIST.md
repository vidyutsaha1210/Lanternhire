# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Check on github.com/settings/billing that the budget for additional Copilot AI credits is $0, so the AI scan can never cost more than the credits included in Pro+. Claude cannot see billing and will not change it.
- Open https://job-boards.greenhouse.io/anthropic/jobs/5183044008 in your Chrome, click the Lanternhire icon and send Claude a screenshot of the popup. Claude cannot see the toolbar popup, so this is the only way to confirm 1.2.0 flags an old posting.
- Look at the phone header screenshots (current and proposed) when Claude shows them, and say yes or no. No UI change is built without it.
- Decide whether to keep GitHub Pro ($4 a month, $48 a year). Lanternhire does not need it (public repo), but your other projects may. Tell Claude if any of your other repos are private; if none, cancel it before the renewal date shown on github.com/settings/billing.
- Send Claude a screenshot of the Cloudflare billing page and the getlanternhire.com domain page (renewal date, auto-renew), so the package review can be finished. Claude cannot see billing.
- Protect your Google account, which owns the Chrome Web Store listing: sign in with a passkey or security key, turn on Google's Advanced Protection, and save the recovery codes somewhere safe. Only you can do this (it needs your login).
- Protect your Cloudflare account and the getlanternhire.com domain: two-step sign-in on, registrar lock on, auto-renew on, DNSSEC on, and check the deploy token can only edit Pages. Only you can do this (it needs your login).
- GitHub account: save the recovery codes, add a second passkey, and look over your authorised apps, tokens and active sessions. Claude can open those pages in the browser and you confirm any removal.

### Claude
- GitHub security (12 Dec 2026): done: private vulnerability reporting, dependency graph, Dependabot alerts and security updates, CodeQL default setup (Actions, JavaScript, Python), AI Scan for the default branch, Copilot Autofix. "Protect main" ruleset is active (blocks force pushes and deletion of `main`). Still to do: read the first CodeQL and AI Scan findings and fix them in one batch; leave AI Scan for pull requests, Scan for AI applications, agentic autofix and Copilot code review off (they only act on pull requests, and the repo has none).
- Site deep scan of getlanternhire.com done on 12 Dec 2026 (phone, tablet, desktop; all 39 internal links return 200; no overflow, no broken images). Two defects found, to be fixed in one batch with the next release: (1) footer on the home page, privacy page and country pages lacks the Support and Terms links that the countries, data-sources, support and terms pages have; (2) at phone width the "Get it on Chrome" header button wraps to four lines and "Privacy policy" wraps (needs Vidyut's approval first).
- Extension deep scan of 1.2.0 (live data updates, popup on a real job page): waits for Vidyut's screenshot above; fix anything found in the same batch.
- Per-release regulatory and store-policy check on 1.2.0.
- Next release batch (one branch, tested once): sign the data files in /d/ with a key kept in GitHub secrets, and make the extension verify the signature with a public key built in, so a taken-over website or Cloudflare account cannot push false data.
- Lanternhire package and subscription review (asked 12 Dec 2026): first pass done (GitHub, Cloudflare Pages, domain, Chrome Web Store). Finish it when Vidyut sends the Cloudflare billing and domain screenshots (renewal date, auto-renew).
- Review and merge the monthly Dependabot pull requests for the pinned workflow versions once the tests pass.
- Finland list (Migri blocks bots with 403) and US list: DOL blocks the bot, so the US list was refreshed on 11 Dec 2026 through Vidyut's own browser (FY2026 file, 22,452 employers). Denmark list loaded on 11 Dec 2026 (991 companies). Both are in 1.2.0.
- Pack gaps (US H-1B/L-1/O-1 times, Portugal, Saudi Arabia, South Korea E-7): only third-party figures exist, so they stay empty. Qatar pack: keep shipping (owner decision).
- Backups: the PC backup task is installed in OneDrive\Documents\Project-Backups\Lanternhire (first 1.2.0 backup made 12 Dec 2026). The repo's own backup-lanternhire.ps1 and keep-two-backups.ps1 do the same job; decide which one to keep and remove the other.

## Future / Upcoming tasks

- Claude, after the 1.2.0 deep-scan fixes are done: tell Vidyut whether to add other browsers, with a clear yes or no. My view today: Edge is worth it (same zip, about 11% of desktop users, a few minutes of work); Firefox only if Chrome installs show demand (about 6%, needs a real Firefox test); Safari waits for real users. Vidyut then decides and does the store submissions.
- Claude, with those two submissions: write the Edge and Firefox store listings (same text, browser names changed), add the store links to the website, and fix anything Firefox review flags. The Firefox build has only been tested by unit tests, not in a real Firefox.
- Claude, later: Safari is a separate Mac app (needs a Mac, Xcode and a paid Apple developer account), so it waits for real users.

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check and clear or fix flagged countries.
- Claude, before 3 Jan 2027 (Copilot Pro+ ends): use the remaining AI credits once: fix the first CodeQL and AI Scan findings, and run one Copilot review on the next release as a single pull request. After 3 Jan 2027, check whether AI Scan still runs and switch it off if it needs paid credits.
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages, and the package and subscription review (GitHub, Cloudflare, domain, store account: cost, unused items, renewal dates).
- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
- Claude, version 1.2 (needs its own regression): translate the popup (Spanish, German, French, Portuguese, Hindi). Held back from 1.1 because it touches every screen and a wrong translation of a permit fact is a real risk.
- Claude, when an official downloadable employer list appears: New Zealand (the INZ list is search-only today), Australia, Norway, Poland, Germany have none, so they stay Level C.
- Claude, only if the layout stays stable: Workday, SmartRecruiters and iCIMS detail readers beyond the page's own job data.
- Claude, before every release: permission and store-policy recheck.
- Vidyut: read the premium plan (https://claude.ai/artifact/UsJrM57mExRmW1VybEjjGA) and answer the four decisions at its end: radar as the flagship idea, how to charge, accepting a tiny license service, and a lawyer's view before the Route Checklist. Claude builds nothing premium until you answer and 1.2.0 is live and fixed.
- Claude: the free 1.2.0 features are built and tested (changes since you saved, dated job record, compare countries, document checklist with steps in plain words, live data updates from the website). Legal assessment is in docs/LEGAL-ASSESSMENT.md. Paid layer waits until usage shows people rely on it. Personal route advice stays out until a lawyer has looked; Vidyut decided no lawyer is needed while nothing is charged.
- Claude: confirm the Denmark (SIRI) and Ireland (DETE) reuse terms when those pages can be read.
- Vidyut: tell people (WhatsApp, LinkedIn) only after the premium version is ready. Claude drafts the messages when Vidyut says "draft". Until then, no announcements.
