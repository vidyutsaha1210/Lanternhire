# Signed data updates: how it works and key recovery

- The extension downloads small data files from the site. It uses them only if the manifest signature is valid (ECDSA P-256 / SHA-256), every file matches its recorded SHA-256, and the build time `t` is not older than the last accepted. Otherwise it keeps the data it already has.
- The public key is in `extension/lib/data.js` (`PUBKEY`). The private key is the GitHub Actions secret `DATA_SIGNING_KEY`, used only by the deploy workflow. A recovery copy is in the owner's backup folder (`PRIVATE-Lanternhire-data-signing-key.pem`). Never commit it or share it.
- `tools/sign_site_data.py` refuses to sign if the key does not match the embedded public key.
- If the key is lost or leaked: generate a new key pair, put the new public key in `data.js`, set the new secret, release a new extension version and upload it to the Chrome Web Store. Until users update, they keep their last good data.

## Freshness (1.5.1)
The extension refuses a signed manifest whose build time `t` is older than 90 days, and one older than the data it ships with or the last one it accepted. `deploy-site.yml` also runs every Monday so the published manifest is always re-signed with a fresh `t`. If that weekly run were ever disabled for 90 days, live updates would stop (the data shipped in the extension keeps working) until the next deploy.
