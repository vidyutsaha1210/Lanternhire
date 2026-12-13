# Lanternhire checklist
Pending items only. Zero-cost rules are in docs/ZERO-COST-RULES.md.

## Immediate / Unfinished tasks

### Vidyut
- Decide how to ship the Ashby fix: 1.7.5 (zip in the chat, tests pass) can replace 1.7.4 in the Web Store. Either cancel the pending 1.7.4 review and submit 1.7.5, or let 1.7.4 publish first and submit 1.7.5 after it. Tell me which; I then merge, tag and deploy 1.7.5.
- Finish the real-Chrome smoke test: step 3 is done for Greenhouse and Lever, Ashby showed the bug above. Next are steps 4 to 12 of `docs/qa/LANTERNHIRE_BETA_SMOKE_TEST.md`, one at a time with me.

## Future / Upcoming tasks

- Claude, 14 Dec 2026 (then every Monday): review the weekly pack check, clear or fix flagged countries, and re-load the Finland list.
- Claude, 2 Jan 2027 (then the 2nd of every month): GitHub free-allowance check (Actions minutes and AI credits, rule in `CLAUDE.md`) together with the full package and entitlement audit (`docs/PACKAGE-AUDIT.md`; also runs any time Vidyut types `audit`).
- Claude, 3 Jan 2027 (Copilot Pro+ ends): check whether AI Scan still runs and switch it off if it needs paid credits (the credits are free until then; the findings so far are fixed).
- Claude, 4 Mar 2027 (then every 3 months): full re-read of every country pack against its official pages.
- Claude, 13 Jun 2027 (then every 6 months): rebuild the bundled Public Suffix List with `tools/build_psl.sh`, run the full tests, include it in the next release.

- Claude, each new DOL quarterly H-1B file: refresh the US sponsor list (needs Vidyut's yes first).
