# Lanternhire roadmap and decisions

Owner decisions, 10 Dec 2026, from the competitor comparison (ghost-job checkers, Teal, Simplify, Jobscan, H-1B and UK/NL sponsor tools).

## Principles
- Trust is the premium feature: official sources only, every number real, private by design (everything runs on the user's device).
- Zero running cost: no server, no paid AI.
- Global and every sector: no tech-only assumptions.
- Stay small on permissions so store review stays easy.

## Decided: build in version 1.1
Build on a branch. Release only after the store approves 1.0, because a new upload restarts the review. New screens need Vidyut's screenshot approval first.
1. Saved answers library (stored on the device) plus multi-page autofill.
2. Tracker goals, notes and a match rate on each saved job.
3. USCIS history in the US sponsor data, only if the public file can be fetched.
4. Sector check: resume tips and job fit tested on non-tech jobs.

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
- Wait until there are real users. Keep it separate from Vidyut's other products.
