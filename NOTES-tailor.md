# tailor.js and quickcopy.js (extension/lib)

Both are UMD, on-device, no network, no AI. Globals: `JC_tailor`, `JC_quickcopy`.

## JC_tailor
- `analyze(resumeText, jobText, opts?)` -> `{missing, present, prompts, sectionHints, upskilling, note}`
  - `opts`: `{title, maxMissing=12, maxPrompts=5, maxUpskill=5}`
  - `missing` / `present`: `[{term, kind:'skill'|'keyword', importance, mentions, inTitle}]`, most important first. Importance = mentions + 3 if in job title + 1.5 if after a requirements-style heading.
  - `prompts`: `[{term, prompt}]` templates phrased as questions/conditions ("If you have used X, ..."). Never a finished claim.
  - `sectionHints`: strings (education vs experience order, missing summary/skills/certifications, skills placement).
  - `upskilling`: `[{skill, category, how}]` for missing known skills; generic categories only, no URLs.
  - `note`: reminder that all output is a suggestion for the user to confirm. The resume text is never echoed or rewritten.
- `extractTerms(jobText, title?)`, `promptFor(term, kind, i?)`, `learningFor(skill)` (null if unknown), `SKILLS` (table: skill -> {aliases, cat}).

## JC_quickcopy
- `build(profile, job)` -> ordered `[{id, label, text}]`: name, email, phone, linkedin, github, portfolio, summary1..3, jobTitle, company, jobUrl. Empty items omitted.
- `cleanProfile(p)`, `summaryLines(s)` (max 3 lines).
- `createStore(storage, key?)` -> `{load(), save(profile), clear()}` (Promises). `storage` = `{get(key), set(obj), remove(key)}` returning Promises; `chromeStorage()` returns `chrome.storage.local` (MV3 promise API) or null; `memoryStorage()` for tests. Default key `jc_profile`.
- Only http(s) links are kept; invalid emails are dropped.

Tests: `node tests/tailor.test.js`, `node tests/quickcopy.test.js`.
