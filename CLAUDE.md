# Lanternhire: rules for every Claude session

## RELEASE APPROVAL RULE (set by the owner on 29 Dec 2026; in force from 1 Jan 2027; all products)

No release happens without the owner's clear yes for that release, until the owner withdraws this rule. It overrides every line in this repository that allows releasing without asking (automatic release, "no need to ask", discovery-push autonomy, emergency fixes, `status` and scheduled runs).

- **A release** is anything that changes what users get: a site, worker, extension or app deploy, a store submission, a package publish, a production database or content change, or a version tag.
- **Not releases:** building, testing, and checklist or docs commits that change nothing live.
- **Before asking:** say what is in the release, why, and what was tested. Silence or an earlier yes does not count.
- **How to release after the yes:** start `deploy-site` and, for a new extension version, `release` by hand. Neither runs on push.
- **Allowed to run automatically (owner, 29 Dec 2026), only while it uses no paid or budgeted GitHub minutes (repository public):** the scheduled data refresh, weekly pack check and the publish they start. That publish takes whatever is on `main`, so unapproved site, worker or data-code changes stay on a branch. Corrections made by hand still need the owner's yes. If the repository ever becomes private or these runs start to cost, stop and ask.

Lanternhire is a free Chrome extension (plus the site getlanternhire.com) that checks whether a job is real, how old it is, whether the company sponsors visas and which documents are needed. Owner: the product owner. Each product has its own sessions: work on Lanternhire only here.

## The `status` keyword
When the owner types just `status`, run the whole review without asking anything:
1. Read `CHECKLIST.md` (it is the only list a new chat sees). Go through it by date: every item that is due today or earlier, and every Immediate item, is worked now.
2. Do every due item, whoever it is labelled for, unless it needs money or an access only the owner has (a login, a store account, a payment) or a legal or major decision. Run these jobs in parallel when they do not depend on each other. Items that wait on money, access or a decision stay on the list, labelled Vidyut, with one plain sentence on what is needed.
3. Run the automatic scan first, with no questions to the owner: check the laptop connection first (call `get_device_info` or list the backup folder; if it answers the laptop is on) and pass the result as `--laptop on|off`; then attach the repo with `add_repo` (access push, clone as instructed), WebFetch the store update URL in the header of `tools/status.py` for the live store version, stage `backup-log.txt` from the Lanternhire backup folder on his computer (device bridge) and list that folder for zip count and `ATTENTION-backup-failed.txt`, also WebFetch https://getlanternhire.com/d/manifest.json and confirm its `built` date is within the last 2 days (this is the file the extension's "Last checked" line depends on; if it is stale, run the refresh-data workflow), then run `python3 tools/status.py --backup-log <path> --store-version <x.y.z>` (it runs `gh` with GH_TOKEN unset). It covers: manifest, tag and store version, every workflow, the weekly pack check being on time, Actions run time this month, open pull requests and Dependabot alerts, backup log and due checklist items. Anything it prints ATTENTION or UNKNOWN is worked or explained in the reply. Only GitHub's billing page (exact Actions minutes and AI credits) needs the owner's login: say so in one line only when the script's run-time figure is 50% or more of the plan. Do not ask him to check anything the script or a connected tool can check. **Connect everything first (owner's rule, 18 Dec 2026):** if the device bridge answers (his laptop is on), open the built-in browser (it is signed in to GitHub) and do the browser work yourself, never hand it to him: GitHub billing usage grouped by repository (Lanternhire's gross and billed amounts), the Code scanning page (open alerts count; start the AI scan from the AI scan menu when a release is due one), and, on discovery days, Search Console and Bing Webmaster Tools. Only a sign-in page or a payment stops you; then use the sign-in card. Say in one line if the laptop is off, and do everything else from the cloud.
4. Also check what is always due: store listing version against `extension/manifest.json`; the backup folder (see Backups); the weekly pack check and data refresh workflows (`gh run list`), that the deploy-site and release workflows are green, that the current extension version has a release tag, and any open Dependabot pull requests; the live site (links, phone, tablet and desktop widths); the light package check in `docs/PACKAGE-AUDIT.md` (renewals or expiries in the next 60 days, plan changes, quotas near their limit).
5. Update `CHECKLIST.md`: remove what is done, move repeating items to their next real date, add anything found. Commit it on its own to `main` (see Checklist and reports).
6. End the reply with the full, updated checklist, both sections, exactly as in `CHECKLIST.md`, so the owner never has to type `checklist` afterwards. Above it, at most three short lines: what was done, what is waiting on him and why. Do not re-audit finished items. `status` does not include a full fact review; that is a separate `review` task on request.

## Data integrity in every `status` (owner's rule, 28 Dec 2026)
The product rests on its facts, so every `status` covers every source behind them, not only on Mondays:
1. Run the page check (`refresh-packs`) unless it already ran today. It also writes `docs/PAY-PAGES.md` (salary and fee pages no pack cites): re-read what it lists.
2. Re-read by hand, against what we show: every flagged page, and every page the check could not read. A page that the check read and found unchanged counts as checked.
3. Cover the Check this offer routes, salary figures and sponsor list dates the same way.
4. Report the counts: confirmed, changed, could not be confirmed, with the pages. Never call data correct that was not confirmed. Corrections are published only after the owner's yes (Releases rule).

## Traction and reviews (owner's ask, 19 Dec 2026)
- Every `status` reads the store pages for review results, user counts, ratings and new reviews (Chrome and Edge). A new review or support message is worked the same day: fix what is real, never argue, never ask for reviews.
- On the 2nd with the audit, add one row to the Traction log in `docs/GROWTH.md`: users per store, Search Console clicks and impressions, Bing clicks, review count and rating, and one line on what it means. Figures come from the dashboards only, never guessed. If two rows in a row show no growth, say so in the reply with the likely cause and one free change to try.
- `status` runs only when the owner types it (no scheduled task, owner's choice 19 Dec 2026). When the laptop is off it skips the browser-only checks and says so in one line.

## The `audit` keyword
When the owner types `audit`, run the full package and entitlement audit in `docs/PACKAGE-AUDIT.md` (read-only, Lanternhire providers only) and report verified findings, data gaps and a prioritized action list. It also runs on the 2nd of every month from the checklist. Never change a subscription, plan, token or setting without his explicit yes.

## New ideas
- Brainstorm first: collect the ideas and decisions, put them on the checklist, and build only after that, in one release (owner's rule, 23 Dec 2026).

## Who does what
- Everything is Claude's except what only the owner can give: logins and access, money, UI approvals, and major or legal decisions. Claude works out how to test from its own side.
- Do a step yourself rather than leaving it to the owner. Automate anything he would otherwise repeat by hand.
- Decide process questions as owner and automate them, so the same discussion does not repeat.
- Never spend paid AI tokens without his approval. Zero-cost rules: `docs/ZERO-COST-RULES.md`.
- Anything involving money, a login, or a legal or compliance risk goes to the owner as a plain-English decision before anything is done.

## Checklist and reports
- `CHECKLIST.md` has exactly two sections: Immediate / Unfinished tasks, and Future / Upcoming tasks. Bullets. Each item is labelled Vidyut or Claude (never Me/You). Anything for the owner goes under Vidyut.
- Pending items only. No finished items. No dates or timeframes on immediate items. Future items carry a real calendar date, earliest first.
- Only these belong on the list: recurring health and security work (scans, backups, restore tests), things the owner asked for or reported, and things required to keep the product running or compliant (including the per-release regulatory and store-policy check and the yearly compliance review). No speculative or nice-to-have items from Claude.
- A new feature or release adds its pre-launch steps under Immediate.
- Keep the list current at every step. Checklist-only, `docs/` and `CLAUDE.md` changes are committed straight to `main` as their own commit touching no other file, message ending `[skip ci]`.
- One short line per item: what and when. No rules, history or reasons on the list (they live here and in `docs/`). Group repeating items in one line each. (owner's ask, 18 Dec 2026)
- Give steps and owner items in plain English, one step at a time. Keep discussion short to save tokens.

## Free-allowance rule (thumb rule, set by the owner 13 Dec 2026)
GitHub's free allowances (Actions minutes, AI credits) must never run out because of Lanternhire. The first time they came close (Dec 2026), the cause was the always-on CodeQL scan running on every push, including docs-only pushes, plus many small commits and repeated scans.
- Every month, on the 2nd with the audit, and in every `status`: read GitHub Settings, Billing, Usage and AI usage (read-only). Record Lanternhire's Actions minutes and AI credits used. At 50% or more of either, say so in the `status` reply with the likely cause and fix it before it reaches 100%. Never raise a budget or add a payment method without the owner's explicit yes.
- Every workflow must have path filters (code paths only, never docs, `CHECKLIST.md` or `CLAUDE.md`), `concurrency` with cancel-in-progress, and a `timeout-minutes`. Scans run on code changes and weekly, never on every push. Check this for every new or changed workflow before it is merged.
- Batch checklist, docs and `CLAUDE.md` changes into one commit per session (still its own commit touching no other file). No repeated one-line pushes.
- Run the AI Scan only as the GitHub AI Scan rule says (once per feature release). Do not start a second scan to check a fix.
- Do not dispatch deploy-site or other workflows more than needed. One release means one deploy.

## Releases (hard rule)
- Ask the owner before every release (extension or site) and wait for his yes, so he controls GitHub usage (owner's rule, 23 Dec 2026). This overrides any line here that allows releasing without asking.
- Build every feature, enhancement, fix and scan finding in the background, consolidate into one release, test once (end-to-end, regression, security, data integrity), and release only when all acceptance criteria pass. No partial releases. No release with open critical or high defects or failed tests. Rollback ready. Record scope, tests and outcome. Emergency exceptions need a written justification and the owner's explicit authorisation.
- Every extension release gets a version number, changelog entry and tag (the release workflow tags it). A site-only release gets a changelog entry that lists its commits and no tag (decided 18 Dec 2026: this workspace cannot push tags). Do not make the owner upload zips or tag by hand; keep a copy of each release as a backup instead.
- After every feature release run one deep scan of the live site and extension (all devices and resolutions). Find every defect at once and fix in one batch.
- GitHub AI Scan rule (decided with the owner, 12 Dec 2026): the owner wants a premium product, so every verified finding is fixed, but the scanner is an AI reviewer and never reaches zero, so the loop is bounded. Run it once per feature release, after that release is merged, never between fixes. Fix all findings from that one scan in one batch and ship them in the next planned release, with tests. Do not release a package only to answer scan findings and do not scan again until clean; the next scan is the one after the next feature release. Findings that describe code that no longer exists are stale: propose dismissing them with a written reason and wait for the owner's yes each time. Where a fix would change how autofill behaves for users, show the owner first (UI rule).
- Before every release: permission and store-policy recheck.
- A new thought from the owner mid-task never stops background work. Add it to the checklist and carry on.

## Discovery push (rule set by the owner 18 Dec 2026)

**ON DEMAND ONLY (owner, 29 Dec 2026; replaces every 3-day or weekly timing for the discovery push below):** the push runs only when the owner types `status push` (or asks for a discovery push in words). A plain `status`, a scheduled run or a new chat never starts it and never lists it as due; plain `status` adds one line with the date of the last push and `say status push to run one`. All other limits below stay.

- Autonomy and the 3-day trigger for this push are set in the section "Autonomy for the discovery push" below; where it differs from the rhythm here, that section wins.
- The goal is to reach as many people as possible, fast. Every 2 to 3 days (Monday, Wednesday, Friday on the checklist) Claude pushes discovery: reads Search Console, Bing Webmaster Tools and the public store page, notes the change in one line, researches competitors and the outside world (what they rank for, what they ship, what job seekers ask, with WebSearch and public pages), and does at least one free step that brings people in. Plan and levers: `docs/GROWTH-PLAN.md`.
- Limits that stay: free only (no ads, no spend, no paid tokens without his yes); Chrome and Edge for now (owner, 19 Dec 2026), no Firefox yet; no announcements or LinkedIn posts unless he asks; generic wording and the one contact address only; official-source facts only; nothing from his employer; nothing copied from competitors (learn from them, write original wording). Site changes are batched into one release per the Releases rule; UI changes need his approval first.
- Each push ends with one line in the reply (what changed, what was done), not a report. A step that needs his money, login or a decision goes on the checklist under Vidyut.

## Autonomy for the discovery push (Vidyut, 19 Dec 2026)

**ON DEMAND ONLY (owner, 29 Dec 2026; replaces every 3-day or weekly timing for the discovery push below):** the push runs only when the owner types `status push` (or asks for a discovery push in words). A plain `status`, a scheduled run or a new chat never starts it and never lists it as due; plain `status` adds one line with the date of the last push and `say status push to run one`. All other limits below stay.

The discovery push is the most important growth activity, so Claude decides and acts on it without asking.

Every 3 days, as part of `status` (due when 3 or more days have passed since the newest row of the Discovery push log in `docs/GROWTH.md`, or create that file and log if it does not exist):
1. Read the numbers that exist for this product (search and analytics figures, the product's own usage data, whether last push's pages are found and get impressions).
2. Research the outside world with public pages only: what ranks for the topics this product serves, and what competitors added since the last push.
3. Choose one concrete free action and do it, or queue it if it needs a release: new or richer pages or content for queries people really type, a title or first-answer fix for a page with impressions and no clicks, an internal-link fix, a retry of items held back, a search-engine ping for changed pages.
4. Record one row in the Discovery push log (date, what was read, what was found outside, what was done or queued, how it will be measured), and put any item for Vidyut on the checklist.
5. Report in two or three lines in the `status` answer.

Claude does not stop to ask "shall I?" before a push; it reports what it did afterwards. Releases still follow this product's release rules (one consolidated release, tested once, facts checked against the vendor's or official source, rollback ready).

Everything outside the push is consulted first, then acted on: any spend, any screen or UI change (screenshots and approval first), LinkedIn posts unless Vidyut asks, and any new kind of work.

Limits that stay: free methods only; no ads, no paid tools, no link buying; no outreach to people and no community or moderation work; nothing from his employer; no figure is ever guessed.

## Weekly official-source scan (owner's rule, 20 Dec 2026)
Every week, Claude re-reads the official pages behind everything the product shows, for every country, so no fact goes stale. It runs as part of the first `status` of each week (Monday item on the checklist) and covers:
- Every country pack: visa and permit routes, documents needed, processing times, fees, salary thresholds, sponsor lists. Start from the Sunday `refresh-packs` result and `docs/FACTS.md`: every pack flagged for review is re-read against its official pages that week, the facts are corrected, source and date are recorded, and the flag is cleared.
- Every Check this offer route in `tools/site_offer.py`, and any other fact on the site or in the store text (guides, FAQ, document checklists).
- Rules: official government or employer pages only, current version, never third-party sources; a fact that cannot be confirmed is removed, never guessed; corrections go into one release (Releases rule), with a changelog line saying what changed and why; no spend.
- Log one row per week in `docs/WEEKLY-SCAN.md` (date, countries re-read, flags cleared, facts changed, facts removed, pages that would not load). A page that would not load is retried next week and shown in the reply. This weekly scan does not replace the 3-monthly full re-read on the checklist.

## UI/UX rule
Before any UI/UX build, show screenshots of the current screen and the proposed one and get the owner's approval. Everything approved or awaiting approval is shown again with the checklist status before it is built. No UI/UX build starts without it.

## Quality gate
- Check every fact against the official source (government or employer page) in its current version, never third-party sources. Record the source and date next to the fact. If a fact cannot be guaranteed by an official source, it is not shown.
- Original wording only. Nothing from the owner's employer: no time, data, systems or practices, and no employer name on the product or site.
- Full regression suite in `tests/` must pass. Compare screenshots before and after. New items get unique IDs.
- Independent review for high-stakes content (permit and visa facts).

## Public wording
- Site and store texts show one generic contact address only (`hello@getlanternhire.com`, decided 16 Dec 2026): no personal name, no LinkedIn page, no personal email, no location. Keep wording generic. The privacy policy stays generic and does not describe how the product operates.
- The product is free. No announcements (WhatsApp, LinkedIn or elsewhere) until the owner says so, and no LinkedIn posts after releases unless he asks. Chrome and Edge for now (19 Dec 2026).

## Backups
- Folder: `OneDrive\Documents\Project-Backups\Lanternhire` (one folder, no duplicates). Each full zip is named `Lanternhire-YYYYMMDD-HHMMSS.zip` and contains all code. Keep only the latest 2 full zips.
- Backups stay on the owner's laptop only (decided 14 Dec 2026); nothing is moved to GitHub. The script updates itself from `tools/Backup-Lanternhire.ps1` on GitHub, so never ask the owner to copy it by hand: change it in the repo.
- `Backup-Lanternhire.ps1` in that folder runs automatically (at sign-in and every 2 hours) and makes a backup when the extension version changes. `status` checks that `backup-log.txt` shows a recent OK and that `ATTENTION-backup-failed.txt` is absent.
- Before any production data change, run the backup first and check it is green.

## Shared resources and GitHub budget (read in every `status`)

**Product level (owner, 29 Dec 2026; in force from 1 Jan 2027):** work follows people's demand. By default fixes, security and the scheduled data refresh; more only when real use or requests show a need. Release only with the owner's yes.

The accounts and allowances behind this product are shared with the owner's other work. The rules (GitHub budget, shared pools, monthly cost review) are in `docs/SHARED-RESOURCES.md` and `docs/GOVERNANCE.md` section 28 of the private `Mainframe-Path` repository: add it with `add_repo` and follow them. This repository is public: never write amounts or account details here. Spend nothing without the owner's explicit yes.

Metered services and GitHub minutes (all products, Vidyut 22 Dec 2026): follow `docs/SHARED-COST-RULE.md`.

**Common `status` and budget rule (all products, Vidyut 23 Dec 2026):** follow `docs/SHARED-STATUS-RULE.md`; where an older line here gives a different budget limit, that file wins.
