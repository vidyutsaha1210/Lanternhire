# Test guide for 8 Dec (about 20 minutes, Chrome on your laptop)

## Set up
1. Unzip `lanternhire-extension.zip`.
2. In Chrome open `chrome://extensions`, switch on **Developer mode** (top right), click **Load unpacked** and pick the `extension` folder.
3. Click the puzzle-piece icon and pin **Lanternhire**.

## Try it
1. Click the button on any page. It asks for your resume first. Upload your real resume (PDF or DOCX) or paste the text.
   - Look at the rating and the tips. Do they feel fair and useful?
2. Open real job pages and click the button on each. Try at least one of each:
   - a job on a company's own site or a Greenhouse, Lever or Ashby page (the "is it on the company page" check works best here)
   - a job on a big job site (LinkedIn, Indeed, Glassdoor, others). Some sites do not publish the details the check needs. Note which ones work.
   - an old job you know is closed
   - a job in your own field, and one far outside it
3. Tick "I need visa sponsorship" and check the answer changes.
4. Open a visa document list and click the "source" links.

## What to tell me
- Pages where it said "No job found" but there was a job.
- Any verdict that felt wrong, and why (page address helps).
- Anything confusing or too long.
- Whether the "Worth applying" answer felt honest.

## Known limits today
- Sponsor lists: UK, Canada and Netherlands are built by the daily GitHub job. The US list is not built yet (the Department of Labor site refused the automated download). The extension shows "not loaded yet" for the US.
- The "company's own hiring page" check covers Greenhouse, Lever and Ashby only.
- The match score compares words, not skill, and cannot tell you your chance of being hired.
- Chrome only. Wording clues and scores are guides, not promises.

## Also test these new things
- "Permit finder" button in the popup: pick a country, check routes, documents, times and the links.
- "Tips to tailor your resume" card: are the suggestions sensible? Nothing should claim experience you don't have.
- "Quick copy": enter your details once, then copy name, email, links.
- A sponsor match on a similar name shows a caution; "Report a wrong match" opens a GitHub issue page (the repo is private, so only you can see it).
- My saved jobs page: set a job to "applied" and check the follow-up section; add a saved search and open its job-board links.
- Country packs: 32 countries; pick any and open the source links.
- "Find people": opens LinkedIn and web searches for recruiters and hiring managers at the company. Nothing is collected or sent.
- "Cover letter draft": a plain template from your Quick copy details and the skills your resume really shares with the job. Replace every [bracket] before using it.
- "Fill my details": open a real application form, click it, and check that name, email, phone and links fill in. Passwords, file uploads, company fields and the submit button must stay untouched.
