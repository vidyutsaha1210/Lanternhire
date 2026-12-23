"""Guide pages and the company lookup page for the website (called from build_site_pages.py).
Wording is the project's own. Facts about the product come from the extension's code and changelog; facts about lists
(dates, row counts, source links) are read from extension/data/list-dates.json, never typed by hand. No statistics from third parties.
"""
import html
import json
import os

E = html.escape
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

NAMES = {"us": "United States", "uk": "United Kingdom", "ca": "Canada", "nl": "Netherlands", "dk": "Denmark", "fi": "Finland", "ie": "Ireland"}

# What each list is, in plain words (matches the wording in the extension and on /data-sources/).
LIST_KIND = {
    "uk": "Home Office register of licensed sponsors (Worker and Temporary Worker routes)",
    "ca": "Employment and Social Development Canada, Temporary Foreign Worker Program positions data",
    "nl": "IND public register of recognised sponsors",
    "us": "Department of Labor labor condition application (LCA) disclosure data, certified cases only. A certified application is not an approved visa",
    "dk": "SIRI list of certified companies (Fast-Track)",
    "fi": "Migri list of certified employers",
    "ie": "Department of Enterprise, Trade and Employment statistics of employment permits issued to companies. Not a sponsor register",
}


def list_dates():
    p = os.path.join(ROOT, "extension", "data", "list-dates.json")
    try:
        return json.load(open(p, encoding="utf-8"))
    except Exception:
        return {}


def faq_ld(faq):
    return {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}


def faq_html(faq):
    return "<h2>Common questions</h2>" + "".join(f'<div class="card"><h3>{E(q)}</h3><p>{E(a)}</p></div>' for q, a in faq)


def cta(store):
    return (f'<div class="card"><h2>Check a real job in one click</h2><p>Lanternhire is a free Chrome extension. Open a job posting, click it, and read the result. '
            f'It runs on your device, needs no account and sends nothing about you anywhere.</p><p><a class="pill" href="{E(store)}" rel="noopener">Add Lanternhire to Chrome</a></p></div>')


# ---------------------------------------------------------------- guide 1: is this job real
REAL_FAQ = [
    ("Is an old job posting always fake?", "No. A job can be real and old, or fake and new. Age alone does not show that a job is closed, so Lanternhire does not count it against a posting by itself."),
    ("Can a tool prove a job is real?", "No. Lanternhire gives a judgement from public clues and says why. Treat it as a hint, then check the company's own hiring page."),
    ("What should I do if a posting asks me to pay?", "Do not pay. Employers normally cover equipment, training and background checks. You can report a job scam to your national fraud service."),
    ("Does Lanternhire send my details anywhere?", "It runs only when you click it. Your resume, answers and saved jobs stay on your device. To check a job it looks up the company name on public hiring pages and official lists."),
]


def guide_real(store):
    o = ["<h1>How to tell if a job posting is real</h1>",
         '<p class="muted">No single sign proves it. These are the clues Lanternhire looks at, so you can also check them by hand.</p>',
         '<div class="card"><h2>1. Is it on the company\'s own hiring page?</h2>'
         "<p>This is the strongest clue. Search for the company's name and its careers page, and look for the same job title there. A job that is listed on the employer's own page is usually still open. "
         "A job that is several weeks old and missing from that page is often already closed. A listing on a job board alone does not show that the employer still has the opening.</p></div>",
         '<div class="card"><h2>2. What do the dates say?</h2>'
         "<p>Some postings carry an end date in their own data. If that date has passed, the posting is closed. The posted date helps too, but a posting's age alone does not show that the job is closed, "
         "and a recent date alone does not show that it is open.</p></div>",
         '<div class="card"><h2>3. Has the company posted the same job again and again?</h2>'
         "<p>The same company posting the same title several times, weeks apart, can be a sign of a ghost job: a listing with no active opening behind it. "
         "Lanternhire counts only what you have seen yourself, and keeps that count on your device.</p></div>",
         '<div class="card"><h2>4. Scam warning signs in the text</h2><p>Lanternhire looks for patterns that government fraud pages describe. Be careful if a posting:</p><ul>'
         "<li>asks you to buy equipment or a kit yourself, even with a promise to repay you</li>"
         "<li>asks for a fee for training, registration, application or processing</li>"
         "<li>asks you to pay for your own background or security check</li>"
         "<li>involves sending or depositing a cheque</li>"
         "<li>asks for bank details or an ID document very early, before any offer</li>"
         "<li>moves the interview to a messaging app such as WhatsApp or Telegram</li>"
         "<li>mentions wire transfers, gift cards, or receiving and forwarding money or packages</li>"
         "<li>gives a free web email address as the company contact</li>"
         "<li>promises high pay for no experience</li>"
         "<li>offers the job without any interview</li>"
         "<li>describes completing tasks for commission, recruiting others, or depositing money to unlock pay</li></ul>"
         '<p>To report a job scam: <a href="https://reportfraud.ftc.gov/" rel="noopener">United States</a>, '
         '<a href="https://reportcyberandfraud.canada.ca" rel="noopener">Canada</a>, <a href="https://www.reportfraud.police.uk/" rel="noopener">United Kingdom</a> (England, Wales and Northern Ireland; in Scotland call 101).</p></div>',
         '<div class="card"><h2>A quick routine before you apply</h2><ol>'
         "<li>Find the job on the company's own careers page.</li><li>Look at the posted date and any end date.</li>"
         "<li>Read the text for the warning signs above.</li><li>Never pay to get a job.</li></ol>"
         "<p>Lanternhire does these steps for you in one click and shows its reasons, so you can judge for yourself.</p></div>",
         faq_html(REAL_FAQ), cta(store)]
    return "\n".join(o)


# ---------------------------------------------------------------- guide 2: sponsorship
SPONSOR_FAQ = [
    ("Does being on a list mean the company will sponsor me?", "No. A list shows past or current sponsorship, or certification, not a promise for a particular job. Always confirm with the employer and the official immigration page."),
    ("What if my company is not on the list?", "The company may use another legal name, or may not sponsor. Lanternhire matches the same normalised name, or a documented safe variant such as a regional arm, and never guesses with partial matches."),
    ("Is the United States list a list of approved visas?", "No. It is built from certified labor condition applications published by the Department of Labor. A certified application is not an approved visa."),
    ("How often are the lists updated?", "The data is rebuilt from the official pages by an automatic job, and each list shows the date it was last built."),
]


def guide_sponsor(store):
    d = list_dates()
    rows = []
    for c in ["uk", "us", "ca", "nl", "dk", "fi", "ie"]:
        m = d.get(f"sponsors_{c}.json") or {}
        src = m.get("source_url", "")
        link = f'<a href="{E(src)}" rel="noopener">source</a>' if src.startswith("https://") else ""
        rows.append(f'<tr><td class="nw">{E(NAMES[c])}</td><td>{E(LIST_KIND[c])}</td><td class="nw">{E(str(m.get("rows", "")))}</td><td class="nw">{E(m.get("date", ""))}</td><td class="nw">{link}</td></tr>')
    o = ["<h1>Does this company sponsor visas?</h1>",
         '<p class="muted">Official government lists, matched the careful way. Free guidance, not legal advice.</p>',
         '<div class="card"><h2>Look a company up now</h2><p>Use the free <a href="/sponsor-check/">company sponsor check</a>. '
         "Type a company name, pick a country, and see whether it appears on that country's official list. Or browse the <a href=\"/sponsors/\">company sponsor pages</a>.</p></div>",
         '<div class="card"><h2>What the lists are</h2><div style="overflow-x:auto"><table><thead><tr><th>Country</th><th>List</th><th>Rows</th><th>Built</th><th>Link</th></tr></thead><tbody>'
         + "".join(rows) + "</tbody></table></div>"
         '<p class="src">Dates and row counts come from the last automatic build. Credits are on the <a href="/data-sources/">data sources page</a>.</p></div>',
         '<div class="card"><h2>How a match works</h2><p>A match means the same normalised company name (case, punctuation and endings such as Ltd or Inc are ignored), '
         "or a documented safe variant, such as a regional arm like &ldquo;Acme India&rdquo; matching &ldquo;Acme&rdquo;. It never uses partial or fuzzy matching. "
         "When a company is not found, similar listed names are shown as a hint only, so you can judge whether it is the same company.</p></div>",
         '<div class="card"><h2>What a listing does not tell you</h2><ul>'
         "<li>It does not promise a visa, or that a specific job will be sponsored.</li>"
         "<li>A company can sponsor under a different legal name than the one on the job page.</li>"
         "<li>Some lists are statistics of permits issued, not a register of sponsors. The Irish data is one of these.</li></ul></div>",
         '<div class="card"><h2>Next steps</h2><p>Read the documents and steps for the country on its page: '
         '<a href="/countries/">work permits and sponsorship by country</a>. Every fact there links to the official government page it comes from.</p></div>',
         faq_html(SPONSOR_FAQ), cta(store)]
    return "\n".join(o)


# ---------------------------------------------------------------- guide 3: autofill
FILL_FAQ = [
    ("Does it send my resume anywhere?", "No. The resume is read on your device with fixed rules, with no AI and no network. The profile stays on your device and you can delete it at any time."),
    ("Does it submit the application for me?", "Never. It does not press Submit. You read the form and send it yourself."),
    ("Will it answer the visa and diversity questions?", "No. Work-authorisation and visa questions, diversity and equal-opportunity questions, salary questions and passwords are always left for you, and listed so you can answer them."),
    ("Which sites does it work on?", "Application forms on the page you are on, and forms embedded from common hiring systems: Greenhouse, Lever, Ashby, Workable, SmartRecruiters, iCIMS, BambooHR, Jobvite, Breezy, Recruitee, Personio, Teamtailor and Workday. For an embedded form, Chrome asks once, from your click, to allow that one site."),
]


def guide_fill(store):
    o = ["<h1>Fill job applications from your resume, on your device</h1>",
         '<p class="muted">Add your resume once, check the profile it reads, and let the form fill itself. You stay in control.</p>',
         '<div class="card"><h2>How it works</h2><ol>'
         "<li>Add your resume in the extension. It reads it on your device into a profile: contact details, city and country, work history, education, skills and languages.</li>"
         "<li>Review the profile once and correct anything that looks wrong.</li>"
         "<li>On a job application page, press <b>Fill from my resume</b>.</li>"
         "<li>Read what was filled, what was left for you and what could not be matched. Then submit the form yourself.</li></ol></div>",
         '<div class="card"><h2>What it fills</h2><ul><li>Name, email, phone, links, city and country, including dropdowns</li>'
         "<li>Current company and title, and work history rows. It presses &ldquo;Add another&rdquo; when the page has fewer rows than your resume.</li>"
         "<li>Education rows and degree dropdowns, with dates written the way the page asks, including separate month and year boxes</li>"
         "<li>Your resume file, only when you press the button, and only into the resume upload field</li></ul></div>",
         '<div class="card"><h2>What it never does</h2><ul><li>It never presses Submit.</li><li>It never fills passwords.</li>'
         "<li>It never answers work-authorisation, visa, diversity, equal-opportunity or salary questions. It lists them for you instead.</li>"
         "<li>It skips hidden fields.</li></ul></div>",
         '<div class="card"><h2>Why this is different</h2><p>Some autofill tools keep your data on a server, or ask for access to every site you visit. '
         "Lanternhire runs only when you click it, keeps your data on your device, and asks for one site at a time when a form sits inside another site's frame. "
         "It is also free.</p></div>",
         faq_html(FILL_FAQ), cta(store)]
    return "\n".join(o)


GUIDES = [
    ("is-this-job-real", "How to tell if a job posting is real | Lanternhire", "Check the posting date, the company's own hiring page, reposts and scam warning signs before you apply. Free Chrome extension that does it in one click.", "Is this job real?", "Posting dates, the company's own page, reposts and scam signs.", guide_real, REAL_FAQ),
    ("does-company-sponsor-visas", "Does this company sponsor visas? Official lists | Lanternhire", "How to check whether an employer appears on official visa sponsor lists in the UK, US, Canada, Netherlands, Denmark, Finland and Ireland, and what a match means.", "Does this company sponsor visas?", "Official sponsor lists, matched carefully.", guide_sponsor, SPONSOR_FAQ),
    ("job-application-autofill", "Fill job applications from your resume | Lanternhire", "Autofill job application forms from your resume on your device. No account, nothing sent anywhere, never submits, never answers visa or diversity questions.", "Fill applications from your resume", "On your device, never submits for you.", guide_fill, FILL_FAQ),
]


def hub_body(store):
    cards = "".join(f'<div class="card"><h2><a href="/guides/{s}/">{E(h)}</a></h2><p>{E(d)}</p></div>' for s, _t, _d, h, d, _f, _q in GUIDES)
    return ("<h1>Job search guides</h1><p class=\"muted\">Short, plain guides from the people behind Lanternhire. Facts come from official sources.</p>"
            + cards + '<div class="card"><h2><a href="/sponsor-check/">Company sponsor check</a></h2><p>Type a company, pick a country, see if it is on the official list.</p></div>'
            + '<div class="card"><h2><a href="/check-offer/">Check a job offer before you pay</a></h2><p>Official pages to check an overseas offer or recruiting agent. English and Hindi.</p></div>'
            + '<div class="card"><h2><a href="/countries/">Work permits by country</a></h2><p>Routes, documents and processing times, with the official link next to each fact.</p></div>'
            + cta(store))


# ---------------------------------------------------------------- the lookup page
def sponsor_check_body(store):
    opts = "".join(f'<option value="{c}">{E(n)}</option>' for c, n in sorted(NAMES.items(), key=lambda x: x[1]))
    return ('<h1>Does this company sponsor visas?</h1>'
            '<p class="muted">Free check against official government lists. It runs in your browser: the company name you type is not sent anywhere.</p>'
            '<form id="sc-form" class="card" novalidate><p><label for="sc-company"><b>Company name</b></label><br>'
            '<input id="sc-company" name="company" type="text" autocomplete="off" maxlength="120" placeholder="e.g. Acme Ltd" required></p>'
            f'<p><label for="sc-country"><b>Country</b></label><br><select id="sc-country" name="country">{opts}</select></p>'
            '<p><button id="sc-go" type="submit" class="pill">Check</button></p></form>'
            '<div id="sc-out" role="status" aria-live="polite"></div>'
            '<noscript><p>This check needs JavaScript. The lists and their sources are on the <a href="/guides/does-company-sponsor-visas/">sponsor guide</a>.</p></noscript>'
            '<div class="card"><h2>How to read the result</h2><ul>'
            "<li>Listed means the company appears on that country's official list. It is not a promise of a visa or a job.</li>"
            "<li>No match means the exact name is not on that list. The company may use another legal name, or may not sponsor.</li>"
            "<li>The Irish data is permit statistics, not a sponsor register.</li></ul>"
            '<p>Read <a href="/guides/does-company-sponsor-visas/">how matching works</a>. Free guidance, not legal advice.</p></div>'
            '<div class="card"><h2>Which lists are checked</h2><ul>'
            + "".join(f"<li><b>{E(NAMES[c])}:</b> {E(LIST_KIND[c])}</li>" for c in ["uk", "us", "ca", "nl", "dk", "fi", "ie"]) + "</ul>"
            "<p>Each country keeps its own list, so a company can be listed in one country and absent in another.</p>"
            '<p>A match is made on the company name after spelling variants such as Ltd, Inc and punctuation are removed. If there is no match, try its full legal name, or the name of its local branch.</p>'
            '<p>Prefer to browse? Open the <a href="/sponsors/">company sponsor pages</a>, each with the lists it appears on and the date the data was built, or read the <a href="/countries/">work permit guides by country</a>.</p></div>'
            + cta(store))
