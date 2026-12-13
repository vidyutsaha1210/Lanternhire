# Security and privacy report: 1.7.4 candidate
Companion to `docs/SECURITY-PRIVACY-REPORT.md` (earlier sections 1 to 9). Date 13 Dec 2026.

## Permissions and policy (checked in code and by `tests/test_manifest_security.py`)
- Manifest V3. Permissions: activeTab, scripting, storage, alarms. Hosts: boards-api.greenhouse.io, api.lever.co, api.ashbyhq.com. Optional: https://*/* (asked only per site in the popup, or for watching saved jobs). Identical to the v1.3.0 set.
- CSP `script-src 'self'; object-src 'self'`. No `eval`, `new Function`, `innerHTML` or `document.write` in own code. No remote scripts. No `externally_connectable`, no web-accessible resources, no `onMessageExternal`.
- The one `onMessage` handler (`background.js`) refuses any sender that is not the extension itself.
- No `storage.sync`, no analytics or telemetry code.

## Network behaviour
- Requests go to the three job-board APIs (job title and company slug only), to the company's page where the user opened it, and to getlanternhire.com for signed data files (no user data). No request body is sent: the packaged-zip test saw no request with a body and only the documented hosts.
- Resume text: the packaged-zip test searched every request URL and body for words from a synthetic resume and found none.
- Wording: the privacy policy says "To check a job it looks up public hiring pages and official lists", not that nothing leaves the device. Normal network metadata such as the IP address is visible to the sites contacted, as for any request.

## Findings fixed in the candidate
- P1 #47 shared hosts counted as the company's own site (`ats.js`, `hostLooksLikeCompany`). Fixed by including shared hosts (the private section of the Public Suffix List) and refusing any match when the page sits under one.
- P2 #46 autofill could write into a field the page had changed to a password field a moment earlier (`autofill.js`, `fill`). Fixed with a second check immediately before writing, with no waiting in between.
- P2 #48 a hidden placeholder could steer a saved answer into a visible field (`autofill.js`). Fixed: only a visibly drawn placeholder is used as the question.

## Not tested or not provable
- Dependency vulnerability scan beyond the three vendored libraries (pdf.js 6.5.438, mammoth 1.13.0, psl 1.15.0, all listed with licences). GitHub Dependabot is the source; one automatic update check is on the weekly schedule.
- Message spoofing from web pages: there is no listener for page messages, so nothing to spoof; not separately fuzzed.
- Real Chrome behaviour of the optional-permission prompts: simulated by granting hosts in a test copy; a human must confirm the prompt text.
