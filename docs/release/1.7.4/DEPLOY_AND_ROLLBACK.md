# Deploy and rollback, 1.7.4

## Deploy (steps 1-3 are done)
1. Merge `release-1.7.4` into `main` (done: 7e77e0b). `tests` then `release` workflows tag `v1.7.4`.
2. Site and signed data: dispatch `deploy-site` once (it ran on the merge). Check `https://getlanternhire.com/d/manifest.json` has `t` greater than the bundled `t` in `extension/data/data-shas.json` (live 1797177113 > 1797176656).
3. Build: `python3 tools/build_packages.py` -> `dist/lanternhire-chrome-1.7.4.zip`. Checksums are in `RELEASE_MANIFEST.json`.
4. **Owner:** run `docs/qa/LANTERNHIRE_BETA_SMOKE_TEST.md` in real Chrome, then upload the zip in the Web Store dashboard, update screenshots and text from `docs/store-listing.md`, submit for review.
5. When Google's "published" email arrives, check the store shows 1.7.4.

## Rollback
- **Store:** the Web Store never accepts a version number twice, so a rollback is a new, higher version built from the old code: branch from tag `v1.7.3`, set the version to the next number, run the full tests, upload. Users update automatically. Until then, the store keeps serving whatever is published.
- **Before store publication:** simply do not submit 1.7.4; 1.7.3 stays live.
- **Site and data:** `git revert -m 1 7e77e0b` on `main`, run `python3 tools/publish_site_data.py` so the signed `t` is newer than the live one (clients refuse older data), dispatch `deploy-site` once, verify `t` live.
- **Backups:** latest two full zips in `OneDrive\Documents\Project-Backups\Lanternhire`; tags `v1.7.3` and `v1.7.4` hold the exact source.
