# Shared rule for metered services (all products)

Applies to every product repository. Written 22 Dec 2026. Goal: no monthly charge for GitHub or any other service.

- Batch every change into one release. Open one pull request per release.
- One check run per pull request. Do not re-run without a written reason, and do not push to a branch while its checks are running.
- Run the full tests on the local machine before opening the pull request.
- Release only in the product's monthly window, from 1 January 2027. The only exception is an emergency fix (security hole or broken site), with a short written reason in the pull request.
- Static-only changes deploy straight to production. Any database change gets a backup first.
- Docs-only and checklist-only commits to main end with `[skip ci]`.
- Every workflow that can be cancelled safely sets `cancel-in-progress`. Never for backups or migrations.
- Scheduled jobs: nothing more often than daily without a written reason. Linux standard runners only.
- Keep the latest 2 backup copies. Keep artifact retention short.
- Do not add a payment method to any service. Reaching a free limit must stop work, not bill.
- Once a month, record usage against the free limit of each service. Add anything over 50% to the checklist.
- A new product or feature that adds a metered service must list it in the owner's cost notes before it ships.
