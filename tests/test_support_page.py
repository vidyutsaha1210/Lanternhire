"""Support page, popup footer link and shared button style (2.3.0)."""
import os, re, unittest
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def read(p): return open(os.path.join(ROOT, p), encoding="utf-8").read()

class SupportPage(unittest.TestCase):
    def setUp(self): self.s = read("site/support/index.html")
    def test_feedback_and_reviews_present(self):
        self.assertIn("Report a bug", self.s); self.assertIn("Email feedback", self.s)
        self.assertIn("mailto:hello@getlanternhire.com?subject=Lanternhire%20bug%20report", self.s); self.assertNotIn("github.com", self.s)
        self.assertIn("mailto:", self.s)
        self.assertIn("Leave a review", self.s); self.assertIn("Read reviews", self.s)
        self.assertRegex(self.s, r"chromewebstore\.google\.com/detail/lanternhire/[a-z]+/reviews")
        self.assertIn("never offer anything in return for a review", self.s)
    def test_no_donation_block_until_owner_supplies_link_and_amounts(self):
        import importlib.util
        sp = importlib.util.spec_from_file_location("b", os.path.join(ROOT, "tools", "build_site_pages.py")); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
        if not (m.PAYPAL_URL or m.UPI_QR):
            self.assertNotIn("Support Lanternhire", self.s); self.assertNotIn("paypal", self.s.lower())
        else:
            self.assertIn("Support Lanternhire", self.s); self.assertIn("never changes a result", self.s)
    def test_generic_wording_no_internals_no_location(self):
        low = self.s.lower()
        for bad in ("poland", "citi", "google account", "needs a github account", "never sees your payment"):
            self.assertNotIn(bad, low)
    def test_reduced_motion_respected(self): self.assertIn("prefers-reduced-motion", self.s)

class GenericContact(unittest.TestCase):
    """2.3.0: public pages show one generic contact address, no personal name and no personal profile link."""
    ADDR = "hello@getlanternhire.com"
    def pages(self):
        import glob
        return sorted(glob.glob(os.path.join(ROOT, "site", "**", "*.html"), recursive=True))
    def test_no_name_or_profile_on_any_site_page(self):
        for f in self.pages():
            t = open(f, encoding="utf-8").read()
            self.assertNotIn("Vidyut", t.replace("vidyutsaha1210", ""), f)
            self.assertNotIn("linkedin.com/in/", t, f)
            self.assertNotIn("gmail.com", t, f)
            self.assertNotIn("github.com", t, f)
    def test_contact_address_on_main_pages(self):
        for rel in ("index.html", "privacy-policy/index.html", "terms/index.html", "support/index.html"):
            self.assertIn(self.ADDR, read("site/" + rel), rel)
    def test_extension_and_docs_use_generic_address(self):
        for rel in ("extension/popup.js", "extension/lib/sponsor.js", "docs/privacy-policy.md"):
            t = read(rel); self.assertIn(self.ADDR, t, rel); self.assertNotIn("gmail.com", t, rel)
        for rel in ("docs/privacy-policy.md", "docs/store-listing.md"):
            self.assertNotIn("Owner: Vidyut", read(rel), rel)

class SupportCardWhenConfigured(unittest.TestCase):
    """Builds the pages in memory with placeholder links (nothing written) and checks the approved card."""
    def build(self):
        import importlib.util
        sp = importlib.util.spec_from_file_location("b2", os.path.join(ROOT, "tools", "build_site_pages.py")); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
        m.PAYPAL_URL = "https://www.paypal.me/EXAMPLE"; m.UPI_QR = "/support/upi.png"
        out = {}; m.write = lambda path, text: out.__setitem__(path, text)
        m.main(); return out["support/index.html"]
    def test_two_methods_one_suggested_amount_no_low_options(self):
        s = self.build()
        self.assertEqual(len(re.findall(r'class="band( upi)?"', s)), 2)  # UPI and PayPal only
        self.assertIn("India: pay with UPI", s); self.assertIn("Everywhere else: pay with PayPal", s)
        self.assertIn("&#8377;499</b>", s)  # suggested rupee amount
        self.assertEqual(s.count("paypal.me/EXAMPLE/"), 3)
        for a in (5, 10, 25): self.assertIn(f"/EXAMPLE/{a}USD", s)
        for low in ("/1USD", "/2USD", "/3USD", "&#8377;99<", "&#8377;99,"): self.assertNotIn(low, s)
        self.assertEqual(s.count("pill rec"), 1); self.assertIn("$10 &middot; suggested", s)
        self.assertIn('src="/support/upi.png"', s); self.assertIn("never changes a result", s)

class SharedStyles(unittest.TestCase):
    def test_popup_footer_link(self):
        h = read("extension/popup.html"); self.assertIn('href="https://getlanternhire.com/support/"', h); self.assertIn("Feedback and reviews", h)
    def test_popup_footer_is_outside_app_so_it_survives_redraws(self):
        h = read("extension/popup.html"); self.assertLess(h.index('id="app"'), h.index('id="foot"'))
    def test_extension_primary_button_is_pill_gradient(self):
        c = read("extension/theme.css"); self.assertIn("button.btn.primary", c); self.assertIn("999px", c); self.assertIn("prefers-reduced-motion", c)
    def test_every_site_page_has_the_button_style(self):
        for root, _, files in os.walk(os.path.join(ROOT, "site")):
            for f in files:
                if f.endswith(".html") and not f.startswith("google"):
                    self.assertIn("linear-gradient(120deg,#9aa6ff", open(os.path.join(root, f), encoding="utf-8").read(), os.path.join(root, f))
    def test_tiles_keep_labels_and_icons(self):
        c = read("extension/popup.css")
        for i in ("save-job", "open-tracker", "open-permit", "open-compare", "quick-copy", "fill-details", "find-people", "cover-letter"): self.assertIn("#" + i, c)
if __name__ == "__main__": unittest.main()
