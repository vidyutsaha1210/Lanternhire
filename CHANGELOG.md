# Changelog

## Site and data, 2027-01-01 (no new extension version; approved by the owner)
- 2027 figures from official pages (read 1 Jan): Germany over-45 salary minimum 58,410 euro; Denmark pay limit DKK 571,000 and fee DKK 6,395; Finland specialist and EU Blue Card minimum 4,095 euro a month.

## 3.4.0, 2026-12-29 (extension and site)
- Germany and Austria: EU Blue Card salary figures from 1 January 2027 added beside the 2026 ones (official pages, read 29 Dec), so the salary check keeps working after New Year.
- Fixed: Denmark moved its certified-company list to a new page; the list update reads the new address.
- Salary figures now arrive with the live data updates, so a new figure no longer needs a new extension version.
- New: "Laid off? Start here" on My saved jobs, with the US grace period from 8 CFR 214.1(l) and the status of the 11 Sep 2026 proposal (read 29 Dec).
- Qatar: removed "visa number immediately, approval in three days", not found on the official page (read 29 Dec).

## 3.3.0, 2026-12-28 (extension and site)
- New: "What to expect" shows the lines of a job ad that repeat in the same employer's similar openings (Greenhouse, Lever and Ashby only). It does not predict interview questions.
- New look: stronger colours and an icon on each row.
- Resume match now lists the skills found and not found in your resume, in place of a percentage, with more non-technical skills recognised.
- Pay is read from more formats and currencies.
- Fixed: several false or missed results in the job checks and in sponsor name matching.

## Site and data, 2026-12-28 (third)
- Ireland: the visa step now cites the Department of Enterprise page; the registration line reads "as soon as you can after you arrive", which that page states. Review notice cleared.
- Japan and Luxembourg: salary and fee links point to the pages that state the figures.
- The weekly page check now also covers salary and fee pages in pay.json and lists them in docs/PAY-PAGES.md.

## Site and data, 2026-12-28 (second)
- Taken down because they could not be confirmed on the official pages read today: Finland's processing times and EU Blue Card fee, Canada's "a medical exam may add over 3 months", and the US line about quarterly disclosure data. Official links stay.

## Site and data, 2026-12-28
- Germany: removed the 75 euro visa fee and the "about 4 months" total for the fast-track route, which the official page no longer states; updated its documents, timing and fee wording to match the page (read 28 Dec).
- Germany and Qatar: flagged official pages re-read and the review notice cleared. Ireland stays flagged.

## 3.2.1, 2026-12-26 (extension and alerts service)
- Security: in email-alert sign-up, a second sign-up can no longer overwrite a subscription that is being confirmed (AI Scan 65). Released outside the monthly window at the owner's request, because it is a security fix on the live service.
- New: job pages on Platsbanken (Sweden), InfoJobs (Spain) and France Travail are read.
- Fixed: USAJOBS pages show the agency name and the fuller job text.

## 3.2.0, 2026-12-26 (extension and site)
- New: "Apply first" sorts saved jobs by deal-breakers, on the device.
- New: "Roles to try" suggests job titles from the saved resume. Job titles include information from the O*NET 31.1 Database (credited on the screen).
- New: applied jobs show how many days they have been waiting, with a follow-up or "no reply" option.
- New: for Ontario job ads, "What this ad leaves out" notes missing expected pay or vacancy status (official source: ontario.ca).
- New: screens also in Arabic (right to left), Japanese, Dutch, Chinese and Bengali; remaining popup and visa-check lines translated.
- Added: four more scam warnings (official sources in docs/SCAM-SOURCES.md), a country picker, and fixes found in job-seeker trials.
- New logo and name banner.

## 3.1.1, 2026-12-26 (extension and site)
- Fixed: LinkedIn skill lists no longer run into one word, and the posting date on the search view comes from the open job.
- Fixed: Indeed pages with style code inside the ad are read cleanly.
- Fixed: Pracuj.pl ad text, Canada Job Bank pages and job data with raw line breaks (Net-Empregos) are now read.
- Site: the home page says which kind of job pages can be read (not every site) and mentions "Say it once".

## 3.1.0, 2026-12-26 (extension and site)
- New: "Say it once". Type several job-search tasks (or speak them, where the browser can turn speech into text on the device), check what was understood, and get one report. It asks before closing a job and never applies or sends anything.
- Saved jobs keep the ad text on the device so they can be compared later.
- Job check: reads pay written in the ad text, handles ads naming several countries, notices visa support and required languages, matches longer legal company names on sponsor lists (marked to be checked), and notes ads open for more than 180 days.
- Privacy policy: covers saved ad text and voice input.

## Site and data, 2026-12-24 (third)
- Netherlands: 2027 salary figures for highly skilled migrants (from 1 January 2027).
- Netherlands: the highly skilled migrant steps no longer say who pays the application fee (the official page does not say).
- Canada: note on Ontario pay transparency; salary notes now also show for countries with no single minimum (Canada, United States).
- Nine country packs re-read after the page check; review flags cleared.
## Site, 2026-12-24 (second)
- Data sources page: added the missing credit for Finland's certified employer list (Migri).

## Site, 2026-12-24
- Country page titles now lead with "Work visa sponsorship", the words people search for. Page content unchanged.
- Email alerts: very large requests are refused; the answer and the sign-up limits are the same whether or not an address is signed up; subscribers with nothing new no longer hold up the weekly queue, and are next checked a week later (AI Scan 62 to 64).

## 3.0.0, 2026-12-24 (extension)
- New layout with five tabs: This job, Resume, My jobs, Sponsors, Settings.
- This job: the advice first, then one line per check that opens to show the evidence and its source.
- Resume: the skills a posting names, sorted into required, preferred and also mentioned, from the posting's own wording.
- Sponsors: look up any company in an official list without opening a job page.
- Permissions: unchanged.

## 2.6.2, 2026-12-24 (extension and site)
- Fixed: "Fill my details" reported a failure after filling the form.
- Changed: the advice never reads better than the job checks; an unconfirmed listing or a scam warning sign limits it.
- Changed: sponsor wording is more careful when the country or company name is uncertain, and more "no sponsorship" sentences are recognised.
- Fixed (autofill): contact details are no longer put into questions that only mention a contact word.
- Fixed: Replace keeps your old resume until the new one is read.
- Changed: Erase all, and turning the daily check off, also give back the all-sites permission.
- Email alerts: one network can send only a few sign-ups a day; a sign-up whose email could not be sent can be tried again. Privacy policy updated.
- Tests: popup and autofill browser tests run on pull requests.
- Permissions: unchanged.

## 2.6.1, 2026-12-23 (extension and site)
- Fixed (autofill): opening a country or degree dropdown can no longer send the form when the site built it from a button that submits.
- Fixed (email alerts): the daily limit holds when many requests arrive together, and sign-up emails have their own smaller limit so they cannot use up the places kept for subscribers.
- Tests: cleared three code scan warnings.

## 2.6.0, 2026-12-23 (extension and site)
- New on the site: Tools (visa salary check with government fees, start date planner, recruiter message check), What's new (newly listed sponsors and dated rule changes), and a share link on the sponsor check.
- New in the extension: a visa salary line and link on the job page, and a button that copies a sponsor check link.
- Fixed: a scam warning pattern now also catches "selected without an interview".
- Removed an old unused copy of the country packs; the files under extension/packs are the only ones.
- What's new also lists recent official visa news for the US, UK and Canada, refreshed daily from government feeds.
- What's new lists dated, officially confirmed rule changes for 12 countries (Netherlands, Denmark, Switzerland, Ireland, New Zealand, Malaysia and Japan added).
- Extension: a visa-fit bar on the job page: the advertised pay, your degree and where you studied against published visa conditions, with a source for each. Flags pay that is too low for the visa.
- Salary figures added for the Czech Blue Card, the Flanders 2027 figures and Qatar's work visa fee.
- Extension: a hiring pattern line (roles open, how long listed, repeated titles) when the employer's public job board is checked.
- Optional weekly job alerts by email, with rule news if wanted, on the website. Privacy policy updated.
- Facts re-checked against official pages for all countries and corrected, among them Finland (EU Blue Card terms, fee, times, certified employer list), Austria EU Blue Card, Poland (labour market test abolished), US (Form WH-4 step removed, premium processing in business days, DS-160), Canada and New Zealand document rules, Belgium, Luxembourg and Netherlands processing times, Sweden waiting times. Figures that could not be confirmed were removed (among them Wallonia 2027 pay, Qatar residence permit fee).
- Australia processing times added from the Home Affairs lookup tool (read 23 Dec 2026).
- Check this offer: routes are now India, United Arab Emirates and Saudi Arabia; the other home-country routes are removed.
- Country guides: Malta, Hong Kong and South Korea are removed (29 countries); their old web addresses go to the country list.
- Permissions: unchanged.

## 2.5.1, 22 Dec 2026 (extension)

- French screens no longer freeze (a fault in 2.5.0).
- Fill from resume: a question placed far from a field no longer fills it, and pressing "Add another" can no longer send the form.
- Sync codes keep the "imported from a file" mark, so those addresses are never fetched automatically.
- My jobs page: long buttons now wrap on narrow windows.

## 2.5.0, 22 Dec 2026 (extension)
- New: the company hiring-page check also reads Workable's public jobs feed. No new permission.
- New: on My jobs, "Write follow-up" gives an editable draft for an application with no update for 14 days, and a line counts replies so far. Nothing is sent by the extension.
- New: the extension's screens follow the browser language: Spanish, German, French, Portuguese and Hindi. Country information from official pages, job text, letter and follow-up drafts and the downloaded record stay in English. Translations are not reviewed by native speakers.
- Facts re-checked against official pages for all countries and corrected, among them Finland (EU Blue Card terms, fee, times, certified employer list), Austria EU Blue Card, Poland (labour market test abolished), US (Form WH-4 step removed, premium processing in business days, DS-160), Canada and New Zealand document rules, Belgium, Luxembourg and Netherlands processing times, Sweden waiting times. Figures that could not be confirmed were removed (among them Wallonia 2027 pay, Qatar residence permit fee).
- Permissions: unchanged. No new data is stored or sent apart from the company name lookup on Workable.
- Tests: JavaScript and Python unit tests, country-pack and fact checks, browser suites, new translation tests.

## Site and data update, 21 Dec 2026 (no new extension version)
- Weekly official-source scan: CH, FR, NL, NZ, SA and US re-read against their official pages. One fact changed: New Zealand post-study work visa, 80% of applications decided within 2 weeks (was 3). Backup script: self-update uses a unique temporary file so two overlapping runs no longer clash.

## 2.4.1, 20 Dec 2026 (extension and website)
- New: "Copy phone link" and "Show QR code" next to the sync code on My jobs. The link opens `/my-jobs/` on the phone with the code filled in; the part after `#` is never sent to any server, and the person still enters the passphrase. The QR code holds the same link (tested by scanning it back).
- Changed: sync codes are compressed (LH2), about a quarter of the size; older LH1 codes still open; a code that would inflate to a huge size is refused.
- Added: qrcode-generator 2.0.4 (MIT) in `extension/vendor/`, unmodified, licence included.
- Not shipped: sync through the browser account. The extension's rule is that it never uses `chrome.storage.sync`; a tested proposal is in `docs/proposals/browser-sync/` for the owner to decide.
- Tests: sync unit tests (17), `tests/phonelink.e2e.py` (7), cross-device e2e (22), full suite green.

## 2.4.0, 20 Dec 2026 (extension and website)
- New: encrypted sync code. On the extension's My jobs page, "Use on another device" makes a code from a passphrase (PBKDF2 and AES-GCM, made on the device) and joins a code from another device. No server, no account, nothing uploaded; the code opens only with the passphrase, which cannot be recovered. Joining adds jobs from both sides and the more recently edited copy wins; a job removed on one device can come back from the other. A code can only add known fields, valid links and valid statuses.
- New: `/my-jobs/` on the website: the same tracker on a phone (add a job by hand, status, follow-up date, notes), stored in that browser only, with the same sync code. It uses the extension's own tracker and sync code, so the two cannot disagree (a test checks the copies are identical).
- New: `/phone/` hub: sponsor check, Check this offer, visa documents by country and My jobs in one place for phones. "On your phone" link in the site navigation and the sitemap.
- New: "Forward this message" card on `/check-offer/` in English and Hindi, with a WhatsApp forward link per language and a copy button.
- Not built: a WhatsApp chat or bot. It needs a business number and Meta verification, and Meta's pricing for service messages is changing (see the checklist); decision is the owner's.
- Tests: new unit tests (13) for the sync code and merge; new browser test covering the phone pages with the site's real security policy, the sync both ways between website and extension, wrong passphrase, tampered code, duplicate jobs, markup in titles; 74 Python tests and all JS tests pass.

## Country packs, 20 Dec 2026 (data and site only, no extension code change)
- Reviewed: the 20 packs flagged on 14 Dec (BE, CA, CH, CZ, DE, DK, ES, FI, FR, JP, LU, MT, NL, NO, PL, PT, QA, SA, UK, US), each fact re-read against its official page; the review flags are cleared.
- Corrected: BE (where employers apply, Flanders 80% threshold for under-30s and nurses); CH (sponsorship source now the SEM FAQ; admission needs an overriding scientific or economic interest); JP (removed the claim that the certificate helps at landing; proxy in Japan; photo rules; HSP salary under 3 million yen); FR (visa mark salarie or travailleur temporaire; work-permit exemption limited to 90 days or less; 90-day silence rule); DE (over-45 pension rule 55,770 euro; Blue Card fee lines); LU (ICT route rebuilt from the official ICT note, the old page described mobile ICT; Blue Card 65,652 euro); NL, NO, PL, QA, SA, ES, CZ, PT, CA (small wording and figure fixes, unsupported sentences removed); DK (all links moved from the retired pay-limit page to the current one: pay limit 552,000, fee 6,810).
- Corrected: UK (salary minimums 41,700 / 33,400 and 52,500 / 73,900 now shown; HPI yearly limit); US (interview age range removed, the page does not state it; PERM figure dated 12 Dec 2026).
- Tools: `manual_check` on a pack (date and URLs) stops bot-blocked pages re-flagging every Monday for 14 days after a person re-read them; a new test covers it.
- Tests: 71 Python tests and all JS tests pass; packs validated, facts check 0 failing, site pages rebuilt.

## Website, 20 Dec 2026 (second batch, no extension change)
- Added: Indonesia route on `/check-offer/` (KP2MI licensed placement companies list and complaint lines, read 19 Dec 2026 on kp2mi.go.id). Philippines, Bangladesh, Pakistan, Kenya and Saudi Arabia stay on the request list: their official pages did not load or gave nothing verifiable on 20 Dec.
- Added (same day): Philippines (DMW approved job orders), Pakistan (BEOE promoter list and complaints list), Kenya (NEA accreditation and registration check) and Saudi Arabia (HRSD: Qiwa contracts, Musaned) routes, each fact with its official page. Bangladesh (BMET RAIMS agents directory with licence number, status and validity date, read 19 Dec 2026; the older BMET PDF list is dated 31 May 2021 and is not used).
- Added (same day): Mexico to the United States route (US Department of Labor: no recruitment fees in H-2A, Foreign Labor Recruiter List; Mexico's National Employment Service verification help). The request list now names Qatar, Kuwait, Oman, Bahrain, Malaysia, Vietnam, Nigeria, Ghana, Uganda and Ethiopia, to be added only once their official pages are read.
- Review (same day, all routes re-read against the official pages): Indonesia now says KP2MI's directory shows company status (not licence numbers); Kenya no longer says agencies must be accredited by the Ministry (the cited page does not say it); Pakistan complaints line limited to complaints against a promoter; Mexico no longer claims the fee rule for H-2B (the cited page covers H-2A) and the Mexican statement is marked 2023. India, UAE, Sri Lanka, Nepal, Saudi Arabia (both facts) and Bangladesh confirmed as written.
- Changed: the page can show a read date per fact.
- Tests: 70 Python tests and all JS tests pass; site pages rebuilt.

## Website, 20 Dec 2026 (PROPOSED, not released; no extension change)
- New: `/check-offer/` "Check a job offer before you pay": phone-first, English and Hindi, official-page checks for India (eMigrate, MADAD), the UAE (MOHRE) and Sri Lanka (SLBFE), each fact with its source and read date. Other routes are listed as "not yet checked" with request buttons (email). WhatsApp share and report-a-mistake links. No form, nothing stored or sent.
- Changed: nav link on generated pages, card on the home page and guides hub, line on the data sources page, sitemap entry.
- Tests: 70 Python tests pass; no overflow at 390 and 1280 px; no script errors.
- Added (same day): Nepal route (Department of Foreign Employment: licensed agencies list, complaints system, hotline 1140, read 20 Dec 2026). Philippines, Bangladesh, Pakistan, Kenya and Saudi Arabia stay "not yet checked": their official pages could not be read.
- Tools: backup script keeps its update file outside OneDrive and also backs up when `site/` changes.

## Website fix, 19 Dec 2026 (no extension change)
- Changed: two lines on `/sponsor-check/` said "not found" in the page text ("No match" now). Google's live test still reported the page as a soft 404 after the first fix, and that wording is the likely trigger. Commit: see Git log.
- Fixed: the country dropdown on the sponsor check page showed light text on a white list, so the options could not be read. The options now have a dark background with light text. Page: `/sponsor-check/` (the only generated page with a dropdown). Tools change: `tools/build_site_pages.py`.
- Tests: all node, Python and browser tests pass; no horizontal overflow or page errors.

## 2.3.2
Store wording and the Edge release. No code change; permissions, data and look are unchanged.
- Changed: the short description in the manifest (the one-line summary shown on the store page) now says "Free ... No sign-up." The long listing text says Lanternhire is free, needs no sign-up and asks for no email.
- New: this package is also submitted to Microsoft Edge Add-ons. Same code and permissions as the Chrome package.
- Tests: all node, Python and browser tests pass.

## Website, 19 Dec 2026 (no extension change; the extension stays 2.3.1)
Make the 83 company pages and the sponsor check easier to find, and tidy what Google reported.
- New: a "Company pages" link in the footer of every page and a "Company sponsor pages" card on the home page. Until now the company pages were linked from one guide only.
- New: the sponsor check page now lists the seven official sources it reads, in the same words as the data sources page, and links to the company pages and country guides.
- Changed: the home page lead, description and share text say "no sign-up, no email" and "32 countries".
- Fixed: Cloudflare was rewriting the contact address on every page into a `/cdn-cgi/` link and script that Googlebot cannot use (Google had reported the link as the one "Not found (404)" page). The address is now marked so Cloudflare leaves it as written. `robots.txt` is unchanged.
- Tests: all node, Python and site browser tests pass; no horizontal overflow at 390, 820 and 1366 px; no script errors.
- Release record (no tag for site-only releases): see the commit that carries this entry.

## 2.3.1
Security hardening from the GitHub AI scan of 2.3.0. Permissions unchanged; nothing new leaves the device.
- Fixed (autofill): "Fill from my resume" attaches the resume only to an upload box that shows a resume question the person can read. A hidden box that is merely named "resume" gets nothing (scan alert #51).
- Fixed (autofill): a placeholder that padding squeezes out of sight no longer counts as a question, so it cannot be matched to a saved answer (scan alert #52).
- Fixed (tests): a test-only URL check no longer trips the code scanner (alert #49).
- Dismissed with a written reason: alert #47 (already fixed in an earlier release and covered by a test: a tenant on a shared host such as vercel.app never counts as the employer's own site) and alert #50 (won't fix: only a future-quantum-computer warning about the signing curve; changing it would break the data check on older versions).
- Not changed: data lists, country packs, permissions, look.
- Tests: new case in `tests/resumefill.e2e.py` (fails on 2.3.0, passes on 2.3.1); all node, Python and browser tests pass.

## Website, 18 Dec 2026 (no extension change; the extension stays 2.3.0)
Company sponsor pages, to help people find the free sponsor check through search.
- New: 83 pages "Does [company] sponsor visas?" for well-known employers (including some of the largest US sponsors), plus a list page at /sponsors/. Each page shows, per country, whether the company appears on the official list under the same normalised name, with the source link and build date. Entries are never described as a promise, and the Irish statistics list is not called a sponsor register.
- New: structured data (breadcrumbs) on the 32 country pages and the new pages; the pages are in the sitemap and linked from the sponsorship guide.
- Fixed (phone): table text on the sponsorship guide page was squeezed into narrow columns; tables now keep readable columns and scroll sideways.
- Not changed: the extension, permissions, data lists, privacy policy.
- Release record (no tag for site-only releases): commits 0edffdd (40 pages), 36a1c1b (widened to 83), aea9a0a (Bing verification tag).
- Tests: `tests/test_site_companies.py` (7); full Python suite 69, all node and browser tests pass; page scan of 84 pages at four widths with no broken links.

## 2.3.0
Support, feedback and a new look. Permissions unchanged; nothing new leaves the device; the extension stays free, with no paid unlock.
- New (website): a support page that is easy to use: "Send feedback" (a prefilled bug report and a prefilled email), "Reviews" (links to the store's reviews page; nothing is ever offered in return for a review) and a contact section. There is no payment or donation option; the product stays free.
- New (extension): a small "Feedback and reviews" link at the bottom of the popup opens that page.
- Changed (look): main action buttons use one pastel gradient pill in the popup, the tracker and the website, in light and dark. The eight popup action tiles are colour-coded by purpose (jobs, visas and countries, applying faster, people and writing) with a glossy premium finish. The website stays dark.
- Changed (contact): the site, privacy policy, terms, store listing text and the extension's "Report a mistake" links now show one generic contact address, hello@getlanternhire.com, instead of a personal name, personal profile link and personal email. The page data no longer names a person as author. Every report link (bug report on the support page, "Report a wrong match" in the extension and on the sponsor check, security reports in `SECURITY.md`) now opens an email to that address instead of a GitHub issue, so no GitHub account is needed. The licence file keeps the copyright holder's real name, as copyright law needs one.
- Changed (legal pages): the generic contact wording is applied to the privacy policy and terms (dated 2026-12-17). No payment or donation wording anywhere.
- Not changed: autofill, data lists, permissions, country packs.
- Tests: `tests/test_support_page.py` (12), `tests/release230.e2e.py` (31, real browser, popup and site in light and dark, phone to desktop); the full existing suite still passes.

## 2.2.0
Small trust release from a market review (JobCopilot and other extensions) checked against the code. Permissions unchanged; nothing new leaves the device.
- New (extension): the sponsor result for the UK, Canada and the Netherlands now names the visa routes the employer is listed for (for example Skilled Worker), read from the official list already bundled. Other lists carry no route detail worth showing.
- New (extension): a plain heads-up under Pay when the posted range is very wide (the top is at least twice the bottom). It says only that the range tells little about real pay. No claim of fraud and none about the law.
- New (country packs): on the EU Blue Card route of 11 countries (Austria, Czechia, Germany, Finland, France, Italy, Luxembourg, Malta, Netherlands, Poland, Sweden) a "If you lose your job" line: three months to find a new job if you have held the card under 2 years, six months after 2 years, from the European Commission's EU Blue Card page (page date 1 April 2025, read 14 Nov 2026). The pack validator and the freshness check now cover this block. Spain is left out because its route mixes the Blue Card with a national permit.
- Already in place, so not rebuilt: cover letter template with on-device AI polish, repost history kept on the device, CSV export of saved jobs, and ten scam rules from official consumer-protection pages.
- Not built, with reasons: a salary-threshold check against the permit (the official EU pages carry 2024 figures or point to national pages, so a check would show wrong numbers); saved answers that learn from what you type (needs watching every page you type on); a per-field preview before filling (changes the autofill engine, which needs the owner's approval first).
- Tests: `tests/release220.e2e.py` (8, real browser), `tests/test_job_loss.py` (3), four new range-flag cases in `tests/salary.test.js`. `tests/test_check_facts.py` now allows a pack flagged for review in its freshness check, as the release workflow does (`--allow-review`); the flag itself is still tested separately.

## 2.1.0
Growth release: more ways for people to find Lanternhire and a reason to tell a friend. Built from what the research showed (the store ranks by title, short description, ratings and weekly users; ghost jobs and visa sponsorship are what job seekers search for). Permissions unchanged: still no always-on access to any site, nothing about you sent.
- New (website): a free company sponsor check at `/sponsor-check/`. Type a company, pick a country (UK, US, Canada, Netherlands, Denmark, Finland, Ireland) and see whether it is on the official list. It runs in the visitor's browser with the extension's own matching code (`site/js/sponsor.js` and `normalize.js` are copies, checked by a test), so the website and the extension cannot disagree. The typed name is never sent anywhere; the list file is downloaded from the site. Same wording as the extension for what "listed" means, including that the US list is certified applications (not approved visas) and the Irish data is permit statistics (not a sponsor register).
- New (website): three guides in the project's own words, each with a visible FAQ and matching structured data: how to tell if a job posting is real, does this company sponsor visas (with each list's date, row count and source read from the data), and fill applications from your resume. A guides hub, links from the home page and navigation, a sitemap that lists every page, and share previews (Open Graph and Twitter tags) on every generated page. The home page has structured data for a free Chrome application, with no invented ratings.
- Changed (website security): the site's Content-Security-Policy now allows scripts and requests from the site's own files only (`script-src 'self'; connect-src 'self'`), which the lookup needs. Still no inline scripts, no outside hosts.
- New (extension): after three real job checks, once, a small card asks for a rating (opens the store's reviews page) and offers a "Copy link to share" button. "No thanks" or Rate ends it for good. It never shows on top of the welcome card or on a page that is not a job. Only two counters are kept on the device (`checks`, `askDone`); no job, company or page text.
- Changed (store listing): the extension name is now "Lanternhire: Ghost Job & Visa Sponsor Checker" (45 characters) and the short description leads with "Ghost job checker and visa sponsor lookup", because the title and the short description carry the most weight in store search. The long description opens with the plain question people ask. New text is in `docs/store-listing.md`.
- Already in place and unchanged: follow-up nudges for applied jobs, weekly goal, reminders and the badge count, so no new habit feature was needed there.
- Not added on purpose (same reasons as 2.0.0): page badges on LinkedIn or Indeed lists, community ghost-job reports, page-by-page company pages (they would also put thousands of employer names on the site), and any tracking. No announcements or posts: that is the owner's call.
- Tests: new `tests/test_site_pages.py` (10: one h1, canonical and share tags, no inline scripts, every internal link, sitemap, FAQ data matches the visible text, wording rules, shared lookup code, security policy, list dates), `tests/sitecheck.e2e.py` (30: real browser under the real policy, every one of the seven real lists, capitals and suffixes, regional variants, not-found, no request carries the typed name, phone/tablet/desktop widths) and `tests/growthcard.e2e.py` (17: real extension).

## 2.0.0
The release to upload (1.8.0 and 1.9.0 were never uploaded). Built from what job seekers say is broken in other tools: Workday-style forms that ignore filled values, resume readers that scramble job history, and extensions that ask for access to every site. Permissions unchanged: Lanternhire still runs only when you click it.
- New: after "Fill from my resume" fills a form, the job is added to your tracker as Saved (once; never twice) so you do not log it by hand. Mark it Applied after you submit.
- New: fields are committed the way typing does (focus, value, change, leave). Pages such as Workday keep a value only after the field is left; before, they could report "cannot be empty" after a fill.
- New: dropdown buttons (Workday-style country and degree lists) are filled by opening the list and clicking the one matching option.
- New: dates split into Month and Year boxes under "From" and "To" are filled for work history, and the year for education. The current job's "To" stays empty.
- New: the resume reader understands more layouts: title, then "Company, City, Country", then dates; company and dates first with the title below; "Company - Title (dates)"; and German, French, Spanish, Polish, Italian, Portuguese and Dutch section headings and "heute / présent / actualidad / obecnie / oggi" for a current job. A school without a usual keyword (INSEAD, MIT) is kept when a degree names it.
- Includes everything from 1.8.0 and 1.9.0 (resume profile and review screen, frames, searchable dropdowns, numeric dates, Add rows, plain radio questions listed).
- Not added on purpose: page badges on LinkedIn or Indeed lists (needs access to those sites at all times and cannot be tested from here) and community ghost-job reports (needs a server and collects user data). Both conflict with the product's "runs only on your click, nothing about you sent" promise.
- Tests: `atsforms.e2e.py` (14), `resumefill_popup.e2e.py` (18), `profile.test.js` (34).

## 1.9.0
Hardening of "Fill from my resume" before the first store upload of the 1.8 line (1.8.0 was never uploaded; this is the version to upload). No new permissions; the existing optional site permission is used.
- New: application forms embedded in a frame from a hiring system (Greenhouse, Lever, Ashby, Workable, SmartRecruiters, iCIMS, BambooHR, Jobvite, Breezy, Recruitee, Personio, Teamtailor, Workday) are filled. Chrome asks once to allow that one site, straight from your click; if you say no, nothing in the frame is touched and the result says so. Frames from any other site (ads, chat, tracking) are never touched.
- New: searchable dropdowns (country, degree) are filled by typing a short search and clicking the one option that matches; if more than one option matches or none does, the box is put back as it was.
- Fixed: resumes that write dates as 03/2022, 06.2019, 2018-07, 7/2015 or 01.03.2019 lost jobs or dates; they are now read. Schools written in other languages and short forms (Uni Wien, Politechnika Warszawska, TU Munich) are recognised.
- Fixed: an "Add" button (not only "Add another") under a "Work Experience" or "Education" heading now adds the extra row, as on Workday-style forms.
- Fixed: yes/no questions that are plain radio buttons (for example "legally authorized to work") are now listed under "Left for you"; before, only styled ones were.
- Known, unchanged on purpose: two fields side by side with no gap can be skipped, because the browser cannot tell them apart from a covered field; skipping is the safe side.
- Tests: new `frames.e2e.py` (8), `atsforms.e2e.py` (10), `atsframe.test.js`, and 5 more reader checks in `profile.test.js` (29).

## 1.8.0
New: "Fill from my resume". Permissions and network behaviour unchanged (nothing is sent anywhere; everything stays on the device).
- New: when you save a resume, the extension reads it on your device (rules only, no AI, no network) into a profile: contact details, city and country, work history, education, skills and languages. You review and correct it once ("Review my profile", "Looks right"), and you can delete the profile on its own at any time.
- New: on a job application page, "Fill from my resume" fills the visible empty fields: name, contact, city, country (dropdowns too), current company and title, work history rows (it presses "Add another" when the page has fewer rows than your resume), education rows and degree dropdowns. Dates are filled only when the field shows a format it can follow.
- New: attaches your resume file to the resume upload field, only when you press the button (never to cover-letter, photo or portfolio fields; respects the accepted file types).
- Never filled, always listed for you: work-authorisation and visa questions, diversity and EEO questions, salary, passwords. Never presses Submit. Hidden fields are skipped. Every earlier autofill safety check still applies.
- The result shows what was filled, what was left for you and what could not be matched.
- Deleting your resume also deletes the profile and the saved file.
- Tests: new `profile.test.js` (24 checks), `resumefill.e2e.py` (22 checks) and `resumefill_popup.e2e.py` (16 checks, real extension).

## 1.7.5
Found in the owner's real-Chrome smoke test of 1.7.4 on 13 Dec 2026. Permissions and network behaviour unchanged.
- Fixed: a real Ashby job page (`jobs.ashbyhq.com/company/id`) showed "No job found on this page", because Ashby pages carry no schema.org data and had no page reader. The popup now reads the title, company, location, remote type, application deadline and pay mention from the visible page. It invents no posting date.
- Fixed: a job-board list page that embeds many job records (found on remoteok.com) was read as if it were its first listing. A page with three or more different job records is now treated as a list and reads no job.
- Fixed: "missing words" no longer suggests the company's own name or work-permit words (visa, sponsorship) as words to add to your resume.
- Tests: Ashby page-reader cases in `tests/readers.e2e.py` (including a look-alike host that must not be read).
- Known, not changed: a demo or fictional posting whose page says it is not a real position is still rated like any listed job (page-text disclaimers are not read).

## 1.7.4
Fixes from the GitHub AI Scan of 13 Dec 2026 and from the QA pass. Permissions and network behaviour unchanged.
- Fixed (scan #47): a page on a shared host such as `tenant.vercel.app` or `acme.github.io` could count as that company's own site. The bundled Public Suffix List now includes shared hosts, and a tenant name on them never matches a company. The bundle is larger (about 180 KB).
- Fixed (scan #46): autofill now checks again, right before writing, that the field is still the same kind of field with the same question and is empty, and never writes to a password field, even if the page changed it a moment earlier.
- Fixed (scan #48): a saved answer is matched on a field's placeholder only when the placeholder is really visible (not transparent, tiny, hidden or pushed off).
- Fixed: the resume file chooser had no accessible name for screen readers.
- Fixed: "Compare countries" button had no icon (it showed as a solid square).
- Site: footer and header links have a larger tap area on phones (layout unchanged).
- Tests: new `autofill_recheck.e2e.py`, `test_manifest_security.py` (permissions, CSP, no remote code, sender checks, licences), shared-host domain cases, and `final_validation.e2e.py` (the packaged zip, 17 checks).

## 1.7.3
Security fix found in review of 1.7.2.
- Fixed: the company-website check accepted look-alike addresses such as `acme.com.evil` and `acme.evil` as the company's own, which could turn a link on an untrusted page into high-confidence evidence. Domains are now read with the browser's URL parser and the Public Suffix List (bundled, ICANN section, `extension/vendor/psl.min.js`). A site counts as the company's only when its registered domain name equals the company name; unlisted endings, malformed names, IP addresses, other companies' subdomains and hosting platforms (acme.github.io) never count.
- A job page hosted on Greenhouse, Lever or Ashby no longer counts as proof that the board belongs to the company. Result: low confidence ("job is listed there, owner not confirmed"), or medium when a Greenhouse board's published name matches. The job being missing from that board is still treated as a real sign it was taken down. Only a registered domain named like the company that links to the board gives high confidence ("Looks active").
- New label for low-confidence listings: "Listed on its hiring board \u2014 company not confirmed". Unchanged: recent but unverified wording, old jobs never counted against, explicit end dates, resume checklist wording.
- Permissions and network behaviour unchanged. New file `tools/build_psl.sh` rebuilds the list (about twice a year).

## 1.7.2
Accuracy and transparency. The aim is more honest results, not more positive ones.
- "Looks active" now needs evidence about the company's hiring page. A recent posting date alone shows "Recently posted \u2014 verification incomplete". Other levels are kept apart: listed on a board that only matches the company name, verified listing, end date passed, missing from the company's own page.
- The hiring-page check reports how it knows (the page is on the board, the company's own website links to the board, or only a Greenhouse board name that matches) and how confident that is. A name match is shown as "not proof of ownership", and its absence is not held against the job. Boards linked from the job page itself are read from the page (no extra requests, no crawling). A link on a job-listing site never counts.
- A job is still never penalised for being old.
- Resume checklist: tips are now "Ideas to consider" with a note that they are habits, not rules, and that nothing untrue should be added.
- Privacy: the code was compared with the privacy policy and store declarations. Four wording differences are listed in `docs/SECURITY-PRIVACY-REPORT.md` section 8 for the owner to decide. No public text was changed.
- Permissions, network behaviour and signed-data checks unchanged.

## 1.7.1
From the outside code review. Accuracy over aggressive scoring.
- A job is only reported as found on the company's own hiring page when the board is shown to belong to that company: the page itself is on that board, or a Greenhouse board's published name equals the company. A matching title on a board guessed from the company name (Greenhouse, Lever or Ashby) is now "could not confirm". Greenhouse "embed" links are read correctly.
- A job's age is information only. Old postings are no longer labelled "Likely stale" or counted against the job. "Likely stale" now needs an end date that has passed, or a verified absence from the company's own board. The wording says it is evidence, not proof.
- Resume checklist: result labels no longer say Strong or Weak ("Most / Many / Some / Few items covered"). The note says it is a heuristic checklist and many good resumes skip some items. Tips say "consider" instead of "add".
- Keyboard focus outline now shows on every page, not only the popup.
- Permissions, network behaviour and signed-data checks unchanged. Privacy review written in `docs/SECURITY-PRIVACY-REPORT.md`.

## 1.7.0
Quality and honesty release (2.0 brief).
- A guessed company hiring page no longer says a job is missing from the company's own page. If the page may belong to another company the result is "could not confirm", and the other job boards are still checked. Only a confirmed own board can show a real absence, and the score ignores unconfirmed ones.
- Faster sponsor check: only the list for the job's country is loaded (all lists together, at once, when the country is unknown). A company listed in one country is no longer shown for a job in a country that has no list.
- Wording: "Resume clarity checklist" (not rating), "High / Some / Low keyword overlap" (not strong/weak match), with a plain note that it is not a hiring prediction. The footer now says what stays on the device and that the job-board check looks up the company name.
- New: "Erase all my saved data" (with confirmation), a short first-run welcome, and "Report by email" next to "Report a wrong match".
- Required checks on every change (JavaScript tests, Python tests, pack validation, fact freshness, package integrity); a release is only tagged when they pass. Weekly pack check no longer hides failures.
- Permissions unchanged.

## 1.6.6
Found by testing SmartRecruiters and Workday job pages.
- SmartRecruiters job pages (which publish the job as page attributes rather than a script block) are now read: title, company, place, remote, dates, type and description. Before, they showed "No job found".
- Workday job pages were checked (about 16 real postings) and already read correctly.
- Test added for the new reader.

## 1.6.5
Found by reading about 500 more real postings (Greenhouse and Lever company boards).
- Greenhouse pages that carry a placeholder page title no longer lose the company name; it is now taken from the page logo text, then from the board address. Sponsor lookup needs the company.
- Country from the place text is much more complete: US states by name, Canadian provinces, more countries, "- Remote", "or Remote" and "US" endings, and about 100 large cities that almost always mean one country. A text that points to two countries, or to none, stays blank.
- Tests added for both.

## 1.6.4
Fixes for the three findings of the GitHub AI scan on 1.6.3.
- Fill now ignores a label whose text is almost the same colour as its background, sits inside a clipped box, or has another element on top of it. Labels on gradients or images are also not used (the field can still be filled from its placeholder, name or autocomplete hint).
- A field marked as a phone number but labelled "Email" (or the reverse) is left empty.
- Data updates run one at a time, and the stored version is re-checked before saving, so an older signed update can never overwrite a newer one.
- Tests added; an older autofill test that cleared fields before checking them now checks them properly.

## 1.6.3
- Personio career pages (company.jobs.personio.de / .com) can now be read: title, company, place and description. They publish no standard job data, so they showed "No job found" before. The posting date is not shown on these pages, so the age check says it cannot verify.
- Recruitee career pages (company.recruitee.com) can now be read: title, company and description. Place and date are not published on the page, so they stay blank.
- Tests added for both.

## 1.6.2
Found by reading real job pages across Greenhouse, Lever, Teamtailor, LinkedIn and Indeed.
- When a job page gives only a place ("Foster City, CA", "Toronto, ON", "Berlin, Germany") and no country, the extension now works out the country from the place text, so sponsor lists and document guides open on the right country. If the text points to no country or to more than one, it stays blank.
- Titles and company names with "&amp;" shown as text (published that way by some boards) now read correctly.
- Tests added for both.

## 1.6.1
- Found by testing 295 live job postings in a real browser. LinkedIn's search-results layout now reads the job's own title instead of your search words. Indeed's current job page layout now reads company, location and description correctly (it used to pick an unrelated company link and the whole page), and an Indeed search page with no job open is no longer read as a job.

## 1.6.0
- Autofill has one final check that does not depend on how a page is styled: each field is brought into view, and is filled only if the browser reports it as really visible and a click on any of five points of it would land on the field itself. Hidden, covered, clipped, masked or off-screen fields are never written to. The page is put back where it was scrolled.

## 1.5 (store versions 1.5.1 to 1.5.10: one package that covers every 1.5 change)
- The optional daily page check refuses local, private and look-alike local addresses (including names ending in a dot), never follows redirects, never fetches links from an imported file, reads pages in a way a hostile page cannot stall, and has time and size limits.
- Data updates have size and time limits on every download, and signed data older than 90 days is refused. The site re-publishes its data every week.
- "Keep filling" reads your saved details fresh at each step and checks again that the page is still the site you approved.
- Autofill fills only fields you can actually see, and asks the browser itself which fields on screen are really visible: it skips fields that are hidden (including when several containers each fade or mask them, or a click-through layer covers them), clipped, covered, fully transparent, masked, off to the side of the page, outside the screen or hidden with a CSS filter.
- Saved answers are matched only to the question you can see (the visible label, else the placeholder; a hidden label is ignored), and "Fill my details" refuses if the tab moved to another site while it was working.
- Reading a resume or a job post can no longer be slowed down by hostile text (long runs of letters, digits, dots or slashes), and autofill ignores labels hidden inside faded containers and fields whose visible label contradicts what they take (email versus phone).
- A resume file is only accepted when its parts sit exactly where every reader expects them; autofill sets all values before telling the page anything and ignores labels that sit off screen; the job-post reader caps and bounds how it cleans a long description.
- Autofill reads a label only from the words a person can see, and the resume tailoring tool no longer slows down on long runs of dots or slashes.
- Autofill needs a real, visible part of a field, never matches saved answers on hidden aria-labels, and the scam checker is bounded on long text.
- A job page can no longer fill the extension's storage with one very long job id.
- A resume file (DOCX) that would unpack to an unreasonable size is refused before it is opened (it is checked by actually unpacking it into a counter, whatever sizes the file claims).

## 1.4.0
- Greenhouse job pages that show no date now get their posting age from Greenhouse's own published date, so old postings are flagged.
- Autofill fills only fields you can see.
- The optional daily page check has a time limit and a size limit.
- An older signed data copy can no longer be replayed on a fresh install.
- Finland certified-employer list added (loaded from the official Migri page).

## 1.3.0
- Live data updates are now signed. The extension uses downloaded data only if its signature is valid, every file matches its recorded fingerprint, and the data is not older than what it already accepted. Otherwise it keeps the data it already has.
- Site: the header fits on two tidy lines on phones, the footer shows Support, Terms and Data sources on every page, and long links no longer widen the page.
- Tests, build and deploy checks tightened (all tests must pass before the site deploys).

## 1.2.0
- Live data updates, evidence record, visa and document checks (first public release).
