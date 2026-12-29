# Common `status` rule (all products)

Decided by the owner, 23 Dec 2026. The same text sits in every one of the owner's product repositories. The master copy is in the private master repository; change it there and copy it to the others in the same sitting. No amounts, account details or personal names belong in this file (one repository is public).

This rule sets what every `status` covers and how shared resources are used. Each product keeps its own checks, data rules, release approvals and checklist. Where an older line in a product's files gives a different limit or shape, this file wins. A product rule that is stricter (for example, ask before any release) still applies.

## What `status` is
A health and risk check, kept short and cheap: no repository exploration, no rereading what has not changed. A chat works on its own product only.

1. **Connect first, without asking:** repository, tools, laptop and signed-in browser. Say in one line what could not be reached, carry on with the rest. If this product's backup folder is not connected and the laptop answers, ask for read-only access to it (`device_request_folder_access`, the product's folder under `OneDrive\Documents\Project-Backups`) without waiting to be told, once; if it is declined or the laptop is off, report the backup copies as "not checked".
2. **Check:** health (live site or app answers, database, backups), security (scans, advisor warnings, open high risks), compliance (legal dates, published claims), money (below), services that keep the product running (hosting, domain, e-mail, store listings, expiry dates).
3. **Act:** fix or record anything red. Do every due item without asking. Ask only for a login, a money decision, a decision only the owner can make, or a release this file or the product's rules say needs their yes. Items with a later date wait for "go".
4. **Weekly, laptop on:** data integrity, compliance and documentation against what is live, and protection (attack signs, access settings, copies of the content). Laptop off: say "not checked".
5. **Report:** health, security, compliance, money, services and data integrity, each as OK, Attention or Not checked with one line why; then what was done, open issues, "can be done early, say go", and the full checklist split the owner and Claude.

## Shared resources and budgets
GitHub, Claude, Cloudflare, Supabase and the other accounts are shared pools: what one product uses, the others lose.

1. Read the GitHub Actions meter (account-wide, usage by repository) before a release and in every `status`. Report it only when rule 2 or 3 applies.
2. One threshold (29 Dec 2026): at 85% of the included minutes, tell the owner in one line and hold optional runs unless the owner says otherwise. Must-run jobs and emergency fixes continue. No other percentage triggers anything.
3. Every release needs the owner's clear yes at any usage level. The owner sets the budget himself; Claude only verifies it and never changes it.
4. Releases are batched: build and test locally, list the change on the checklist as waiting, release the changes together with one cloud check. A fix for breakage, data risk or a security hole does not wait.
5. Use the cheapest way that does the job, for Claude tokens and every metered service too.
6. Anything that spends money, or changes a plan, limit or shared setting, is the owner's decision.

Budget amounts, per-product minute shares and the monthly cost review: `Mainframe-Path/docs/SHARED-RESOURCES.md` and `Mainframe-Path/docs/GOVERNANCE.md` section 28 (private master repository). Release mechanics: `docs/SHARED-COST-RULE.md`.
