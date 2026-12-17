# Lanternhire roadmap and decisions

Owner decisions, 10 Dec 2026, from the competitor comparison (ghost-job checkers, Teal, Simplify, Jobscan, H-1B and UK/NL sponsor tools).

## Principles
- Trust is the premium feature: official sources only, every number real, private by design (everything runs on the user's device).
- Zero running cost: no server, no paid AI.
- Global and every sector: no tech-only assumptions.
- Stay small on permissions so store review stays easy.

## Decided: build in version 1.1
Build on a branch. Release only after the store approves 1.0, because a new upload restarts the review. New screens need the owner's screenshot approval first.
1. Saved answers library (stored on the device) plus multi-page autofill.
2. Tracker goals, notes and a match rate on each saved job.
3. USCIS history in the US sponsor data, only if the public file can be fetched.
4. Sector check: resume tips and job fit tested on non-tech jobs.
5. European employer lists, from official public sources only (findings 10 Dec 2026): Finland (Migri list of certified employers, updated weekly), Denmark (SIRI list of Fast-Track certified companies; a separate certification scheme starts 1 Jan 2027, check whether it gets its own list), Ireland (Department of Enterprise yearly spreadsheet "Permits issued to companies"; this shows companies that were issued permits, not a sponsor register, so the wording must say that). Sweden is not possible: its certification process was discontinued on 15 Dec 2023. Norway, Poland, Germany and the rest: no official employer list found yet; research each one and add only where one exists. Wording must match what each list really means.
6. Optional on-device AI assist (see AI section below), only where the user's Chrome supports it.

## Decided: leave out
- 0-100 scores: they would be invented numbers.
- Crowd-sourced reports and company response rates: need a server and many users.
- AI-written answers and auto-apply: need paid AI or a server.
- Badges on LinkedIn/Indeed search lists: need broad site permissions, which risks store review. Revisit after approval.
- LinkedIn list filters (hide promoted or viewed): off-purpose.

## Later, after 1.1 (ordered by reach for the cost)
1. More browsers: publish the same package to Microsoft Edge Add-ons and Firefox Add-ons (both free).
2. Languages: translate the popup (Spanish, German, French, Portuguese, Hindi first) using Chrome's built-in locale files.
3. More countries' sponsor lists and permit packs, one at a time, only from official public lists (New Zealand and Australia first).
4. Read more job sites and application systems (Workday, SmartRecruiters, iCIMS) for job details and autofill.
5. Export and import of saved jobs (CSV), so users own their data.
6. Follow-up reminders on saved jobs, using the alarms permission already declared.
7. Accessibility check: keyboard use, screen reader labels, contrast, both themes.
8. Website pages per country (permit and sponsorship guides built from the official packs) for free organic traffic.
9. Support and terms pages on the website.
10. Permission and store-policy recheck before each release.

## Monetising later (not now)
- Everything above stays free.
- A paid layer could cover only what costs real money to run: AI answers, cloud sync across devices, bulk tools.
- It needs a server, payments and a terms and privacy update first, and the store account would change from non-trader to trader.
- Wait until there are real users. Keep it separate from the owner's other products.

## AI (decided 10 Dec 2026)
Use Chrome's built-in on-device model (Gemini Nano). It is free, needs no server and no key, and nothing leaves the device, so the privacy promise stays true.
- Where: drafting answers to application questions from the user's saved answers, polishing the cover letter draft, rewriting resume bullets, and a plain-language summary of a posting.
- Where NOT: verdicts, sponsorship, permits, document lists or any number. Those stay rule-based from official sources, because a language model can invent facts.
- Every AI output is labelled as a draft for the user to check, and the feature is off unless the user's Chrome supports it. Everything works without it.
- Limits: desktop Chrome only; needs about 22 GB free disk and either a GPU with more than 4 GB VRAM or 16 GB RAM with 4 or more CPU cores; model download on first use; input languages limited to English, Spanish, Japanese (German and French from Chrome 149).
- Before building: check the current Chrome docs for whether extensions need a manifest permission for it, and keep the store privacy answers truthful.
- Later, with real users: an optional paid cloud AI layer (see Monetising). A bring-your-own-key option is NOT planned, because it sends data off the device and changes the privacy promise.

## Coverage model: every country, the user decides (decided 10 Dec 2026)
Goal: a result for every country, built only from facts. Each country is given a data level, shown plainly in the popup, so the user knows how much evidence there is and decides for themselves:
- Level A, official employer list: we match the company (US, UK, Canada, Netherlands, Finland, Denmark, and others where a list exists).
- Level B, official permit statistics by company: we say "was issued permits" and never "sponsors" (for example Ireland).
- Level C, no public employer list: we show the official route, documents, processing time and links, plus the posting's own wording (flags "no sponsorship" text) and say plainly that no list exists.
- Level D, no permit needed for the user's own citizenship (for example EU free movement): shown as such.
Waves: EU/EEA and the main destinations first, then the rest, region by region. Each country is added only from official sources, and a country is never shown as Level A without a real list.

## Keeping facts right all the time (decided 10 Dec 2026)
Already running: weekly check of every official page behind each country pack (flags changes and unreadable pages, opens an issue, never edits facts by itself); daily data refresh; a "may be out of date" banner after 30 days unreviewed; quarterly full re-read; a "report a mistake" link on each result.
To add:
1. Every employer list and every fact gets a visible "source and last checked" date in the popup (the source line already exists; extend it to show the date the list itself was published).
2. A freshness check on each employer list: compare its publication date and size with the last run; flag a list that has not updated when it should (for example Finland weekly, UK daily, Netherlands monthly) or that shrank suddenly.
3. A facts register (one file per country): every fact with its official source, the date checked, who or what checked it, and its status (verified, needs recheck, unverifiable). Unverifiable facts are removed, not guessed.
4. Automatic tests that fail a release if a fact has no source, a source link is dead, a number has no unit, or a list is older than its allowed age.
5. A monthly summary issue listing everything flagged, so nothing sits unnoticed.
6. Pages blocked by a bot check are never bypassed; they stay marked "unverifiable" until an official file or page can be read.
Free automation uses GitHub Actions. Free minutes are capped on a private repo, so when the repo goes public after the store launch, move the checks there.

## Standing notes (moved off the checklist 13 Dec 2026, they are facts, not tasks)
- AI Scan for pull requests, Scan for AI applications, agentic autofix and Copilot code review stay off. GitHub shows 45 AI Scan alerts, all fixed or dismissed with the owner's yes (0 open). The next scan runs once, after the next feature release.
- Monthly Dependabot pull requests for the pinned workflow versions: `status` checks for open ones and merges them once the tests pass.
- Lists loaded by hand because the sources block the bot: Finland (68 employers, checked 13 Dec 2026, unchanged; re-read in the browser pane on each weekly pack check), US (FY2026 file, 22,452 employers, 11 Dec 2026; refreshed with each DOL quarterly file), Denmark (991 companies, 11 Dec 2026).
- Pack gaps: US H-1B/L-1/O-1 processing times, Portugal, Saudi Arabia and South Korea E-7 have only third-party figures, so they stay empty until an official figure exists. The Qatar pack keeps shipping (owner decision).
- Waiting on outside events, not tasks: Safari (a separate Mac app needing a Mac, Xcode and a paid Apple developer account; waits for real users); an official downloadable employer list for New Zealand, Australia, Norway, Poland, Germany (none exists today, so they stay Level C); an iCIMS detail reader (only if the layout stays stable). The per-release permission and store-policy recheck, the paid layer waiting for real usage, and no announcements until the owner says so are rules in `CLAUDE.md`.
