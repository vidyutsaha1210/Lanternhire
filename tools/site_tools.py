"""Tools, What's new and Email alerts pages. All facts come from extension/packs/pay.json, data/new_sponsors.json and data/rule_changes.json."""
import datetime
import html
import json
import os

E = html.escape
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = {"us": "United States", "uk": "United Kingdom", "ca": "Canada", "nl": "Netherlands", "fi": "Finland", "dk": "Denmark", "ie": "Ireland"}
SHOW = 24  # names shown per country; the rest are counted and can be searched in the sponsor check

CSS = (".tabs{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0 4px}.tabs button{cursor:pointer;font:inherit;font-weight:600;padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:transparent;color:inherit}"
       ".tabs button[aria-selected=true]{background:#ffc857;border-color:#ffc857;color:#0b1020}[hidden]{display:none!important}.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}"
       "textarea{width:100%;min-height:130px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.25);color:inherit;font:inherit}"
       ".verdict{font-size:20px;font-weight:700}.verdict.meets{color:#6ee7a8}.verdict.below{color:#ff9d9d}.verdict.depends,.verdict.stale,.verdict.unknown{color:#ffc857}"
       ".stage{display:inline-block;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid currentColor;color:#ffc857;margin-right:8px}.stage.in{color:#6ee7a8}"
       ".names{columns:3 220px;padding-left:1.1em}")


def _load(rel, default):
    p = os.path.join(ROOT, rel)
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else default


def _field(i, label, control):
    return f'<p><label for="{i}"><b>{label}</b></label><br>{control}</p>'


def tools_body():
    tabs = [("pay", "Pay and visa fees"), ("plan", "Start-date planner"), ("msg", "Check a message")]
    o = ['<h1>Job search tools</h1><p class="muted">Free, no sign-up. What you type stays on your device.</p><div class="tabs" role="tablist">']
    o += [f'<button type="button" role="tab" data-tab="{k}">{n}</button>' for k, n in tabs]
    o.append("</div>")
    o.append('<section id="panel-pay" role="tabpanel"><div class="card">' + _field("pay-country", "Country", '<select id="pay-country"><option value="">Choose a country</option></select>')
             + '<div id="pay-fields" class="row" hidden>' + _field("pay-amount", '<span id="pay-unit">Gross pay</span>', '<input id="pay-amount" type="number" min="0" inputmode="decimal">')
             + _field("pay-period", "Paid", '<select id="pay-period"><option value="year">per year</option><option value="month">per month</option></select>')
             + _field("pay-age", "Your age (optional)", '<input id="pay-age" type="number" min="16" max="80" inputmode="numeric">') + '</div></div><div id="pay-out" role="status"></div></section>')
    o.append('<section id="panel-plan" role="tabpanel" hidden><form id="plan-form" class="card" novalidate><div class="row">'
             + _field("plan-start", "Day you want to start work", '<input id="plan-start" type="date">')
             + _field("plan-weeks", "Processing time in weeks", '<input id="plan-weeks" type="number" min="1" max="104">')
             + _field("plan-spare", "Extra weeks to be safe", '<input id="plan-spare" type="number" min="0" max="52" value="2">')
             + '</div><p class="src">Find the current processing time on your <a href="/countries/">country page</a>.</p><p><button class="pill" type="submit">Make my plan</button></p></form><div id="plan-out" role="status"></div></section>')
    o.append('<section id="panel-msg" role="tabpanel" hidden><form id="msg-form" class="card" novalidate>'
             + _field("msg-text", "Paste the recruiter's message", '<textarea id="msg-text" maxlength="30000"></textarea>')
             + '<div class="row">' + _field("msg-sender", "Sender's email address", '<input id="msg-sender" type="text" autocomplete="off" placeholder="name@company.com">')
             + _field("msg-site", "Company website (optional)", '<input id="msg-site" type="text" autocomplete="off" placeholder="company.com">')
             + '</div><p><button class="pill" type="submit">Check it</button></p></form><div id="msg-out" role="status"></div></section>')
    return "".join(o)


NEWS_NAMES = {"US": "United States", "UK": "United Kingdom", "CA": "Canada"}
CALM = {"proposed": ("Proposed only", "Nothing changes from a proposal. It can be altered or dropped."),
        "coming": ("Decided, not yet in force", "Not in force yet. Courts or later notices can still change it."),
        "rule": ("Final rule", "Read the official page for who it applies to before worrying about an application already filed."),
        "statement": ("Rule changes published", "Start dates differ between changes. The official page lists them."),
        "announcement": ("Announcement", "An announcement is not always a rule. Check what has actually been decided.")}


def latest_news(news, today):
    if not news.get("items"):
        return ""
    o = ['<h2 id="latest">Latest from official sources</h2><p class="muted">Titles as governments published them, checked daily. Not legal advice.</p>']
    for code, name in NEWS_NAMES.items():
        mine = [i for i in news["items"] if i["c"] == code]
        if not mine:
            continue
        rows = []
        for i in mine[:5]:
            kind, when = i["kind"], ""
            if kind == "rule" and i.get("effective"):
                if i["effective"] > today:
                    kind = "coming"
                when = f' · starts {E(i["effective"])}'
            label, calm = CALM[kind]
            rows.append(f'<div class="lr"><p><span class="stage">{label}</span>{E(i["date"])}{when}</p><p><a href="{E(i["url"])}" rel="noopener">{E(i["title"])}</a></p><p class="src">{calm}</p></div>')
        o.append(f'<details class="card" {"open" if code == "US" else ""}><summary><b>{name}</b>: {len(rows)}</summary>{"".join(rows)}</details>')
    return "".join(o)


def news_feed():
    """The file the weekly email reads."""
    today = datetime.date.today().isoformat()
    items = [{"country": c["country"], "title": c["title"], "url": c["source"], "date": c["date"], "seen": c["read"], "status": "In force" if c["date"] <= today else "Decided, not yet in force"}
             for c in _load("data/rule_changes.json", [])]
    for i in _load("data/news.json", {"items": []})["items"]:
        kind = "coming" if i["kind"] == "rule" and i.get("effective", "") > today else i["kind"]
        items.append({"country": NEWS_NAMES[i["c"]], "title": i["title"], "url": i["url"], "date": i["date"], "seen": i["seen"], "status": CALM[kind][0]})
    return {"items": sorted(items, key=lambda x: x["date"], reverse=True)}


def news_body():
    changes = sorted(_load("data/rule_changes.json", []), key=lambda x: x["date"], reverse=True)
    new = _load("data/new_sponsors.json", {"rows": [], "since": "", "updated": ""})
    today = new.get("updated", "")
    o = ["<h1>What's new</h1><p class=\"muted\">Visa rule changes and employers newly added to official sponsor lists.</p><h2 id=\"rules\">Rule changes</h2>"]
    for c in changes:
        live = c["date"] <= today
        o.append(f'<div class="card"><p><span class="stage{" in" if live else ""}">{"In force" if live else "Decided, not yet in force"}</span><b>{E(c["country"])}</b> · from {E(c["date"])}</p>'
                 f'<h3>{E(c["title"])}</h3><p>{E(c["text"])}</p><p class="src">Read {E(c["read"])}. <a href="{E(c["source"])}" rel="noopener">Official page</a></p></div>')
    o.append('<p class="muted">This is not every change. It lists only those we confirmed on an official page.</p>')
    if os.environ.get("LANTERNHIRE_ALERTS") == "on":
        o.append('<p><a href="/alerts/">Get new jobs and rule changes by email</a></p>')
    o.append(latest_news(_load("data/news.json", {"items": []}), today or ""))
    o.append('<h2 id="sponsors">New on sponsor lists</h2>')
    rows = new.get("rows", [])
    if not rows:
        o.append("<p>No new names in the last two weeks.</p>")
    else:
        o.append(f'<p class="muted">Names added since {E(new["since"])}, updated {E(today)}. A renamed company can look new. Being listed is not a job offer.</p>')
        for code in NAMES:
            mine = [r for r in rows if r["c"] == code]
            if not mine:
                continue
            o.append(f'<details class="card" {"open" if code == "uk" else ""}><summary><b>{NAMES[code]}</b>: {len(mine)} new</summary><ul class="names">'
                     + "".join(f'<li><a href="/sponsor-check/#c={code}&amp;q={E(__import__("urllib.parse").parse.quote(r["name"]))}">{E(r["name"].title().replace(" T A ", " t/a "))}</a></li>' for r in mine[:SHOW]) + "</ul>"
                     + (f'<p class="src">and {len(mine) - SHOW} more. <a href="/sponsor-check/">Search by name</a>.</p>' if len(mine) > SHOW else "") + "</details>")
    return "".join(o)


def alerts_body():
    return ('<h1>Job alerts by email</h1><p class="muted">A short email once a week with new jobs from the companies you follow, read from their own job pages, and visa rule news if you want it. Free for 30 days at a time.</p>'
            '<form id="al-form" class="card" novalidate>'
            + _field("al-resume", "Paste your resume to fill in job titles (optional)", '<textarea id="al-resume" maxlength="40000"></textarea>')
            + '<p class="src">Your resume is read on your device. It is never uploaded or saved.</p>'
            + _field("al-titles", "Only these job titles (optional), separated by commas", '<input id="al-titles" type="text" maxlength="200" placeholder="data analyst, business analyst">')
            + _field("al-countries", "Countries, separated by commas", '<input id="al-countries" type="text" maxlength="200" placeholder="Germany, United Kingdom">')
            + _field("al-company", "Companies to follow: paste up to 5 job page addresses", '<input id="al-company" type="text" maxlength="600" placeholder="https://jobs.lever.co/company">')
            + _field("al-email", "Your email", '<input id="al-email" type="email" maxlength="200" autocomplete="email">')
            + '<p><label><input id="al-news" type="checkbox" style="width:auto"> Also tell me about visa rule news for my countries.</label></p>'
            + '<p><label><input id="al-consent" type="checkbox" style="width:auto"> Keep my email and choices for 30 days and email me. I can delete them from any email.</label></p>'
            '<p><button class="pill" type="submit">Send me a confirmation email</button></p></form><div id="al-out" role="status"></div>'
            '<div class="card"><h2>What we keep</h2><ul><li>Your email, job titles, countries and followed companies. No resume.</li>'
            '<li>Deleted after 30 days unless you press renew. Delete sooner with the link in any email.</li></ul></div>')
