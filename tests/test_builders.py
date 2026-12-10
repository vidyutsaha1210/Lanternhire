import csv
import os
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "tools"))
import openpyxl
from sponsor_list import aggregate
import build_sponsors_uk as uk
import build_sponsors_ca as ca
import build_sponsors_us as us
import build_sponsors_nl as nl
import build_sponsors_fi as fi
import build_sponsors_dk as dk
import build_sponsors_ie as ie
import datetime


class T(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.TemporaryDirectory()
        self.addCleanup(self.d.cleanup)

    def p(self, n):
        return os.path.join(self.d.name, n)

    def test_uk_csv(self):
        path = self.p("uk.csv")
        with open(path, "w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f)
            w.writerow(["Organisation Name", "Town/City", "County", "Type & Rating", "Route"])
            w.writerow(["Acme Ltd", "London", "", "Worker (A rating)", "Skilled Worker"])
            w.writerow(["ACME Limited", "Leeds", "", "Worker (A rating)", "Global Business Mobility: Senior or Specialist Worker"])
            w.writerow(["ACME, Ltd.", "Leeds", "", "Worker (A rating)", "Skilled Worker"])
            w.writerow(["The Café Group plc", "Bath", "", "Worker (A rating)", "Skilled Worker"])
        r = aggregate(path, uk.NAME_H, uk.ROUTE_H)
        self.assertEqual(r["acme"]["n"], 3)
        self.assertEqual(len(r["acme"]["routes"]), 2)
        self.assertEqual(r["cafe group"], {"n": 1, "routes": ["Skilled Worker"]})

    def test_uk_link_discovery(self):
        html = '<a href="https://assets.publishing.service.gov.uk/media/abc/SP_-_Register_-_2026-12-04.csv">x</a>'
        self.assertTrue(uk.find_csv_url(html).endswith("2026-12-04.csv"))

    def test_ca_xlsx_with_title_rows(self):
        path = self.p("ca.xlsx")
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.append(["Employers who were issued a positive LMIA 2026Q2"])
        ws.append([])
        ws.append(["Province/Territory", "Program Stream", "Employer", "Address", "Occupation", "Incorporate Status", "Approved LMIAs", "Approved Positions"])
        ws.append(["Ontario", "High Wage", "Maple Corp.", "1 St", "Cook", "", 1, 2])
        ws.append(["Quebec", "Agricultural Stream", "Maple Corporation", "2 St", "Farm", "", 1, 1])
        ws.append(["Quebec", "High Wage", "Ferme Côté Inc", "3 St", "Farm", "", 1, 1])
        wb.save(path)
        r = aggregate(path, ca.NAME_H, ca.ROUTE_H)
        self.assertEqual(r["maple"], {"n": 2, "routes": ["Agricultural Stream", "High Wage"]})
        self.assertIn("ferme cote", r)

    def test_ca_pick_latest(self):
        base = "https://x/download/"
        urls = [base + "tfwp_2025q4_pos_en.xlsx", base + "tfwp_2026q2_pos_fr.xlsx",
                base + "tfwp_2026q2_pos_en.xlsx", base + "tfwp_2026q1_pos_en.xlsx"]
        self.assertTrue(ca.pick_latest(urls).endswith("tfwp_2026q2_pos_en.xlsx"))

    def test_us_certified_only(self):
        path = self.p("lca.xlsx")
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.append(["CASE_NUMBER", "CASE_STATUS", "RECEIVED_DATE", "DECISION_DATE", "VISA_CLASS", "EMPLOYER_NAME"])
        ws.append(["I-1", "Certified", "2025-10-01", "2025-10-08", "H-1B", "Globex Corporation"])
        ws.append(["I-2", "Certified", "2025-10-02", "2025-10-09", "H-1B", "GLOBEX, INC."])
        ws.append(["I-3", "Denied", "2025-10-02", "2025-10-09", "H-1B", "Globex Inc"])
        ws.append(["I-4", "Certified - Withdrawn", "2025-10-02", "2025-10-09", "H-1B", "Initech LLC"])
        ws.append(["I-5", "Withdrawn", "2025-10-02", "2025-10-09", "E-3 Australian", "Initech LLC"])
        wb.save(path)
        acc = {}
        us.count_file(path, 2026, acc)
        self.assertEqual(acc, {"globex": {"n": 2, "last_year": 2026}})
        us.count_file(path, 2025, acc)
        self.assertEqual(acc["globex"], {"n": 4, "last_year": 2026})

    def test_us_discovery_and_choice(self):
        html = ('<a href="/sites/dolgov/files/ETA/oflc/pdfs/FY26Q4/LCA_Disclosure_Data_FY2026_Q4.xlsx">a</a>'
                '<a href="/sites/dolgov/files/ETA/oflc/pdfs/LCA_Disclosure_Data_FY2026_Q3.xlsx">b</a>'
                '<a href="/sites/dolgov/files/ETA/oflc/pdfs/LCA_Disclosure_Data_FY2025_Q4.xlsx">c</a>'
                '<a href="/sites/dolgov/files/ETA/oflc/pdfs/LCA_Disclosure_Data_FY2025_Q3.xlsx">d</a>')
        urls = us.discover(html)
        self.assertEqual(len(urls), 4)
        ch = us.choose(urls)
        self.assertEqual([us.fy_q(u) for u in ch], [(2026, 4), (2025, 4)])

    def test_nl_html_register(self):
        html = ('<html><body><table><thead><tr><th>Organisation</th><th>KVK (Chamber of Commerce) number</th></tr></thead><tbody>'
                '<tr><td>"Aa-Dee" Machinefabriek en Staalbouw Nederland B.V.</td><td>16051874</td></tr>'
                '<tr><td>Philips  N.V.</td><td>1</td></tr><tr><td>PHILIPS B.V.</td><td>2</td></tr>'
                '<tr><td>&amp;Samhwa B.V.</td><td>3</td></tr></tbody></table></body></html>')
        res = '<table><tr><th>Organisation</th><th>KVK</th></tr><tr><td>Philips NV</td><td>1</td></tr></table>'
        self.assertEqual(len(nl.parse_names(html)), 4)
        r = nl.aggregate_pages({"Work": html, "Research": res})
        self.assertEqual(r["philips"], {"n": 3, "routes": ["Research", "Work"]})
        self.assertIn("aa dee machinefabriek en staalbouw nederland", r)
        self.assertIn("samhwa", r)
        with self.assertRaises(RuntimeError):
            nl.parse_names("<table><tr><td>x</td></tr></table>")

    def test_fi_certified_employers(self):
        html = ('<table><tr><th>Employer</th><th>Business ID</th><th>Date of issue</th><th>Date of expiry</th></tr>'
                '<tr><td>Nokia Oyj</td><td>0112038-9</td><td>1.3.2024</td><td>1.3.2029</td></tr>'
                '<tr><td>Old Oy</td><td>1</td><td>1.1.2019</td><td>1.1.2024</td></tr>'
                '<tr><td>Nokia  Oyj</td><td>0112038-9</td><td>2.3.2024</td><td>2.3.2029</td></tr></table>')
        r = fi.aggregate(html, today=datetime.date(2026, 12, 10))
        self.assertEqual(r["nokia oyj"]["n"], 2)
        self.assertNotIn("old", r); self.assertNotIn("old oy", r)
        with self.assertRaises(RuntimeError):
            fi.parse_rows("<table><tr><td>x</td></tr></table>")


    def test_dk_certified_companies(self):
        html = ('<table><tr><th>Name of company</th><th>CVR no.</th></tr>'
                '<tr><td>3Shape A/S</td><td>25553489</td></tr><tr><td>&amp;TRADITION A/S</td><td>18169304</td></tr>'
                '<tr><td>3Shape  A/S</td><td>25553489</td></tr></table>')
        r = dk.aggregate(html)
        self.assertEqual(sum(v["n"] for v in r.values()), 3)
        self.assertEqual(len(r), 2)
        with self.assertRaises(RuntimeError):
            dk.parse_names("<table><tr><td>x</td></tr></table>")


    def test_ie_company_statistics(self):
        base = "https://www.enterprise.gov.ie/en/publications/employment-permit-statistics-2026.html"
        html = ('<a href="/en/publications/publication-files/employment-permits-issued-to-companies-2026.xlsx">x</a>'
                '<a href="/en/publications/publication-files/permits-by-county-2026.xlsx">y</a>')
        self.assertEqual(ie.company_links(html, base),
                         ["https://www.enterprise.gov.ie/en/publications/publication-files/employment-permits-issued-to-companies-2026.xlsx"])
        p = os.path.join(self.d.name, "ie.xlsx")
        wb = openpyxl.Workbook(); ws = wb.active
        ws.append(["Permits issued to companies 2026"]); ws.append(["Employer Name", "Permits"])
        ws.append(["Google Ireland Limited", 5]); ws.append(["Google Ireland Limited", 2]); ws.append(["Intel Ireland Ltd", 1])
        wb.save(p)
        r = ie.aggregate(p)
        self.assertEqual(sum(v["n"] for v in r.values()), 3)
        ws2 = openpyxl.Workbook(); ws2.active.append(["a", "b"]); q = os.path.join(self.d.name, "bad.xlsx"); ws2.save(q)
        with self.assertRaises(ValueError):
            ie.aggregate(q)


if __name__ == "__main__":
    unittest.main()
