# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload `lanternhire-chrome-1.7.5.zip` (sent in the chat) to the Web Store. Cancel the pending 1.7.4 review first, then submit 1.7.5 with the new screenshots and store text (`docs/store-listing.md`). Tell me when you have submitted it.
- When Google's "published" email arrives, tell me.

### Claude
- On your "submitted" message: merge `release-1.7.5` to `main`, tag, deploy the site data once, check live data, then the deep scan of the live site.
- After the store version is live: have you open "My saved jobs" and read the "Last checked" line. It said the data check could not reach the website in your real Chrome; if it still does, find the reason.

## Future / Upcoming tasks

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
