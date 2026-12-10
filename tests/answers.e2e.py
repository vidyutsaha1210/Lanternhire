"""Saved answers in the real autofill function, run in a real browser page (dummy data only, nothing submitted)."""
import sys
from playwright.sync_api import sync_playwright
HTML = """<html><body><form onsubmit="return false">
<label for="fn">First name</label><input id="fn" name="first_name">
<label for="em">Email</label><input id="em" type="email">
<label for="w">Why do you want to work for this company?</label><textarea id="w"></textarea>
<label for="n">What is your notice period?</label><input id="n" type="text" maxlength="12">
<label for="n2">Notice period (details)</label><input id="n2" type="text">
<label for="x">Anything else you would like us to know</label><textarea id="x"></textarea>
<label for="k">Current employer</label><input id="k" type="text">
<label for="cb">Do you need a visa? notice</label><input id="cb" type="checkbox">
<label for="pw">Password notice period</label><input id="pw" type="password">
<label for="pre">Salary expectations</label><textarea id="pre">already typed</textarea>
</form></body></html>"""
profile = {"name": "Test Person", "email": "test@example.com"}
answers = [{"id": "why", "match": ["work for this company", "why us"], "text": "Because I like the mission."},
           {"id": "np", "match": ["notice period"], "text": "Two weeks notice period while I finish a handover."},
           {"id": "short", "match": ["salary"], "text": "Open."}]
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.set_content(HTML)
    pg.add_script_tag(path="extension/lib/autofill.js")
    r = pg.evaluate("([p,a]) => JC_autofill.fill(p, a)", [profile, answers])
    v = lambda i: pg.eval_on_selector("#" + i, "e => e.value")
    check("contact fields still filled", v("fn") == "Test" and v("em") == "test@example.com", r)
    check("question with keyword gets saved answer (field label mentions company)", v("w") == "Because I like the mission.", v("w"))
    check("answer longer than maxlength is skipped", v("n") == "", v("n"))
    check("matching text input without maxlength is filled", v("n2").startswith("Two weeks"), v("n2"))
    check("unmatched question left empty", v("x") == "")
    check("employer field not filled", v("k") == "")
    check("checkbox untouched", pg.eval_on_selector("#cb", "e => e.checked") is False)
    check("password untouched", v("pw") == "")
    check("typed text never overwritten", v("pre") == "already typed")
    check("counts reported", r["fromAnswers"] == 2, r)
    r2 = pg.evaluate("([p]) => JC_autofill.fill(p)", [profile]); check("works with no answers (old behaviour)", r2["fromAnswers"] == 0)
    b.close()
print(sum(R), "of", len(R)); sys.exit(0 if all(R) else 1)
