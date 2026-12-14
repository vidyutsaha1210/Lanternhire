# Lanternhire 1.8: "Fill from my resume" (for approval, nothing built)

Asked by the owner on 14 Dec 2026: a user uploads a resume once and every required field of a company application form is filled from it, so the user types nothing.
Screens (dark and light) are in `docs/screenshots/proposal-1.8/`: 1 job screen with the new button, 2 review-your-profile screen, 3 result after filling.

## What changes for the user
| # | Screen | Today | Proposed |
|---|---|---|---|
| 1 | Job screen | "Fill my details" fills name, email, phone, links and saved answers. | A new card "Fill from my resume" with one button and a "Review profile" link. |
| 2 | Review profile (new) | Resume screen only rates structure. | The resume is read on the device into name, contact, city and country, work history, education, skills and languages. The user corrects anything, then taps "Looks right". "Delete this profile" is on the same screen. |
| 3 | Result (new) | A one-line count. | List of what was filled, what was left for the user and what could not be matched. |

## Rules
- Everything stays on the device. No new permission, no analytics, no paid service.
- The user always presses Submit. Passwords and the Submit button are never touched.
- Never auto-filled: work authorisation, visa sponsorship, diversity and equal-opportunity questions, salary expectation. They stay manual or come only from answers the user saved.
- Only visible fields are filled, with every existing autofill safety check kept.
- Repeating sections (work history, education) are filled by adding rows; dropdowns such as country and degree are matched by their visible text.
- Resume file attach: only on the user's own click of the button, only into a file box the user can see.
- Resume reading is rules-based and imperfect, so the review screen is a required step before the first fill.
- Systems covered first: Greenhouse, Lever, Ashby. Workday, SmartRecruiters and iCIMS follow later.

## Build plan (one release, after approval)
Resume reader (jobs, schools, skills) with tests on varied layouts; review screen; autofill for dropdowns, repeating sections and file box; full regression, security and screenshot comparison; permission and store-policy recheck; store text update; then one release.
