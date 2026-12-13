"""Manifest, permissions, unsafe-code and licence checks. Mandatory in CI (tests.yml runs every tests/test_*.py)."""
import json, os, re, subprocess, unittest
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = os.path.join(ROOT, "extension")
M = json.load(open(os.path.join(EXT, "manifest.json")))
def own_files(exts):
    for d, _, fs in os.walk(EXT):
        if os.sep + "vendor" in d or d.endswith("vendor") or "packs" in d or os.sep + "data" in d: continue
        for f in fs:
            if f.endswith(exts): yield os.path.join(d, f)
class Manifest(unittest.TestCase):
    def test_mv3_and_minimal_permissions(self):
        self.assertEqual(M["manifest_version"], 3)
        self.assertEqual(sorted(M["permissions"]), ["activeTab", "alarms", "scripting", "storage"])
        self.assertEqual(sorted(M["host_permissions"]), ["https://api.ashbyhq.com/*", "https://api.lever.co/*", "https://boards-api.greenhouse.io/*"])
        self.assertEqual(M["optional_host_permissions"], ["https://*/*"])
        for banned in ("tabs", "history", "cookies", "webRequest", "downloads", "identity", "nativeMessaging", "<all_urls>"):
            self.assertNotIn(banned, M["permissions"] + M["host_permissions"])
    def test_csp_not_weakened(self):
        csp = M["content_security_policy"]["extension_pages"]
        self.assertEqual(csp, "script-src 'self'; object-src 'self'")
        for bad in ("unsafe-eval", "unsafe-inline", "http:", "*"): self.assertNotIn(bad, csp)
    def test_no_remote_code_or_external_messaging(self):
        self.assertNotIn("externally_connectable", M); self.assertNotIn("web_accessible_resources", M)
        for f in own_files((".js", ".html")):
            s = open(f, encoding="utf-8").read()
            self.assertIsNone(re.search(r"<script[^>]+src=[\"']https?:", s), f)
            self.assertIsNone(re.search(r"\b(eval|new Function)\s*\(", s), f)
            self.assertIsNone(re.search(r"\.(innerHTML|outerHTML)\s*=|insertAdjacentHTML|document\.write", s), f)
            self.assertNotIn("onMessageExternal", s, f)
    def test_message_handlers_check_sender(self):
        for f in own_files((".js",)):
            s = open(f, encoding="utf-8").read()
            for m in re.finditer(r"onMessage\.addListener\(\s*\(([^)]*)\)\s*=>\s*\{([^\n]*\n?[^\n]*)", s):
                self.assertIn("sender.id", m.group(2), f + ": message handler must check sender.id")
    def test_no_storage_sync_and_no_analytics(self):
        for f in own_files((".js", ".html")):
            s = open(f, encoding="utf-8").read()
            self.assertNotIn("storage.sync", s, f)
            self.assertIsNone(re.search(r"google-analytics|gtag\(|sentry|mixpanel|segment\.com|amplitude", s, re.I), f)
    def test_network_hosts_are_only_documented_ones(self):
        allowed = ("boards-api.greenhouse.io", "api.lever.co", "api.ashbyhq.com", "getlanternhire.com", "greenhouse.io", "lever.co", "ashbyhq.com", "www.w3.org", "schema.org", "linkedin.com", "mailto", "chromewebstore.google.com", "support.google.com", "example", "127.0.0.1", "localhost", "www.google.com", "google.com", "duckduckgo.com", "bing.com", "wikipedia.org")
        for f in own_files((".js",)):
            s = open(f, encoding="utf-8").read()
            for m in re.finditer(r"fetch\(\s*[\"'`](https?://[^/\"'`$]+)", s):
                host = re.sub(r"^https?://", "", m.group(1))
                self.assertTrue(any(host == a or host.endswith("." + a) for a in allowed), f + " fetches an undocumented host: " + host)
class Vendor(unittest.TestCase):
    def test_every_vendor_file_is_listed_and_licensed(self):
        vdir = os.path.join(EXT, "vendor"); listing = open(os.path.join(vdir, "VERSIONS.txt"), encoding="utf-8").read()
        for f in os.listdir(vdir):
            if f.endswith((".js", ".mjs")): self.assertIn(f, listing, f + " is not listed in VERSIONS.txt")
        lic = [f for f in os.listdir(vdir) if "LICENSE" in f]; self.assertGreaterEqual(len(lic), 3)
        for l in lic: self.assertIn(l, listing, l)
    def test_psl_marks_shared_hosts(self):
        out = subprocess.run(["node", "-e", "const P=require('./extension/vendor/psl.min.js');const a=P.parse('x.vercel.app'),b=P.parse('x.acme.com');console.log(P.privateSuffixes.indexOf(a.tld)>=0, P.privateSuffixes.indexOf(b.tld)>=0)"], cwd=ROOT, capture_output=True, text=True).stdout.split()
        self.assertEqual(out, ["true", "false"])
if __name__ == "__main__": unittest.main()
