# Test guide for 8 Dec (about 20 minutes, Chrome on your laptop)

## Set up
1. Unzip `joyvia-extension.zip`.
2. In Chrome open `chrome://extensions`, switch on **Developer mode** (top right), click **Load unpacked** and pick the `extension` folder.
3. Click the puzzle-piece icon and pin **Joyvia**.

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
- The official sponsor lists (US, UK, Canada) show "not loaded yet" until the daily GitHub job runs. See `tools/` and `.github/workflows/refresh-data.yml`. Their download addresses and column names are not yet tested against the real files, so that is the first thing to check.
- The "company's own hiring page" check covers Greenhouse, Lever and Ashby only.
- The match score compares words, not skill, and cannot tell you your chance of being hired.
- Document lists cover the US, UK and Canada only, and the US list is thinner because some official pages could not be read.
- Chrome only. Daily alerts are not built yet.

## New in this build (check on 8 Dec)
- "Save this job" and "My saved jobs" (job list with notes, follow-up dates, CSV export). Daily live-check is off until you switch it on in the saved-jobs page.
- Pay line, scam warning signs, hiring-system name (by web address only).
- Sponsorship wording in the job text ("no sponsorship", "must be authorised to work"). Wording clues only.
- "Copy missing words" under the match card.
- Not built yet: company-name variants for sponsor lookup, follow-up nudges.

## Country packs (added)
- 31 countries (pick any in the country box; it preselects the job's country). Processing times show their source and date; "not published" is shown honestly where the official page gives none.
- Weekly page-check: tools/refresh_packs.py via .github/workflows/refresh-packs.yml (cron time is a placeholder). It flags packs whose official pages changed or cannot be read; it does not rewrite facts. After you review a flagged country, run: python3 tools/refresh_packs.py --accept <code>
- Not covered: Qatar (official pages unreadable on retry too); Saudi Arabia pack is thin (visa steps blank on the official page), most of Africa/Latin America/rest of Asia, sponsor lists outside US/UK/CA (only NL publishes one, not yet loaded).
