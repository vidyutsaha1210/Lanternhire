# Lanternhire 2.0: screen-by-screen proposal (for approval, nothing built)

Current screens: `docs/screenshots/` (1 resume rating, 2 job check, 3 quick copy, 4 permit finder, 5 saved jobs). Rendered "proposed" screenshots are produced from a scratch build after the owner picks which items below to go ahead with. Nothing here is in the code yet.

| # | Screen | Today | Proposed | Why |
|---|---|---|---|---|
| 1 | Resume screen | Title "Your resume rating", big "NN / 100" | Title "Resume clarity checklist". Same number, shown as "NN / 100 checklist points". Note under it: "This checks layout and wording. It does not predict whether you get the job." | A rating sounds like a verdict. It only measures clarity. |
| 2 | Job check, fit card | "Strong match / Partial match / Weak match (NN% of key words)" | "High keyword overlap / Some keyword overlap / Low keyword overlap (NN% of the job's key words appear in your resume)". Small line: "Overlap of words only. It is not a hiring prediction." | "Strong match" over-promises. Counts words only. |
| 3 | Job check, advice line | "Your resume covers most of what the job asks for." | "Many of the job's key words appear in your resume." Never suggests adding a skill the user does not have. | Same reason. |
| 4 | Job check, uncertain board result | Not shown before 1.7.0 (it said "not on the company's own page") | New wording when a hiring page with a similar name is found but may belong to another company: "Could not confirm. A hiring page with a similar name was found, but it may belong to another company." Shown as unknown, not as a warning. | Fixes the false negative (already fixed in the logic, the text is what the user sees). |
| 5 | Settings / Tracker | Only "Delete my resume" | Add "Erase all my saved data" with a confirmation. | There is no way today to clear everything in one step. |
| 6 | Mistake report | Opens a GitHub "new issue" page (needs a GitHub account) | Add a second choice: "Copy a report to send by email" (the text is built on the device, nothing is sent). Needs a contact email from the owner. | Ordinary users do not have GitHub. |
| 7 | First-run welcome | None | One short screen: what it checks, what it does not (no proof of sponsorship, no guarantee). Skippable. | Sets honest expectations. |
| 8 | Store text, site pages | Current | Rewrite only to match 1-3, no promises of proof or guaranteed sponsorship, no tracking, no pricing. Screenshots re-taken after the build. | Messaging must match the product. |

Not proposed: any change to the autofill behaviour, any new permission, any analytics, any paid service.
Public wording (privacy policy, store text, site) stays under the standing rule: only name, contact and LinkedIn, no location, privacy policy generic.
