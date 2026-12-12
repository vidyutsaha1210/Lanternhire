import base64, json, os, subprocess, sys, tempfile, unittest
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.asymmetric.utils import encode_dss_signature

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import sign_site_data as S


def pem(key):
    return key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()).decode()


class Signing(unittest.TestCase):
    def test_wrong_key_is_refused(self):
        with self.assertRaises(SystemExit):
            S.sign(b"{}", pem(ec.generate_private_key(ec.SECP256R1())))

    def test_non_p256_key_is_refused(self):
        with self.assertRaises(SystemExit):
            S.sign(b"{}", pem(ec.generate_private_key(ec.SECP384R1())))

    def test_missing_key_is_refused(self):
        env = {k: v for k, v in os.environ.items() if k != "DATA_SIGNING_KEY"}
        with tempfile.TemporaryDirectory() as d:
            open(os.path.join(d, "manifest.json"), "w").write("{}")
            r = subprocess.run([sys.executable, "-I", os.path.join(ROOT, "tools", "sign_site_data.py"), d], env=env, capture_output=True, text=True)
            self.assertNotEqual(r.returncode, 0); self.assertIn("DATA_SIGNING_KEY", r.stderr)
            self.assertFalse(os.path.exists(os.path.join(d, "manifest.sig")))

    def test_signature_shape_and_match(self):
        # Sign with a throwaway key whose public half is temporarily the "embedded" one.
        key = ec.generate_private_key(ec.SECP256R1()); n = key.public_key().public_numbers()
        S.embedded_pubkey = lambda: {"x": S.b64u(n.x), "y": S.b64u(n.y)}
        b = b'{"v":1,"t":1,"files":{}}'; sig = base64.b64decode(S.sign(b, pem(key)))
        self.assertEqual(len(sig), 64)
        r, s = int.from_bytes(sig[:32], "big"), int.from_bytes(sig[32:], "big")
        key.public_key().verify(encode_dss_signature(r, s), b, ec.ECDSA(hashes.SHA256()))


if __name__ == "__main__":
    unittest.main()
