# Lanternhire Privacy Policy

Last updated: 2026-12-11

Lanternhire is a Chrome extension that helps you check job postings and visa information. It is built to work on your device, with no Lanternhire server.

## The short version
- Everything Lanternhire does runs on your device.
- Lanternhire does not upload your resume, the jobs you view, your saved jobs, your searches or anything else about you to us or to anyone else.
- Lanternhire has no accounts, no analytics, no tracking, no advertising and no cookies of its own.
- We do not sell or share data, because we do not collect it.

## What is stored, and where
Lanternhire keeps your settings, saved or tracked jobs, check history and any resume text you give it in Chrome's extension storage (`chrome.storage`) on your device. You can delete it any time by clearing it in the extension or by removing the extension. If you turn on Chrome sync for extensions, Chrome itself may sync storage between your own devices under Google's policies; Lanternhire does not control or see that.

Version 1.1 also keeps, in the same on-device storage: saved answers to common application questions and the personal details you enter for form filling (name, email, phone, links), which are typed into a form only when you click the button and never sent anywhere by Lanternhire. Saved jobs can be exported to, and imported from, a CSV file that you choose; the file stays on your device. Optional AI help (letter polish and posting summary) uses Chrome's built-in on-device model when your browser offers it; the text is processed by Chrome on your device and is not sent to Lanternhire or any server.

## Network requests
Lanternhire has no server. It makes only these requests:
- Public job-board data (Greenhouse, Lever, Ashby) for the posting you are viewing, to read the job's listing details (for example its posted date).
- Static reference data bundled inside the extension (sponsor lists, document checklists) is read locally and not fetched.
These requests go straight from your browser to the job board and contain only the public job identifier already in the page address. Lanternhire does not send them anything about you.

## Permissions explained
<!-- KEEP IN SYNC with extension/manifest.json. Update this list whenever permissions change. -->
- `activeTab`: lets Lanternhire read the job page you are on, only when you click the Lanternhire button.
- `scripting`: lets Lanternhire run its page reader on that tab after you click.
- `storage`: saves your settings, tracked jobs and history on your device.
- `alarms`: schedules local reminders and housekeeping. Nothing is sent anywhere.
- Host access to `boards-api.greenhouse.io`, `api.lever.co`, `api.ashbyhq.com`: reads public job listing details for the job you are checking.
- Optional access to `https://*/*`: requested only if you choose to check a job on a site beyond the above. You can decline or revoke it in Chrome.

## Children
Lanternhire is not directed at children under 13.

## Changes
If this policy changes, the date above changes and the new version is published at the same address.

## Not legal advice
Lanternhire's visa and permit information is free guidance, not legal advice. Check official sources.

## Contact
vidyut.saha12@gmail.com, or open an issue at https://github.com/vidyutsaha1210/lanternhire. Owner: Vidyut Saha.
