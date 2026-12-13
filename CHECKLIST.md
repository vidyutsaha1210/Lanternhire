# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Say yes or no: switch off GitHub's default CodeQL scan for Lanternhire (Settings, Advanced Security). The new `codeql.yml` (code changes and weekly only) replaces it. Until then the old scan keeps using Actions minutes.
- Upload the two new store screenshots and the updated store text (`docs/store-listing.md`) in the Web Store dashboard.

### Claude
- Fix in the next planned release, in one batch with tests (no release just for these). AI Scan on 13 Dec 2026 found 3 open alerts, all judged real and low in practice; none dismissed:
  - #47 (`ats.js`): a page on a shared host such as `tenant.vercel.app` counts as that host's company ("Vercel"), because the public suffix list used leaves out shared hosting domains. Fix: use the full list, so a tenant name never counts as the company.
  - #46 (`autofill.js`): a page could swap a field to a password field between the visibility check and the write. Fix: check type and label again right before writing.
  - #48 (`autofill.js`): a saved answer can be matched on a placeholder that the page hides with styling. Fix: only match a placeholder that is really visible. It changes how autofill behaves, so I will show Vidyut first (UI rule).
- Fix in the same release: the "Compare countries" button in the popup has no icon and shows as a solid orange square. Show Vidyut the before and after first.
- Deep scan of the live site (13 Dec 2026): no sideways scrolling or broken layout at phone width on the home, countries, support, data-sources, privacy and a country page; privacy policy dated 13 Dec with the two removed sentences gone. Only 3 small tap targets (under 24px) on the countries page: fix in the same release.

## Future / Upcoming tasks

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, once the first small group has used 1.6.6: tell Vidyut whether to add other browsers, with a clear yes or no. My view today: Edge is worth it (same zip, about 11% of desktop users, a few minutes of work); Firefox only if Chrome installs show demand (about 6%, needs a real Firefox test); Safari waits for real users. Vidyut then decides and does the store submissions.
- Claude, with those two submissions: the Edge and Firefox listing notes are ready in `docs/store-listing.md`; add the store links to the website and fix anything Firefox review flags. The Firefox build passed Mozilla's lint check but has not been run in a real Firefox window.
- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
- Claude, a later version (needs its own regression): translate the popup (Spanish, German, French, Portuguese, Hindi). Held back from earlier releases because it touches every screen and a wrong translation of a permit fact is a real risk.
- Vidyut: read the premium plan (https://claude.ai/artifact/UsJrM57mExRmW1VybEjjGA) and answer the four decisions at its end: radar as the flagship idea, how to charge, accepting a tiny license service, and a lawyer's view before the Route Checklist. Claude builds nothing premium until you answer and real users have tried the free version.
