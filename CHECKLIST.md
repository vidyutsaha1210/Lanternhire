# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Google account (checked by Claude on 12 Dec 2026): two-step sign-in, 2 passkeys, an authenticator app, recovery phone and email, and 10 backup codes are all in place. Only open item: make sure the backup codes are saved somewhere safe off the computer (Claude cannot see them). Advanced Protection is not needed.
- Cloudflare account (Claude read it on 12 Dec 2026): two-step sign-in is on and the domain auto-renews. Still open: save or regenerate the backup codes, add a hardware security key or passkey, and note that Cloudflare signs in through your Google account, so protecting Google (item above) protects Cloudflare too.
- GitHub account: save the recovery codes, add a second passkey, and look over your authorised apps, tokens and active sessions. Claude can open those pages in the browser and you confirm any removal.

### Claude
- Release 1.4.0: merged, tagged v1.4.0, site deployed, package submitted to the Chrome Web Store on 12 Dec 2026 (pending review). Still to do: check the store status until it is Published (the browser pane cannot open the dashboard, so read the store's email through the Gmail connection if it is connected, otherwise ask Vidyut for a screenshot), and confirm the 3 AI Scan alerts close (second AI scan started 12 Dec 2026). Live-site deep scan done on 12 Dec 2026 at phone, tablet and desktop widths: clean.
- GitHub security: AI Scan (run 12 Dec 2026, free) found 3 medium items, all fixed and tested on branch release-1.4: daily page check now has a time limit and read cap; autofill skips hidden fields; an old signed data copy is refused on a fresh install. They close on the next scan after release 1.4 is merged. Leave AI Scan for pull requests, Scan for AI applications, agentic autofix and Copilot code review off.
- Release 1.3.0: merged, site live and live-checked at phone width, package submitted to the Chrome Web Store (pending review). Still to do: check the store status until it is Published. Fixes from the extension deep scan (waits for Vidyut's Greenhouse screenshot) go into the next release.
- Next release batch (one branch, tested once): sign the data files in /d/ with a key kept in GitHub secrets, and make the extension verify the signature with a public key built in, so a taken-over website or Cloudflare account cannot push false data.
- Review and merge the monthly Dependabot pull requests for the pinned workflow versions once the tests pass.
- Finland list: loaded on 12 Dec 2026 (68 certified employers) through Vidyut's browser pane, because Migri blocks the bot. The daily refresh cannot update it: re-load it the same way on each weekly pack check (Migri updates its page weekly). US list was refreshed the same way on 11 Dec 2026 (FY2026 file, 22,452 employers). Denmark list loaded on 11 Dec 2026 (991 companies).
- Pack gaps (US H-1B/L-1/O-1 times, Portugal, Saudi Arabia, South Korea E-7): only third-party figures exist, so they stay empty. Qatar pack: keep shipping (owner decision).

## Future / Upcoming tasks

- Claude, after the 1.2.0 deep-scan fixes are done: tell Vidyut whether to add other browsers, with a clear yes or no. My view today: Edge is worth it (same zip, about 11% of desktop users, a few minutes of work); Firefox only if Chrome installs show demand (about 6%, needs a real Firefox test); Safari waits for real users. Vidyut then decides and does the store submissions.
- Claude, with those two submissions: write the Edge and Firefox store listings (same text, browser names changed), add the store links to the website, and fix anything Firefox review flags. The Firefox build has only been tested by unit tests, not in a real Firefox.
- Claude, later: Safari is a separate Mac app (needs a Mac, Xcode and a paid Apple developer account), so it waits for real users.

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check and clear or fix flagged countries.
- Claude, 2 Jan 2027 (then the 2nd of every month): full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, before 3 Jan 2027 (Copilot Pro+ ends): use the remaining AI credits once: fix the first CodeQL and AI Scan findings, and run one Copilot review on the next release as a single pull request. After 3 Jan 2027, check whether AI Scan still runs and switch it off if it needs paid credits.
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
- Claude, version 1.2 (needs its own regression): translate the popup (Spanish, German, French, Portuguese, Hindi). Held back from 1.1 because it touches every screen and a wrong translation of a permit fact is a real risk.
- Claude, when an official downloadable employer list appears: New Zealand (the INZ list is search-only today), Australia, Norway, Poland, Germany have none, so they stay Level C.
- Claude, only if the layout stays stable: Workday, SmartRecruiters and iCIMS detail readers beyond the page's own job data.
- Claude, before every release: permission and store-policy recheck.
- Vidyut: read the premium plan (https://claude.ai/artifact/UsJrM57mExRmW1VybEjjGA) and answer the four decisions at its end: radar as the flagship idea, how to charge, accepting a tiny license service, and a lawyer's view before the Route Checklist. Claude builds nothing premium until you answer and 1.2.0 is live and fixed.
- Claude: the free 1.2.0 features are built and tested (changes since you saved, dated job record, compare countries, document checklist with steps in plain words, live data updates from the website). Legal assessment is in docs/LEGAL-ASSESSMENT.md. Paid layer waits until usage shows people rely on it. Personal route advice stays out until a lawyer has looked; Vidyut decided no lawyer is needed while nothing is charged.
- Claude: confirm the Denmark (SIRI) and Ireland (DETE) reuse terms when those pages can be read.
- Vidyut: tell people (WhatsApp, LinkedIn) only after the premium version is ready. Claude drafts the messages when Vidyut says "draft". Until then, no announcements.
