# Security and privacy report (internal)

Written 13 Dec 2026 for the 2.0 work, from the code in `extension/` at version 1.6.6 plus the 1.7.0 branch. Internal only. The public privacy policy stays generic (owner rule), so nothing here is copied to the site or the store without his yes.
"Verified" means read in the code. Items marked "not tested" are not claimed.

## 1. What stays on the device
- Everything the user saves (tracker, answers, resume text, letter drafts, history, settings) is kept in `chrome.storage.local` on the device. Short-lived state uses `chrome.storage.session`. Nothing uses `chrome.storage.sync`, so nothing is copied to the user's Google account by the extension.
- Resumes and documents are read in the browser (pdf.js and mammoth are bundled, no remote code). The text is never sent anywhere by the extension.
- The optional on-device AI help uses Chrome's built-in Prompt API. It runs only when a button is pressed, the model is Chrome's, and its output is labelled as a draft. The extension makes no request to an AI service. Whether Chrome itself downloads a model is Chrome's behaviour, not the extension's. Before changing anything about this API or its permissions, read the current Chrome documentation again (not done in this pass, nothing was changed).

## 2. Network requests the extension makes (so "nothing leaves the device" is never claimed)
| Request | When | What the other side can see |
|---|---|---|
| `https://getlanternhire.com/d/...` (signed data updates) | Background refresh, on an alarm | Normal web metadata: IP address, time, the file name. No resume, no job, no saved data. Sent without cookies and without a referrer. |
| `boards-api.greenhouse.io`, `api.lever.co`, `api.ashbyhq.com` (job board checks) | When the user opens the popup on a job page | The company name guessed as a board name, as part of the address, plus the same web metadata. The job title and the user's data are not sent. Uses the three fixed host permissions. |
| The user's watched pages (Tracker "watch") | Only for jobs the user chose to watch | A plain request to the job page address the user saved. Sent without cookies, redirects are not followed, private and local addresses are refused. Needs the optional host permission, which the user grants at that moment and which is removed again when no watched job needs it. |
| Search links (Google, LinkedIn, Indeed etc.) and scam-report links | Only when the user clicks them | These are ordinary links opened by the user, not requests made by the extension. |
- No analytics, no telemetry, no crash reports, no remote code. Manifest V3, content security policy `script-src 'self'; object-src 'self'`.
- Metadata honesty: the board checks and data updates do reveal that this browser uses Lanternhire and which company the user looked at (through the board address). If the owner wants this stated publicly, that is a wording decision for him (see section 6).

## 3. Permissions (unchanged since 1.3.0, checked by the release steps)
`activeTab`, `scripting`, `storage`, `alarms`; host: the three job-board APIs; optional host: `https://*/*`.
Verified in the code (1.7.1 review): the browser's permission prompt is raised in exactly two places.
- `popup.js`: when the user ticks "Keep filling on this site's next pages" and presses Fill, permission for that one https site only is requested. `background.js` removes it again when no fill session still uses that site.
- `tracker.js`: when the user turns on watching saved jobs, permission for all https sites is requested (needed to read the saved job pages). Declining leaves the feature off.
Nothing else requests a permission. `lib/autofill.js` makes no network request and never submits a form (no `fetch`, no `submit`, no click on the page's own buttons; covered by tests).

## 4. Protections to preserve (verified present, covered by tests)
Signed data updates (signature checked, bundled version wins if older, replay and bad-signature tests in `tests/data.e2e.py`); archive-expansion (zip-bomb) limit in `lib/filetext.js` (covered by `tests/filetext.e2e.py`, not re-run for this line); autofill ignores hidden or off-screen fields (`tests/autofill_hidden.e2e.py`); the extension never submits a form; no remote code.

## 5. Data removal (gap found)
Verified: the popup has "Delete my resume" and "Replace". There is no single control that erases everything saved (tracker, answers, history, settings, watch list). Uninstalling the extension removes all of it. A one-button "Erase all my saved data" with a confirmation is a UI addition, so it is in the proposal for the owner's approval, not built.

## 6. Open items needing the owner (not done)
- Whether to describe the metadata in section 2 in plain words in the public privacy policy. The standing rule keeps the policy generic, so no change without his yes.
- Not tested: behaviour of the Prompt API on non-English pages; a real Firefox window.

## 7. 1.7.1 review notes
- Sources of truth read again: `manifest.json`, `background.js`, `lib/data.js`, `lib/autofill.js`, `popup.js`, `tracker.js`. No new request, permission, analytics or remote AI call was added in 1.7.0 or 1.7.1.
- Job-board check now also asks Greenhouse for the board's own name (`/v1/boards/<name>`) to confirm a guessed board belongs to the company. Same host, same permission, same metadata as before.
