# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload the 2.2.0 zip to the Chrome Web Store (Claude cannot reach the store dashboard).
- Support and donations (decided 16 Dec: payments go to your Indian bank account through PayPal): open or log in to PayPal India and finish its steps (verify your PAN, add the Indian bank account, choose the purpose code). Claude cannot do this, it needs your identity and login. Then tell Claude the PayPal link.
- Support and donations: decide the suggested amounts and wording (job seekers; "it helped" by experience), and whether companies and colleges may give as supporters only (money never changes a verdict or ranking).

### Claude
- 2.2.0 is merged and tagged (v2.2.0). Once the store shows 2.2.0: one deep scan of the extension and the live site (all devices and resolutions) and fix everything found in one batch for the next planned release. Per-field fill preview and learn-from-typing saved answers are not planned (decided 15 Dec: the autofill engine stays as it is).
- Support, feedback and reviews on the site support page, plus a footer link in the popup, in one release with the other work (decided 16 Dec). Feedback: "Report a bug" opens a prefilled GitHub issue and "Email feedback" opens a prefilled email (no Google Form). Reviews: buttons to read and leave reviews on the Chrome Web Store; quotes on the site only with the writer's written yes, first name or initial and date; no live star rating, no incentives for reviews. Donations: PayPal link on the site only, no payment code in the extension. Site wording stays generic: no explanation of how payments, reports or reviews work behind the scenes (decided 16 Dec). Look approved by Vidyut 16 Dec (final screenshot pack): pastel pill-shaped gradient main buttons (main action only, plus Get it on Chrome), colour-coded action tiles by purpose (jobs amber, visas and countries cyan, applying faster violet, people and writing pink) with premium styling in light and dark, applied across the extension pages and the site; the site stays dark only. Being built on a branch for the next release; it goes live only with the PayPal link and amounts in place. Before release: disclose the donation link in the store listing, recheck privacy policy and terms (wording generic, no internal detail), permission and store-policy recheck. Nothing goes live until Vidyut has given the PayPal link and chosen the amounts.
- Permit salary threshold check (posted pay against the permit minimum), asked for on 15 Dec: the European Commission pages carry 2024 figures or point to national pages, so each country's current figure has to come from its own immigration authority first. Build it country by country from those pages, with source and date on every figure, in a later release.
- Pay transparency law note (for example Ontario): only if the official page can be read and the wording can stay free of legal claims.
- One deep scan of the live site (all devices and resolutions) now that the sponsor check and guides are live, fix every defect in one batch. First check done 14 Dec: the live sponsor check works under the real security headers with no console errors.
- Once the store shows 2.1.0: one deep scan of the extension, and run the GitHub AI Scan once on 2.1.0 (rule in `CLAUDE.md`; 2.0.0 was only an interim upload), fix all verified findings in one batch for the next planned release.

## Future / Upcoming tasks

- Claude, 21 Dec 2026 (then every Monday, with the weekly pack check): growth review. Read the Search Console numbers myself through Vidyut's signed-in Chrome (property https://getlanternhire.com/ verified 14 Dec; sitemap submitted, 43 pages found) and the public store listing page; the store dashboard cannot be read by Claude. Note the change since last week in one line, and do one free step to reach more people (listing text or screenshots, or a searchable site page built from the official data). No announcements or LinkedIn posts unless Vidyut asks.

- Claude, 21 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
