# Lanternhire: Chrome Web Store listing

## Name (comes from `extension/manifest.json`, 45 characters)
Lanternhire: Ghost Job & Visa Sponsor Checker

## Short description (max 132 characters; also the manifest description)
Free ghost job checker and visa sponsor lookup. See if a job is real, how old it is and which documents you need. No sign-up.

## Category
Productivity (alternative: Workflow & Planning)

## Single purpose
Lanternhire helps job seekers evaluate a job posting they are viewing (legitimacy, age, visa sponsorship history, required documents) and track the jobs they apply to.

## Long description
Lanternhire is free, needs no sign-up. An email address is asked only if you choose the optional job alerts on the website. It helps you review a job posting before you apply. It shows possible scam and ghost-job warning signs, the posting age where the job board publishes it, whether the company appears on public visa sponsor lists, and which documents official pages list. It runs on your device.

It also includes work-permit guides with links to official government pages, an application tracker and a form filler.

The extension has five tabs: This job, Resume, My jobs, Sponsors and Settings.

On a job posting, click Lanternhire to see the advice first, then one line per check that opens to show the evidence:
- Does it look real? Scam and ghost-job warning signs in plain words, and whether the job is listed on a hiring board. It is a hint, not proof, and the result shows how sure it is.
- How old is it? Posted date and age where the job board publishes it.
- Has this company sponsored work visas before? Checked against public government sponsor lists.
- Does the posting say it won't sponsor? Flags "no sponsorship" wording.
- What documents will you need? Country checklists with links to official government pages.
- Permit finder: pick a country and see work-permit routes, documents, processing times and official links.
- Hiring pattern: how many roles the employer's public job page lists and how long they have been up.
- Visa salary check: for supported countries, see whether the pay shown reaches the published visa figure, with government fees and the official link.
- Say it once: type or speak several job-search tasks and get one report. It asks before closing a saved job and never applies or sends anything for you.
- Resume clarity checklist (layout and wording habits, not a prediction of interviews) and the skills in each job that are or are not in your resume.
- What to expect: lines of an ad that repeat in the same employer's similar openings (Greenhouse, Lever, Ashby). Not a prediction of interview questions.
- Resume tab: the skills it recognises in a posting, sorted into required, preferred and also mentioned, from the posting's own wording.
- Sponsors tab: look up any company in an official sponsor list without opening a job page.
- Apply first: your saved jobs sorted by deal-breakers, such as no sponsorship or warning signs.
- Roles to try: other job titles your resume fits. These are ideas, not promises.
- Track your applications in one place, see how long you have been waiting, with follow-up drafts for quiet ones.
- For job ads in Ontario, Canada: notes when expected pay or vacancy status is missing from the ad.
- Screens in English, Arabic, Bengali, Chinese, Dutch, French, German, Hindi, Japanese, Portuguese and Spanish, following your browser language. Country information stays in English.
- Fill from my resume: save your resume once, check the profile Lanternhire reads from it, then one click fills the visible fields of an application form (contact details, city and country, work history, education) and attaches your resume file when you press the button. Work-authorisation, visa, diversity and salary questions, passwords and the submit button are never touched; they are listed for you. Everything stays on your device. The job is added to your tracker for you. Works on forms embedded from common hiring systems (you allow that one site when asked) and on searchable dropdowns.
- Also on the web at getlanternhire.com: a company sponsor check against official lists, a visa salary and fee check, a start date planner, a recruiter message check, newly listed sponsors, optional weekly job alerts by email, short guides, and work-permit pages for 29 countries, each fact with its official link.
- Privacy: Lanternhire is designed to run only when you click it, without always-on access to the sites you visit. See the privacy policy for what is stored and what is not.
- Fill my details: one click fills your name, email, phone, links and your saved answers into an application form.
- Saved answers library, weekly goals and key-word match in the tracker, CSV import and export of saved jobs.
- Changes since you saved: when its data is updated, Lanternhire repeats the sponsor-list and country checks on your saved jobs and lists what is different.
- A dated record for each saved job that you can download as a text note.
- Stays current: sponsor lists and country information update automatically from the Lanternhire website, without an account. You can turn it off.
- Document checklist: tick off the documents an official page lists for a route, with your own dates, plus the official steps in plain words. It only repeats what the government page says.
- Compare countries: work-permit routes, processing times and official links side by side.
- Optional on-device AI help (letter polish, posting summary) when your browser offers a built-in model. It runs on the browser's own model.

Your saved information is kept on your device. See the privacy policy for details.

Questions or feedback: hello@getlanternhire.com.

Guidance only, not legal advice. Always confirm on the official source.

## Permission justifications
<!-- KEEP IN SYNC with extension/manifest.json -->
- activeTab: read the job posting the user is on, only after they click the extension.
- scripting: run the page reader on that tab after the click.
- storage: keep settings, tracked jobs, saved answers and history on the device.
- alarms: local reminders, the periodic refresh of public reference data, and checks of pages the user chose to watch; no personal data is sent.
- Host permissions (boards-api.greenhouse.io, api.lever.co, api.ashbyhq.com): fetch public job listing details (e.g. posted date) for the job being checked. Workable's public jobs feed (apply.workable.com) is also read for the same check; it needs no permission.
- Optional host permission (https://*/*): requested only when the user turns on a feature that needs it: filling more pages on one site, filling an application form that a company page embeds from a hiring system (Greenhouse, Lever and similar; asked for that one site), or watching saved job pages. Can be declined or removed.
- Remote code: none. All code ships in the package.

## Data use disclosures (Web Store form)
- Data types ticked in the dashboard (checked from the Privacy tab, 13 Dec 2026): Personally identifiable information only (the name, email and phone the user saves for Fill; kept on the device). All other types unticked. The three certifications are ticked: no sale or transfer to third parties outside approved uses, no use unrelated to the single purpose, no use for creditworthiness or lending.
- Privacy policy URL: https://getlanternhire.com/privacy-policy (hosted free on Cloudflare Pages from the site/ folder)

## Screenshots checklist (1280x800 or 640x400, up to 5)
- [x] 3.0 layout: `store-job-1280x800.png` and `store-resume-1280x800.png` remade 24 Dec 2026
- [x] Popup on a job page (1.7.3 wording) and Resume clarity checklist: drafted 13 Dec 2026 as `store-job-1280x800.png` and `store-resume-1280x800.png`, sent to the owner to upload
- [ ] Sponsorship history result
- [ ] Document checklist for a country
- [ ] Permit finder page with results
- [ ] Tracker page
- [x] Small promo tile 440x280
- [x] Icon 128x128 present in package

## Edge Add-ons and Firefox Add-ons (ready to submit when the owner decides)
Same name, descriptions, screenshots and single purpose as above; only the browser name changes where it appears. No announcement until the owner says so.

### Edge (Microsoft Partner Center)
- Upload `dist/lanternhire-chrome-<version>.zip` unchanged (Edge runs Chrome extensions). Category: Productivity. Privacy policy: the same page as Chrome.
- Notes for certification: permissions are unchanged from the Chrome listing; the broad site permission is optional and asked per site.

### Firefox (addons.mozilla.org)
- Upload `dist/lanternhire-firefox-<version>.zip`. It declares add-on ID `lanternhire@getlanternhire.com`, minimum Firefox 128 and "no data collected".
- Summary (max 250 characters): Check if a job looks real, how old it is, whether the company sponsors visas, and what documents you need. Private: everything runs on your device.
- Reviewer notes: the files `vendor/pdf.min.mjs`, `vendor/pdf.worker.min.mjs` (PDF.js) and `vendor/mammoth.browser.min.js` (Mammoth) are the unmodified official releases, used only to read a resume you choose on your device. The linter's "eval" warnings come from these libraries. The data file `data/sponsors_uk.json` is too large for the linter to parse; it is plain JSON.
- Checked 13 Dec 2026 with Mozilla's `web-ext lint`: 0 real errors; the only warnings are the library notes above and the version note on the data-collection key (older Firefox versions ignore it). Not yet run in a real Firefox window.
