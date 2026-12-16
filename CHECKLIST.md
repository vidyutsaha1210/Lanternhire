# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- This evening (16 Dec): you open the desktop app with Chrome signed in. Claude then does the clicking for the items below (Cloudflare mailbox, store contact email, Trader setup, PayPal and UPI setup screens) and stops only where you must type something private (passwords, codes, legal name, address, phone, bank details) or approve.
- Contact address `hello@getlanternhire.com`: the Cloudflare rule (forwards to your Gmail) and the mail records are set up (16 Dec). Still to do: one test mail to confirm it arrives. Claude sends it only after your yes, then removes this item.
- Chrome Web Store dashboard, Account page (decided 16 Dec: you declare Trader, because support payments are planned; your legal name, address and phone then show publicly on the listing, so use ones you are comfortable showing): (1) after `hello@getlanternhire.com` works, set it as the contact email and verify it from the store's mail; (2) set the account to Trader and complete the store's verification (it needs a phone that can receive SMS); (3) the publisher name can stay generic or be your name, your choice. Claude will guide each click. Tax on the income is a separate question for your accountant.
- Support and donations (decided 16 Dec: optional support from day one, PayPal for the rest of the world and UPI for India, all paid into your Indian bank account): open or log in to PayPal India and finish its steps (verify your PAN, add the Indian bank account, choose the purpose code). Claude cannot do this, it needs your identity and login. Then tell Claude the PayPal link.
- Support and donations, India: set up UPI to receive support and send Claude the UPI QR image (a QR works on any phone; a UPI app link does not open on a desktop). Check with your bank that a personal UPI ID may receive many small payments, since banks can ask for a business account at scale (not verified by Claude).
- Upload the 2.3.0 zip to the Chrome Web Store (it replaces the 2.2.0 upload, which is skipped; Claude sends the zip once the items above are done; Claude cannot reach the store dashboard).

### Claude
- Release 2.3.0 (support, feedback, reviews, new look, generic contact) is built and fully tested on branch `release-2.3.0` (commit cd21ebc: 63 unit tests, all node tests, all 20 browser test files, 32 packs valid; permissions unchanged). It also replaces 2.2.0, which is not uploaded. The card shows two methods only (UPI for India, PayPal elsewhere) with one suggested middle amount each: ₹199, ₹499 (suggested), ₹999 and $5, $10 (suggested), $25; approved by Vidyut 16 Dec. It stays hidden until the PayPal link and UPI QR arrive. When Vidyut's items above are done: set `PAYPAL_URL` and `UPI_QR` in `tools/build_site_pages.py` and add the QR image at `site/support/upi.png`, rebuild, run the tests once more, send a test mail to `hello@getlanternhire.com` to confirm it arrives (needs Vidyut's yes first); all report links (bug report, wrong match, security) now open an email to that address instead of GitHub issues, so the inbox must be read by Vidyut, merge, one deploy, tag v2.3.0, send the zip. Quotes on the site only with the writer's written yes.
- Store listing text (generic, no promises, drafted 16 Dec): the new long description is in `docs/store-listing.md`. When the 2.3.0 zip is sent, tell Vidyut to paste that text in the store dashboard (Claude cannot edit the dashboard). The short description stays as the manifest has it. Monetisation is disclosed by the support line, so re-check the store's disclosure wording once the PayPal and UPI links exist.
- Once the store shows 2.3.0: one deep scan of the extension and the live site (all devices and resolutions) and fix everything found in one batch for the next planned release (this replaces the 2.2.0 scan). Per-field fill preview and learn-from-typing saved answers are not planned (decided 15 Dec: the autofill engine stays as it is).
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
