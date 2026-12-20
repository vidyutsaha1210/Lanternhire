# Growth plan (free, organic; set 18 Dec 2026)

Goal: reach as many job seekers as possible without paid promotion and without announcements (no WhatsApp, LinkedIn or other posts until the owner says so). Chrome and Edge for now (owner, 19 Dec 2026).

## Levers, in order
1. Chrome Web Store listing: search words in the name and short description ("ghost job", "visa sponsor", "fake job"), screenshots that match the real product, honest ratings through the Reviews link. Change the listing only with a release, because each upload restarts the store review.
2. DONE (83 pages live since 18 Dec; linked from every footer and the home page since 19 Dec). Company pages on the site: "Does [Company] sponsor visas?", built from the official lists. Pilot first: the largest US sponsors, then the UK and other countries after Search Console shows which pages get shown. Each page shows the result per country, the official source and the build date, and says a list entry is not a promise. Needs a site-only data file that keeps the company's proper display name, because the extension data keeps only normalised lowercase names. Mock-ups sent to the owner 18 Dec; no build before approval (UI rule).
3. DONE: structured data is on all 32 country pages.
4. Bing Webmaster Tools (free): add the site and the sitemap.
5. Answer engines: short factual pages with official links, which points 2 and 3 provide.
6. Edge store: approved 19 Dec 2026; needs a free Edge Add-ons developer account (his login); ships with the next extension release. Firefox stays off.

## Rhythm
Every Monday, Wednesday and Friday (a gap of 2 to 3 days, set by the owner 18 Dec 2026): read Search Console, Bing Webmaster Tools and the public store page, note the change in one line, research what competitors and the wider job-search world are doing (web search; official or public pages only), and do at least one free step that reaches more people. Rules are in `CLAUDE.md`, section Discovery push.

## Log
- 19 Dec 2026: Google shows 43 pages indexed, 2 not indexed (one 404, one crawled but not indexed), 1 click in the last week: too little data to pick new company pages from. Bing read the sitemap (126 URLs, success). Competitor search: most rivals cover one country (UK or US H-1B) and several make people sign in or give an email before continuing; Lanternhire needs neither and covers many countries. Free step for the next release: say "no sign-up, no email" and "many countries" in the store short description and site headline.
- 19 Dec 2026 (site release, commits 330b018 and 265b8ed): footer link "Company pages" on every page, home card, sponsor-check page lists its seven sources, headline says "no sign-up, no email" and "32 countries". Cloudflare was rewriting the contact address into a /cdn-cgi/ link (Google's one 404); now marked email_off. A robots.txt Disallow for /cdn-cgi/ was tried and reverted because it blocked Cloudflare's own script. Google's live test still calls /sponsor-check/ a "soft 404" (page renders fine in Google's screenshot): re-test Monday; if still flagged, reword the static text that says "Not found" and rerun.

## India-first: official sources that can verify a company (researched 20 Dec 2026)
- MCA "Master Data Services" (mca.gov.in): public search of a company or LLP by name or CIN/LLPIN. Fields include company status, date of incorporation, registered address, category, last AGM and balance sheet dates. Official source for "does this company legally exist and is it active".
- GST portal "Search Taxpayer" (services.gst.gov.in/services/searchtp): public, no login; by GSTIN or PAN. Shows legal name, registration date, status, type and principal place of business. Official source for "is this business registered for GST".
- Both are lookups a person runs themselves with the company's CIN or GSTIN; neither offers a bulk download that was found. Plan: link to them from the check-offer page with plain steps (no scraping, no stored data). Not built; a screen change needs the owner's approval first (UI rule).
- Already on the site: eMigrate (agents for overseas jobs) and MADAD for India.
