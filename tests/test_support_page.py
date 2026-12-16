"""Support page, popup footer link and shared button style (2.3.0)."""
import os, re, unittest
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def read(p): return open(os.path.join(ROOT, p), encoding="utf-8").read()

class SupportPage(unittest.TestCase):
    def setUp(self): self.s = read("site/support/index.html")
    def test_feedback_and_reviews_present(self):
        self.assertIn("Report a bug", self.s); self.assertIn("Email feedback", self.s)
        self.assertIn("https://github.com/vidyutsaha1210/Lanternhire/issues/new?title=", self.s)
        self.assertIn("mailto:", self.s)
        self.assertIn("Leave a review", self.s); self.assertIn("Read reviews", self.s)
        self.assertRegex(self.s, r"chromewebstore\.google\.com/detail/lanternhire/[a-z]+/reviews")
        self.assertIn("never offer anything in return for a review", self.s)
    def test_no_donation_block_until_owner_supplies_link_and_amounts(self):
        import importlib.util
        sp = importlib.util.spec_from_file_location("b", os.path.join(ROOT, "tools", "build_site_pages.py")); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
        if not (m.PAYPAL_URL and m.AMOUNTS):
            self.assertNotIn("Support Lanternhire", self.s); self.assertNotIn("paypal", self.s.lower())
        else:
            self.assertIn("Support Lanternhire", self.s); self.assertIn("never changes a result", self.s)
    def test_generic_wording_no_internals_no_location(self):
        low = self.s.lower()
        for bad in ("poland", "citi", "google account", "needs a github account", "never sees your payment"):
            self.assertNotIn(bad, low)
    def test_reduced_motion_respected(self): self.assertIn("prefers-reduced-motion", self.s)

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
