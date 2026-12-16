# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Upload the 2.2.0 zip to the Chrome Web Store (Claude cannot reach the store dashboard).
- Support and donations (decided 16 Dec: optional support from day one, PayPal for the rest of the world and UPI for India, all paid into your Indian bank account): open or log in to PayPal India and finish its steps (verify your PAN, add the Indian bank account, choose the purpose code). Claude cannot do this, it needs your identity and login. Then tell Claude the PayPal link.
- Support and donations, India: set up UPI to receive support and send Claude the UPI QR image (a QR works on any phone; a UPI app link does not open on a desktop). Check with your bank that a personal UPI ID may receive many small payments, since banks can ask for a business account at scale (not verified by Claude).

### Claude
- 2.2.0 is merged and tagged (v2.2.0). Once the store shows 2.2.0: one deep scan of the extension and the live site (all devices and resolutions) and fix everything found in one batch for the next planned release. Per-field fill preview and learn-from-typing saved answers are not planned (decided 15 Dec: the autofill engine stays as it is).
- Release 2.3.0 (support, feedback, reviews, new look): built and tested on branch `release-2.3.0` (all tests pass, light and dark, phone to desktop). It holds the pastel pill main buttons, colour-coded action tiles, the popup footer link "Feedback and reviews", and the support page with "Send feedback" (prefilled GitHub issue and prefilled email) and "Reviews" (store link, nothing offered for reviews). The donation card stays hidden until Vidyut supplies the PayPal link and the UPI QR. Decided 16 Dec: optional support only (no paid unlock, the extension stays free and on-device); three suggested-amount bands the supporter picks themselves (lower-income countries incl. India: ₹99, ₹199, ₹499; mid-income: $3, $5, $10; higher-income: $5, $10, $25); companies and colleges may give as supporters only, and money never changes a verdict or ranking. Then: add the card with the three bands, PayPal link and UPI QR (`PAYPAL_URL` and `AMOUNTS` in `tools/build_site_pages.py`), bump to 2.3.0 with changelog, disclose the optional donation link in the store listing text, recheck privacy policy and terms (wording generic), permission and store-policy recheck, merge, one deploy. The deep-scan fixes from 2.2.0 go into the same release if the scan is done by then. Quotes on the site only with the writer's written yes.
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
