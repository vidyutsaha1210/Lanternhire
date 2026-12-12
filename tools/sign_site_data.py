#!/usr/bin/env python3
"""Signs site/d/manifest.json so the extension only trusts data that came from this build.
  DATA_SIGNING_KEY="<private key PEM>" python3 tools/sign_site_data.py [site/d]
Writes manifest.sig next to the manifest: base64 of a raw 64-byte ECDSA P-256 / SHA-256 signature over the exact manifest bytes.
Refuses to sign if the key does not match the public key built into extension/lib/data.js (a wrong key would make every
installed extension reject the update). The private key is read from the environment only and is never written anywhere."""
import base64, json, os, re, sys
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def b64u(i):
    return base64.urlsafe_b64encode(i.to_bytes(32, "big")).rstrip(b"=").decode()


def embedded_pubkey():
    s = open(os.path.join(ROOT, "extension", "lib", "data.js"), encoding="utf-8").read()
    m = re.search(r"const PUBKEY = (\{.*?\});", s)
    if not m:
        sys.exit("sign_site_data: public key not found in extension/lib/data.js")
    return json.loads(m.group(1))


def sign(manifest_bytes, pem):
    key = serialization.load_pem_private_key(pem.encode(), password=None)
    if not isinstance(key, ec.EllipticCurvePrivateKey) or key.curve.name != "secp256r1":
        sys.exit("sign_site_data: the signing key must be an ECDSA P-256 key")
    n = key.public_key().public_numbers(); pub = embedded_pubkey()
    if pub.get("x") != b64u(n.x) or pub.get("y") != b64u(n.y):
        sys.exit("sign_site_data: the signing key does not match the public key in extension/lib/data.js; not signing")
    r, s = decode_dss_signature(key.sign(manifest_bytes, ec.ECDSA(hashes.SHA256())))
    return base64.b64encode(r.to_bytes(32, "big") + s.to_bytes(32, "big")).decode()


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "site", "d")
    pem = os.environ.get("DATA_SIGNING_KEY", "")
    if not pem.strip():
        sys.exit("sign_site_data: DATA_SIGNING_KEY is not set (add it as a repository secret); not publishing unsigned data")
    mp = os.path.join(out, "manifest.json"); b = open(mp, "rb").read(); json.loads(b.decode("utf-8"))
    open(os.path.join(out, "manifest.sig"), "w").write(sign(b, pem))
    print("signed", mp)


if __name__ == "__main__":
    main()
