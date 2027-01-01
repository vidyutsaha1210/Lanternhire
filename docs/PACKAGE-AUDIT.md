# Package and entitlement audit (standing task)

Run on the owner's `audit` keyword, on the 2nd of every month (see CHECKLIST.md), and as a light check inside `status`.
Read-only: never change a subscription, plan, token or setting without the owner's explicit yes.
Scope: Lanternhire only. Other products run this in their own sessions.

## Lanternhire providers to cover
- GitHub: plan, Actions minutes, Copilot credits, security features in use (github.com/settings/billing, repo Settings).
- Cloudflare: Pages, domain registration (renewal date, auto-renew, price), API tokens and their scopes, plan.
- Chrome Web Store developer account (one-time fee; nothing recurring).
- Any new provider that appears in the repo, workflows or secrets.

## Light check (inside `status`)
Renewals or expiries inside the next 60 days, plan changes, any quota near its limit, any new paid item. Report only what changed.

## Full audit prompt (owner's wording)

Act as a Product Optimization and Cost Efficiency Analyst. Conduct a comprehensive assessment of all existing packages, subscriptions, licenses, plans, credits, quotas, and service entitlements across every integrated service provider.

Objectives:
1. Discover and inventory: all available packages, purchased capabilities, entitlements, usage limits, quotas, credits, and associated costs.
2. Measure utilization: actual usage against available capacity at provider, service, feature and product level. Identify unused, underutilized and overutilized resources.
3. Identify optimization opportunities: overlapping capabilities, duplicated subscriptions, unused features, inefficient allocations, and chances to consolidate or redistribute existing resources.
4. Maximize existing value: how existing packages can support current and planned product needs before recommending any purchase, upgrade or new service.
5. Analyze cost efficiency: potential savings, avoidable expenditure, capacity optimization, and the financial impact of each recommendation.
6. Generate actionable recommendations, prioritized by business value, savings, utilization improvement, effort and operational risk.
7. Monitor and validate: define measurable utilization KPIs, set baselines, and track improvement over time.

Deliverables: consolidated inventory; utilization by provider, service and product; unused, underutilized, overlapping and constrained resources; prioritized opportunities with evidence; estimated savings; recommended actions with impact, effort, dependencies and risks; an actionable checklist with ownership and measurable success criteria.

Operating principles:
- Be provider-agnostic and assess every available integration.
- Base findings on actual usage data wherever available; do not assume purchased capacity is used.
- Do not recommend extra spending when existing entitlements can meet the need.
- Separate verified findings from assumptions and data gaps.
- Never modify subscriptions, configurations or allocations without explicit approval.

End goal: maximize the value and use of existing packages while minimizing waste, redundant spend and unnecessary upgrades.

## Baseline (12 Dec 2026, read-only)
- GitHub Pro $4 a month ($48 a year): kept, because the owner's other projects are private. Copilot Pro+ ($39 a month) cancelled, ends 3 Jan 2027.
- Cloudflare: no paid Lanternhire plan; getlanternhire.com $11.17 a year, auto-renew on, expires 10 Dec 2027; deploy token limited to Pages.
- Chrome Web Store: one-time fee, nothing recurring.
KPIs: recurring Lanternhire spend (target: domain plus GitHub share only), unused paid items (target: 0), renewals tracked (target: 100%).

## Audit of 1 Jan 2027 (read-only, nothing changed)
- Verified: repository public, no Actions minutes counted for it; no deploy keys or webhooks; secret scanning, Dependabot and code scanning have no open alerts; Chrome store fee is one-time; domain baseline of 12 Dec unchanged as far as read (renewal not within 60 days).
- Ends soon: the cancelled Copilot plan ends 3 Jan (check the AI Scan after that).
- Fixed the same day: the owner set a zero Actions budget with stop-usage (verified). No collaborators, no deploy keys, no webhooks.
- Not checked: Cloudflare quotas for this product.

