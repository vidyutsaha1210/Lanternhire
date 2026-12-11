# Lanternhire: Chrome Web Store listing

## Name
Lanternhire

## Short description (max 132 characters)
Check if a job looks real, how old it is, whether the company sponsors visas, and what documents you need. Private, on-device.

## Category
Productivity (alternative: Workflow & Planning)

## Single purpose
Lanternhire helps job seekers evaluate a job posting they are viewing (legitimacy, age, visa sponsorship history, required documents) and track the jobs they apply to.

## Long description
Lanternhire tells you what a job page does not.

On a job posting, click Lanternhire to see:
- Does it look real? Scam and ghost-job warning signs, in plain words.
- How old is it? Posted date and age where the job board publishes it.
- Has this company sponsored work visas before? Checked against public government sponsor lists.
- Does the posting say it won't sponsor? Flags "no sponsorship" wording.
- What documents will you need? Country checklists with links to official government pages.
- Permit finder: pick a country and see work-permit routes, documents, processing times and official links.
- How well does your resume fit? Rule-based match against the job.
- Track your applications in one place.
- Fill my details: one click fills your name, email, phone, links and your saved answers into an application form. Passwords, uploads and the submit button are never touched.
- Saved answers library, weekly goals and key-word match in the tracker, CSV import and export of saved jobs.
- Changes since you saved: when its data is updated, Lanternhire repeats the sponsor-list and country checks on your saved jobs and lists what is different.
- A dated record for each saved job that you can download as a text note.
- Stays current: sponsor lists and country information update automatically from the Lanternhire website, with no account and nothing about you sent. You can turn it off.
- Document checklist: tick off the documents an official page lists for a route, with your own dates, plus the official steps in plain words. It only repeats what the government page says.
- Compare countries: work-permit routes, processing times and official links side by side.
- Optional on-device AI help (letter polish, posting summary) when Chrome offers its built-in model. Nothing is uploaded.

Private by design: your information stays on your device. No account, no analytics, nothing about you uploaded. Free.

Free guidance, not legal advice. Always confirm on the official source.

## Permission justifications
<!-- KEEP IN SYNC with extension/manifest.json -->
- activeTab: read the job posting the user is on, only after they click the extension.
- scripting: run the page reader on that tab after the click.
- storage: keep settings, tracked jobs, saved answers and history on the device.
- alarms: local housekeeping and reminders; no data leaves the device.
- Host permissions (boards-api.greenhouse.io, api.lever.co, api.ashbyhq.com): fetch public job listing details (e.g. posted date) for the job being checked.
- Optional host permission (https://*/*): requested only when the user checks a job on another site; can be declined or revoked.
- Remote code: none. All code ships in the package.

## Data use disclosures (Web Store form)
- Collects user data: No. Sells/transfers data: No. Uses data for unrelated purposes: No. Used for creditworthiness or lending: No.
- Privacy policy URL: https://getlanternhire.com/privacy-policy (hosted free on Cloudflare Pages from the site/ folder)

## Screenshots checklist (1280x800 or 640x400, up to 5)
- [ ] Popup on a job page showing the score and warnings
- [ ] Sponsorship history result
- [ ] Document checklist for a country
- [ ] Permit finder page with results
- [ ] Tracker page
- [x] Small promo tile 440x280
- [x] Icon 128x128 present in package
