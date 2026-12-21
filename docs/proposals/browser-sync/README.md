# Browser-account sync (proposal, not shipped)

Decision 21 Dec 2026 (owner): no. Keep the promise that nothing is copied to the user's browser account. Revisit only if users ask for it.

Built and tested on 20 Dec 2026, then taken out of 2.4.1 because `docs/SECURITY-PRIVACY-REPORT.md` and `tests/test_manifest_security.py` say the extension never uses `chrome.storage.sync`. Shipping it needs the owner's yes, because it changes that promise.

What it does: an opt-in switch (off by default) on the My jobs page. When on, the browser itself (Chrome or Edge sync) carries a compressed copy of the saved jobs between the user's own computers. Lanternhire has no server. Edits on both sides are merged; a job removed on one device is removed on the other when nothing changed there in between. Limit: about 100 KB, so a very large list falls back to the sync code.

To ship it, if approved:
1. Copy `browsersync.js` to `extension/lib/`, fix its `require` path, add `lib/sync.js` and `lib/browsersync.js` to the `importScripts` line in `background.js`, and add the block in `background-block.js.txt` to the end of `background.js` plus the `runSync()` call in the storage listener.
2. Add the checkbox and note to `extension/tracker.html` and the handler in `tracker-block.js.txt` to `extension/tracker.js`.
3. Change `tests/test_manifest_security.py` (the no-sync rule), `docs/SECURITY-PRIVACY-REPORT.md`, the privacy policy and the Chrome Web Store privacy answers to say the user may switch on browser sync.
4. Move `browsersync.test.js` to `tests/` and `browsersync.e2e.py` to `tests/` (fix paths), and run them.
