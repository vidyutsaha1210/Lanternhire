# Lanternhire legal-risk assessment (owner's working note)

Written 2026-12-11 by Claude for the owner. This is a risk assessment, not legal advice, and Claude is not a lawyer. A lawyer should read it before any paid layer or any personal-guidance feature.

## The line that keeps Lanternhire safe
General, published information that is the same for everyone is safe. An opinion about one person's own case is not. UK rules treat advice about a specific person's options as regulated immigration advice, and only advice given from within the UK is covered (Immigration Advice Authority practice note, July 2025). Other countries have similar regimes that have not been researched.

## What stays out, always
- Any "you qualify", "you will be approved", or a chance or percentage.
- Choosing a route for the user, or filling a government form for them.
- Uploading or storing passports, visas or identity documents.
- Scraping job sites or social networks in bulk, or contacting people for the user.
- Automatic submission of job applications.
- Any claim that a sponsor-list entry is a promise to sponsor this job.

## How each 1.2 feature stays inside the line
| Feature | Why it is general information | Wording rule |
| --- | --- | --- |
| Changes since you saved (sponsor-list and country-information watch) | Repeats a public-list lookup the user already sees; reports what differs. No opinion. | "found / not found on the current list". Never "you can no longer get a visa". |
| Dated record per job | A note of what the extension showed on a day, kept on the user's device. | States it is not proof of any legal position. Stores no posting text and no personal documents. |
| Compare countries | Official route titles, processing times and links, side by side. Same output for every user. | Always links the official page and says "general information only". |
| Document checklist and steps in plain words | Copies the documents, steps and fees an official page lists, each with its source link. Same for every user; the user's ticks and dates are reminders only. | Always shows the official link and "confirm on the official page". No "you need", no choosing a route for the user. |
| On-device AI help (already in 1.1) | Letter and summary drafting. Not visa advice. | Stays optional and labelled a draft. |

## Left out on purpose
- A planner that picks a route for the user or tells them what they need. The checklist above only repeats an official page. Personal route advice waits for a lawyer.

## Other legal points
- Data protection: nothing leaves the device, no account, no server. The privacy policy says so in general terms. If a server or a paid layer is ever added, the policy, the store disclosures and the consent flow change first.
- Official lists: each is published by a government for public use. Before relying on a list as a change feed on a server, check its reuse terms. In 1.2 the lists are only read inside the extension, as before.
- US list: certified labor applications are not approved visas. The extension already says it shows past sponsorship, not a promise.
- Company names: the extension compares published names only and tells the user when a match is only similar.
- Payments: none until volume justifies it. Free for now. Chrome Web Store payments are retired, so a paid layer needs a third-party payment service and a disclosure in the store listing.
- The owner's employer: the project keeps the employer out of the product, as agreed with Compliance and HR. The personal-capacity disclaimer stays on the site.

## Checks before every release
1. No new wording that states a result for the user's own case.
2. New permission? None allowed without a store-policy recheck. 1.2 adds none.
3. Privacy policy still matches what the code stores and sends.

## Licence and credit check of the sponsor lists (2026-12-11)
| List | What the source page says | Done |
| --- | --- | --- |
| UK | "All content is available under the Open Government Licence v3.0" | Credit added (site page and popup) |
| Canada | Licence listed as Open Government Licence - Canada | Credit added |
| Netherlands (IND) | Proclaimer: "Reuse of content is allowed, if you mention the source." | Source credited |
| United States (DOL) | Federal government materials are generally public domain; may not imply DOL endorsement | Source credited, "not affiliated" stated |
| Denmark (SIRI) | Page could not be read (robots.txt unreachable); terms not confirmed | Source credited. Still to confirm. |
| Ireland (DETE) | Page links a copyright and re-use notice, contents not read | Source credited. Still to confirm. |

Other checks: no trademark for the exact name "Lanternhire" turned up in a general web search, but "Lantern" is registered by others in software classes, so a search of the official EU and UK trademark databases is still advised before promoting the name. A web search cannot prove a name is free.

## Trademark search for "Lanternhire" (2026-12-11, done by the owner in the official databases)
- EU (EUIPO eSearch): 0 trade marks for the exact word "lanternhire". A control search for "lantern" returned 79, so the search works.
- UK (IPO): no mark "Lanternhire". The search listed 6 marks starting with "Lantern": LanternLITE (class 20), LANTERNFISH (classes 9, 35, 38, 42, registered 2018), LANTERN TREE (class 28), LANTERN RICHES (classes 9, 41), plus one expired and one dead mark.
- Closest to watch: LANTERNFISH, because it covers software and online-service classes. It is a different word, so a conflict looks unlikely, but it is the one a trademark lawyer would look at first.
- Not searched: the United States (USPTO) and other countries. A search is not clearance.

## Live data updates (added in 1.2.0)
- The extension downloads static JSON (sponsor lists, country information, list dates) from getlanternhire.com/d/. It sends no cookies, no referrer and no data about the user. The request does reveal the user's IP address to the website host (Cloudflare), as any web request does.
- Downloaded files are only parsed as data, checked for shape, and limited to a fixed list of file names. No code is ever downloaded, which keeps the extension inside the store's rule against remotely hosted code.
- No new browser permission: the website allows these reads with a CORS header.
- Sponsor-list republishing: the website now serves copies of the official lists. The licence and credit check above applies to this too. Denmark and Ireland terms are still to be confirmed.
- Chrome Web Store privacy tab: the answers about user data stay "no user data collected"; mention automatic reference-data updates in the single-purpose or data-use explanation if asked.
