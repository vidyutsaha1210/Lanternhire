"""Phone hub (/phone/) and the phone tracker page (/my-jobs/). Original wording. No form tag, no inline script (site CSP)."""
import html

E = html.escape

HUB = [
    ("/sponsor-check/", "Does a company sponsor visas?", "Type a company, pick a country, and see whether it is on the official list. Works on any phone."),
    ("/check-offer/", "Check a job offer or recruiter", "Official government pages to check an overseas offer before you pay anything. English and Hindi."),
    ("/countries/", "Visa documents by country", "Routes, documents, fees and processing times for each country, each line linked to the official page."),
    ("/my-jobs/", "My jobs and visa steps", "Save jobs, note where you applied and set follow-ups. Join it with the Chrome or Edge extension by an encrypted code."),
]


def hub_body(store):
    o = ["<h1>Lanternhire on your phone</h1>",
         '<p class="muted">Check a job, a sponsor or a visa step from any phone or tablet, with no app and no sign-up. The browser extension adds checks on the job page itself.</p>',
         '<ul class="grid" style="padding-left:0">' + "".join(f'<li><a href="{u}"><b>{E(t)}</b><br><span class="src">{E(d)}</span></a></li>' for u, t, d in HUB) + "</ul>",
         '<div class="card"><h2>Keep your list on every device</h2>'
         "<p>On the extension's My jobs page, make a sync code with a passphrase. Paste it on <a href=\"/my-jobs/\">My jobs</a> on your phone and enter the same passphrase. "
         "The code is encrypted on your device and only opens with your passphrase. Nothing is uploaded to Lanternhire and there is no account. "
         "Keep the passphrase safe: it cannot be recovered.</p></div>",
         f'<div class="card"><h2>Add the extension</h2><p>For checks on the job page itself, add Lanternhire to <a href="{E(store)}" rel="noopener">Chrome</a> or Edge.</p></div>',
         '<p class="src">Free guidance, not legal advice. Always confirm on the official source.</p>']
    return "\n".join(o)


CSS = ("<style>.mj textarea{width:100%;max-width:100%;min-height:5.5rem;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#eef1ff;font:inherit;box-sizing:border-box}"
       ".mj .bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0}.mj .job{border-top:1px solid rgba(255,255,255,.12);padding:12px 0}.mj .job:first-child{border-top:0}"
       ".mj .tag{display:inline-block;padding:2px 10px;border-radius:999px;background:rgba(255,200,87,.15);color:#ffc857;font-size:12px;margin-right:6px}.mj .due{color:#ffc857;font-weight:600}"
       ".mj label.f{display:block;font-size:13px;color:#a4acd0;margin:8px 0 2px}.mj input,.mj select{max-width:100%;box-sizing:border-box}.mj .msg{min-height:1.4em}</style>")


def body():
    o = [CSS, '<div class="mj">', "<h1>My jobs</h1>",
         '<p class="muted" id="mj-counts">Saved only in this browser. Nothing is uploaded.</p>',
         '<div class="card"><h2>Add a job</h2>'
         '<div class="bar"><input id="mj-title" placeholder="Job title" aria-label="Job title" maxlength="200"></div>'
         '<div class="bar"><input id="mj-company" placeholder="Company" aria-label="Company" maxlength="120"></div>'
         '<div class="bar"><input id="mj-url" type="url" inputmode="url" placeholder="Link to the job (https://...)" aria-label="Link to the job" maxlength="500"></div>'
         '<div class="bar"><button class="pill" id="mj-add" type="button">Save job</button><span class="msg" id="mj-addmsg" role="status" aria-live="polite"></span></div></div>',
         '<div id="mj-list"></div>',
         '<div class="card"><h2>Use with the extension</h2>'
         "<p>On the extension's My jobs page, choose Make sync code. Paste the code here, enter the same passphrase and join. "
         "To send this list to the extension, make a code here and paste it there. The code is encrypted on your device and only opens with your passphrase. "
         "Nothing is uploaded. Joining adds jobs from both sides; a job removed on one device can come back from the other. The passphrase cannot be recovered.</p>"
         '<div class="bar"><input id="mj-pass" type="password" autocomplete="off" placeholder="Passphrase (8+ characters)" aria-label="Passphrase" maxlength="100"></div>'
         '<textarea id="mj-code" aria-label="Sync code" placeholder="Your code appears here, or paste a code from another device" spellcheck="false"></textarea>'
         '<div class="bar"><button class="pill" id="mj-make" type="button">Make sync code</button><button class="pill" id="mj-copy" type="button">Copy code</button>'
         '<button class="pill" id="mj-join" type="button">Add jobs from this code</button></div><p class="msg" id="mj-msg" role="status" aria-live="polite"></p></div>',
         '<p class="src">Free guidance, not legal advice. A job you save here is only a note for you; always check the employer and the visa rules on the official pages.</p></div>']
    return "\n".join(o)
