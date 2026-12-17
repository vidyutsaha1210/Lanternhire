"""Company sponsor pages (pilot). Original wording. Every fact is read from the shipped list files and list-dates.json.
A page states only what the official lists show: found (exact normalised name) or no entry under that exact name.
Display names are curated; each page also shows the list name the match was made on."""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from normalize import normalize_company  # noqa: E402
import site_guides  # noqa: E402

E = html.escape
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDER = ["us", "uk", "ca", "nl", "dk", "fi", "ie"]
NAMES = site_guides.NAMES

# (display name, key exactly as in data/sponsors_us.json). Chosen from the largest US entries; well-known employers only.
PILOT = [  # from the largest US entries first, then the second batch below
    ("Amazon.com Services", "amazoncom services"), ("Apple", "apple"), ("Google", "google"),
    ("Cognizant Technology Solutions US", "cognizant technology solutions us"), ("Deloitte Consulting", "deloitte consulting"),
    ("Tata Consultancy Services", "tata consultancy services"), ("Microsoft", "microsoft"), ("Meta Platforms", "meta platforms"),
    ("Infosys", "infosys"), ("Amazon Web Services", "amazon web services"), ("NVIDIA", "nvidia"), ("Tesla", "tesla"),
    ("Accenture", "accenture"), ("JPMorgan Chase", "jpmorgan chase"), ("Salesforce", "salesforce"), ("HCL America", "hcl america"),
    ("Capgemini America", "capgemini america"), ("Cisco Systems", "cisco systems"), ("IBM", "ibm"), ("Wipro", "wipro"),
    ("Intel", "intel"), ("Oracle America", "oracle america"), ("Adobe", "adobe"), ("Goldman Sachs", "goldman sachs"),
    ("Intuit", "intuit"), ("DoorDash", "doordash"), ("Uber Technologies", "uber technologies"), ("LinkedIn", "linkedin"),
    ("eBay", "ebay"), ("Bloomberg", "bloomberg"), ("Mastercard Technologies", "mastercard technologies"),
    ("ServiceNow", "servicenow"), ("Databricks", "databricks"), ("Capital One Services", "capital one services"),
    ("Ford Motor", "ford motor"), ("General Motors", "general motors"), ("Morgan Stanley Services Group", "morgan stanley services group"),
    ("Palo Alto Networks", "palo alto networks"), ("Applied Materials", "applied materials"), ("ByteDance", "bytedance"),
    # second batch: well-known employers found on at least one official list under exactly this normalised name
    ("Vodafone", "vodafone"), ("BP", "bp"), ("GSK", "gsk"), ("Rolls-Royce", "rolls royce"), ("BAE Systems", "bae systems"),
    ("Revolut", "revolut"), ("Spotify", "spotify"), ("Adyen", "adyen"), ("Stripe", "stripe"), ("Shopify", "shopify"),
    ("Royal Bank of Canada", "royal bank of canada"), ("IKEA", "ikea"), ("Ericsson", "ericsson"), ("Novo Nordisk", "novo nordisk"),
    ("LEGO", "lego"), ("Pandora", "pandora"), ("Carlsberg", "carlsberg"), ("Ryanair", "ryanair"), ("Workday", "workday"),
    ("Zendesk", "zendesk"), ("Pfizer", "pfizer"), ("KPMG", "kpmg"), ("PricewaterhouseCoopers", "pricewaterhousecoopers"),
    ("Ernst & Young", "ernst young"), ("Boston Consulting Group", "boston consulting group"), ("PayPal", "paypal"),
    ("Qualcomm", "qualcomm"), ("Netflix", "netflix"), ("American Express", "american express"), ("Deutsche Bank", "deutsche bank"),
    ("UBS", "ubs"), ("Deloitte", "deloitte"), ("Klarna", "klarna"), ("Atlassian", "atlassian"), ("AstraZeneca", "astrazeneca"),
    ("Novartis", "novartis"), ("Siemens", "siemens"), ("Nokia", "nokia"), ("Airbnb", "airbnb"), ("Lyft", "lyft"),
    ("HubSpot", "hubspot"), ("Amazon UK Services", "amazon uk services"),
]


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def load():
    data = {}
    for c in ORDER:
        p = os.path.join(ROOT, "extension", "data", f"sponsors_{c}.json")
        data[c] = json.load(open(p, encoding="utf-8"))
    return data


def entries(data):
    """Pilot entries that really exist on at least one list (a missing key is a build error, never a silent skip)."""
    out = []
    for name, key in PILOT:
        if not any(key in data[c] for c in ORDER):
            raise SystemExit(f"pilot company not on any list: {key}")
        out.append((name, key, slug(name)))
    return out


def lookup(data, key):
    found, missing = [], []
    for c in ORDER:
        e = data[c].get(key)
        (found if e else missing).append((c, e))
    return found, missing


def page_parts(name, key, data, dates, store):
    found, missing = lookup(data, key)
    rows = []
    for c, e in found:
        m = dates.get(f"sponsors_{c}.json") or {}
        s = m.get("source_url", "")
        link = f'<a href="{E(s)}" rel="noopener">source</a>' if s.startswith("https://") else ""
        if c == "us":
            det = f'{e["n"]} certified labor condition applications in the data we read (latest year {e["last_year"]}). A certified application is not an approved visa.'
        else:
            routes = ", ".join(e.get("routes", []))
            det = f'{e["n"]} listed {"entry" if e["n"] == 1 else "entries"}' + (f": {E(routes)}" if routes else "") + "."
        rows.append(f'<div class="lr"><h3>{E(NAMES[c])}</h3><p>{E(site_guides.LIST_KIND[c])}</p><p>{det}</p>'
                    f'<p class="src">Built {E(m.get("date", ""))}{" &middot; " + link if link else ""}</p></div>')
    names = [NAMES[c] for c, _ in found]
    miss = [NAMES[c] for c, _ in missing]
    if len(names) == 1:
        short = f"{name} appears on the {names[0]} list, under the name &ldquo;{E(key)}&rdquo;."
    else:
        short = f"{name} appears on {len(names)} official lists: " + ", ".join(names) + f", under the name &ldquo;{E(key)}&rdquo;."
    short += " A listing shows past or current sponsorship or certification. It is not a promise for a particular job."
    ie_p = ('<p>The Irish list is statistics of employment permits issued to companies, not a register of sponsors.</p>'
            if any(c == "ie" for c, _ in found) else "")
    miss_p = ""
    if miss:
        miss_p = (f"<p>No entry under this exact name in: {E(', '.join(miss))}. A company can use a different legal name in another country, "
                  'so use the <a href="/sponsor-check/">company sponsor check</a> to try other spellings.</p>')
    faq = [("Does being listed mean " + name + " will sponsor me?",
            "No. A list shows past or current sponsorship, or certification, not a promise for a particular job. Always confirm with the employer and the official immigration page."),
           (f"What if I cannot find {name} on a list?",
            "The company may use another legal name in that country, or may not sponsor. Lanternhire matches the same normalised name or a documented safe variant, and never guesses with partial matches.")]
    body = (f'<p class="muted"><a href="/sponsors/">Company sponsor pages</a> &rsaquo; {E(name)}</p>'
            f"<h1>Does {E(name)} sponsor visas?</h1>"
            '<p class="muted">Checked against official government lists. Free guidance, not legal advice.</p>'
            f'<div class="card res ok"><h2>Short answer</h2><p>{short}</p></div>'
            '<div class="card"><h2>What the lists show</h2>'
            + "".join(rows) + ie_p + miss_p + "</div>"
            + site_guides.faq_html(faq) + site_guides.cta(store)
            + '<p class="src">Data from the official lists named above, rebuilt automatically. Credits are on the <a href="/data-sources/">data sources page</a>.</p>')
    return body, faq


def hub_body(items):
    lis = "".join(f'<li><a href="/sponsors/{s}/">{E(n)}</a></li>' for n, _k, s in sorted(items))
    return ("<h1>Companies that sponsor visas</h1>"
            '<p class="muted">Pick a company to see which official lists it appears on. This pilot covers well-known employers, including some of the largest US sponsors. Free guidance, not legal advice.</p>'
            f'<div class="card"><h2>Companies</h2><ul class="grid">{lis}</ul></div>'
            '<div class="card"><h2>Not in the list?</h2><p>Use the free <a href="/sponsor-check/">company sponsor check</a> for any company name, in seven countries.</p></div>')


def breadcrumb(name, path, base):
    items = [("Lanternhire", base + "/")]
    if name:
        items += [("Company sponsor pages", base + "/sponsors/"), (name, base + path)]
    else:
        items += [("Company sponsor pages", base + path)]
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}
