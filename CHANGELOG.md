# Changelog

## 1.5.2
- Autofill also skips fields hidden with a CSS filter.
- A job page can no longer fill the extension's storage with one very long job id.
- A resume file (DOCX) that would unpack to an unreasonable size is refused before it is opened.

## 1.5.1
- Autofill never fills a field that sits off to the side of the page or outside the screen, and "keep filling" checks again that the page is still the approved site right before it fills.
- The optional daily page check ignores addresses ending in a dot ("localhost."), more local-network name endings and wildcard names that point to local addresses, and never fetches links that came from an imported file.
- Signed data older than 90 days is refused; the site now republishes its data every week so the date stays fresh.

## 1.5.0
- The optional daily page check no longer follows redirects, refuses local and private addresses, and reads pages in a way that cannot be stalled by a hostile page.
- Data updates have a size limit and time limits on every download.
- "Keep filling" reads your saved details fresh at each step instead of keeping a copy.
- Autofill skips more kinds of hidden fields.

## 1.4.0
- Greenhouse job pages that show no date now get their posting age from Greenhouse's own published date, so old postings are flagged.
- Autofill fills only fields you can see.
- The optional daily page check has a time limit and a size limit.
- An older signed data copy can no longer be replayed on a fresh install.
- Finland certified-employer list added (loaded from the official Migri page).

## 1.3.0
- Live data updates are now signed. The extension uses downloaded data only if its signature is valid, every file matches its recorded fingerprint, and the data is not older than what it already accepted. Otherwise it keeps the data it already has.
- Site: the header fits on two tidy lines on phones, the footer shows Support, Terms and Data sources on every page, and long links no longer widen the page.
- Tests, build and deploy checks tightened (all tests must pass before the site deploys).

## 1.2.0
- Live data updates, evidence record, visa and document checks (first public release).
