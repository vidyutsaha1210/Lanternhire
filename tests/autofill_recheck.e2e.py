"""1.7.4: (a) a saved answer is never matched on a placeholder the page hides with styling; (b) a field the page changes between the check and the write gets nothing. Dummy data only."""
import sys
from playwright.sync_api import sync_playwright
HTML = """<html><head><style>
#ph3::placeholder{color:transparent} #ph4::placeholder{opacity:0} #ph5::placeholder{font-size:0px} #ph6::placeholder{color:rgba(0,0,0,0)} #ph7::placeholder{visibility:hidden}
</style></head><body style="margin:0"><form onsubmit="return false">
<input id="ph1" type="text" placeholder="Expected salary">
<label for="lb1">Expected salary</label><input id="lb1" type="text">
<input id="ph3" type="text" placeholder="Expected salary">
<input id="ph4" type="text" placeholder="Expected salary">
<input id="ph5" type="text" placeholder="Expected salary">
<input id="ph6" type="text" placeholder="Expected salary">
<input id="ph7" type="text" placeholder="Expected salary">
<input id="ph8" type="text" placeholder="Expected salary" style="opacity:0">
<input id="ph9" type="text" placeholder="Expected salary" style="text-indent:-9999px">
</form><div style="height:3000px"></div>
<label for="sw">Email</label><input id="sw" type="text">
<label for="sw2">Email</label><input id="sw2" type="text">
<script>
let done = false;
addEventListener("scroll", () => { if (done) return; done = true;
  document.getElementById("sw").type = "password";
  document.querySelector('label[for=sw2]').textContent = "Expected salary"; document.getElementById("sw2").setAttribute("autocomplete", "off");
}, true);
</script></body></html>"""
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 800, "height": 600}); pg.set_content(HTML)
    pg.add_script_tag(path="extension/lib/autofill.js")
    pg.evaluate("() => JC_autofill.fill({ name: 'Test Person', email: 'test@example.com' }, [{ id: 'sal', text: 'PRIVATE-ANSWER', match: ['expected salary'] }])")
    v = lambda i: pg.eval_on_selector("#" + i, "e => e.value")
    check("a visible placeholder question still gets the saved answer", v("ph1") == "PRIVATE-ANSWER", v("ph1"))
    check("a visible label question still gets the saved answer", v("lb1") == "PRIVATE-ANSWER", v("lb1"))
    for i, why in (("ph3", "transparent colour"), ("ph4", "opacity 0"), ("ph5", "font size 0"), ("ph6", "rgba alpha 0"), ("ph7", "visibility hidden"), ("ph8", "field opacity 0"), ("ph9", "pushed off the field")):
        check("hidden placeholder (%s) is not matched to a saved answer" % why, v(i) == "", v(i))
    check("a field switched to a password field during the check gets nothing", v("sw") == "", v("sw"))
    check("a field whose question changed during the check gets nothing", v("sw2") == "", v("sw2"))
    b.close()
print(sum(R), "of", len(R)); sys.exit(0 if all(R) else 1)
