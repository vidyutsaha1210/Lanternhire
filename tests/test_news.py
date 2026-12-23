import os
import sys
import unittest
from urllib.parse import urlsplit

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
import build_news as n  # noqa: E402

US = {"results": [
    {"title": "Weighted selection for H-1B", "abstract": "", "type": "Proposed Rule", "publication_date": "2026-11-01", "html_url": "https://www.federalregister.gov/d/1"},
    {"title": "Prevailing wage method", "abstract": "", "type": "Rule", "publication_date": "2026-12-11", "effective_on": "2027-02-09", "html_url": "https://www.federalregister.gov/d/2"},
    {"title": "Passport fees", "abstract": "", "type": "Rule", "publication_date": "2026-12-01", "html_url": "https://www.federalregister.gov/d/3"},
    {"title": "H-1B from elsewhere", "abstract": "", "type": "Rule", "publication_date": "2026-12-01", "html_url": "https://evil.example/x"}]}
UK = {"links": {"documents": [{"title": "Statement of changes HC 1", "base_path": "/government/publications/hc1", "public_updated_at": "2026-09-01T00:00:00Z"}]}}
CA = {"feed": {"entry": [{"title": "New work permit rule", "publishedDate": "2026-10-16T11:00:00-04:00", "link": "https://www.canada.ca/a", "teaser": ""}]}}


def get(url):
    return {"www.federalregister.gov": US, "www.gov.uk": UK}.get(urlsplit(url).hostname, CA)


class T(unittest.TestCase):
    def test_keeps_only_work_visa_items_from_official_hosts_and_takes_status_from_the_source(self):
        items = n.build({}, get, "2026-12-23")["items"]
        self.assertEqual([i["url"][-1] for i in items if i["c"] == "US"], ["2", "1"])
        self.assertEqual({i["kind"] for i in items}, {"rule", "proposed", "statement", "announcement"})

    def test_a_broken_feed_keeps_the_earlier_items(self):
        first = n.build({}, get, "2026-12-23")

        def broken(url):
            if urlsplit(url).hostname == "www.gov.uk":
                raise OSError("down")
            return get(url)

        second = n.build(first, broken, "2026-12-24")
        self.assertEqual(len([i for i in second["items"] if i["c"] == "UK"]), 1)
        self.assertEqual(second["checked"]["UK"], "2026-12-23")
        self.assertEqual({i["seen"] for i in second["items"]}, {"2026-12-23"})


if __name__ == "__main__":
    unittest.main()
