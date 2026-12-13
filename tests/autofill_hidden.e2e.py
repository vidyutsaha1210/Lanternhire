"""Autofill must not fill fields the person cannot see (a page could hide inputs to collect saved details). Dummy data only."""
import sys
from playwright.sync_api import sync_playwright
HTML = """<html><body style="margin:0"><form onsubmit="return false">
<label for="ok">Email</label><input id="ok" type="email">
<input id="op" type="email" aria-label="Email" style="opacity:0">
<input id="vh" type="email" aria-label="Email" style="visibility:hidden">
<input id="off" type="email" aria-label="Email" style="position:absolute;left:-9999px;top:0">
<input id="tiny" type="email" aria-label="Email" style="box-sizing:border-box;padding:0;border:0;width:1px;height:1px">
<div style="opacity:0"><input id="par" type="email" aria-label="Email"></div>
<div style="overflow:hidden;width:0;height:0"><input id="clip" type="email" aria-label="Email"></div>
<div style="display:none"><input id="dn" type="email" aria-label="Email"></div>
<input id="cp" type="email" aria-label="Email" style="clip-path:inset(50%)">
<div style="overflow:hidden;width:200px;height:30px"><div style="height:100px"></div><input id="scr" type="email" aria-label="Email"></div>
<div style="position:relative"><input id="cov" type="email" aria-label="Email" style="width:150px;height:24px"><div style="position:absolute;left:0;top:0;width:150px;height:24px;background:#fff"></div></div>
<div style="opacity:.3"><div style="opacity:.3"><input id="nest" type="email" aria-label="Email"></div></div>
<div style="-webkit-mask-image:linear-gradient(transparent,transparent);mask-image:linear-gradient(transparent,transparent)"><input id="pmask" type="email" aria-label="Email"></div>
<div style="position:relative;width:200px"><input id="pov" type="email" aria-label="Email" style="width:190px"><div style="position:absolute;pointer-events:none;background:#fff;left:0;top:0;width:100%;height:100%;z-index:9"></div></div>
<label for="hl" style="display:none">Email</label><input id="hl" type="text" placeholder="Hobbies">
<div style="position:relative;width:200px"><input id="ovl" type="email" aria-label="Email" style="width:190px"><div style="position:absolute;pointer-events:none;background:rgba(255,255,255,.88);left:0;top:0;width:100%;height:100%;z-index:9"></div></div>
<div style="height:2px;overflow:hidden"><input id="sl" type="text" placeholder="Hobbies" style="height:30px"></div><input id="ar" type="text" aria-label="Email address">
<div style="position:relative;width:200px"><input id="tov" type="text" placeholder="Hobbies"><div style="position:absolute;inset:0;background:transparent"></div></div>
<div style="transform:translateX(-3000px)"><input id="tsh" type="text" placeholder="Hobbies"></div>
<label for="hw">Hobbies <span style="opacity:0">Email</span><span style="position:absolute;left:-5000px">Email</span></label><input id="hw" type="text">
<div style="opacity:0"><label for="hl2">Email</label></div><input id="hl2" type="text" placeholder="Hobbies">
<label for="mm">Email</label><input id="mm" type="text" autocomplete="tel">
<label style="position:absolute;left:-5000px" for="ol">Email</label><input id="ol" type="text" placeholder="Hobbies">
<input id="tr" type="email" aria-label="Email" style="background:transparent;border:0;outline:0;color:transparent;-webkit-text-fill-color:transparent;box-shadow:none">
<input id="tr2" type="email" aria-label="Email" style="background:transparent;border:0;outline:0;box-shadow:none">
<input id="msk" type="email" aria-label="Email" style="-webkit-mask-image:linear-gradient(transparent,transparent);mask-image:linear-gradient(transparent,transparent)">
<div style="border:1px solid #888;padding:4px;width:200px"><input id="wrap" type="email" aria-label="Email" style="border:0;outline:0;background:transparent;width:190px"></div>
<input id="flt" type="email" aria-label="Email" style="filter:opacity(0)">
<input id="right" type="email" aria-label="Email" style="position:fixed;left:9999px;top:10px">
<input id="below" type="email" aria-label="Email" style="position:fixed;top:9999px;left:0">
<input id="absr" type="email" aria-label="Email" style="position:absolute;left:5000px;top:0">
<input id="absb" type="email" aria-label="Email" style="position:absolute;left:0;top:9000px">
<label for="sc" style="color:#fff">Email</label><input id="sc" type="text" placeholder="Hobbies">
<div style="overflow:hidden;width:0;height:0"><label for="cb">Email</label></div><input id="cb" type="text" placeholder="Hobbies">
<div style="position:relative"><label for="cv">Email</label><div style="position:absolute;left:0;top:0;right:0;bottom:0;background:#fff"></div></div><input id="cv" type="text" placeholder="Hobbies">
<div style="background:#fff"><label for="sc2" style="color:#fefefe">Email</label></div><input id="sc2" type="text" placeholder="Hobbies">
<div style="background:#222"><label for="sc3" style="color:#232323">Email</label></div><input id="sc3" type="text" placeholder="Hobbies">
<div style="background:linear-gradient(#fff,#fff)"><label for="sc4">Email</label></div><input id="sc4" type="text" placeholder="Hobbies">
<label for="gl" style="color:#555">Email</label><input id="gl" type="text">
<div style="background:#222"><label for="dk" style="color:#eee">Email</label></div><input id="dk" type="text">
<div style="overflow:hidden;width:300px;height:30px"><label for="inb">Email</label></div><input id="inb" type="text">
</form><div style="height:1500px"></div><label for="low">Email</label><input id="low" type="email"></body></html>"""
R = []
def check(n, ok, d=""): R.append(bool(ok)); print(("PASS " if ok else "FAIL ") + n + (" - " + str(d) if d and not ok else ""))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 800, "height": 600}); pg.set_content(HTML)
    pg.add_script_tag(path="extension/lib/autofill.js")
    pg.evaluate("() => JC_autofill.fill({ name: 'Test Person', email: 'test@example.com' })")
    v = lambda i: pg.eval_on_selector("#" + i, "e => e.value")
    check("visible field is filled", v("ok") == "test@example.com", v("ok"))
    check("a borderless field inside a drawn wrapper box is filled", v("wrap") == "test@example.com", v("wrap"))
    for i in ["gl", "dk", "inb"]:
        check("label readable on its background is still used for '%s'" % i, v(i) == "test@example.com", v(i))
    check("a real field far down the page (normal flow) is still filled", v("low") == "test@example.com", v("low"))
    for i in ["op", "vh", "off", "tiny", "par", "clip", "dn", "cp", "scr", "cov", "tov", "tsh", "sl", "ol", "hw", "hl2", "mm", "ovl", "pmask", "pov", "hl", "nest", "tr", "tr2", "msk", "flt", "right", "below", "absr", "absb", "sc", "cb", "cv", "sc2", "sc3", "sc4"]:
        check("hidden field '%s' is not filled" % i, v(i) == "", v(i))
    pg.evaluate("() => { document.querySelectorAll('input').forEach(e => e.value='') }")
    r = pg.evaluate("() => JC_autofill.fill({ name: 'T', email: 'a@b.co' }, [], 'https://other.example')")
    check("fill refuses a page that is not the approved site", r["count"] == 0 and v("ok") == "", r)
    b.close()
print(sum(R), "of", len(R)); sys.exit(0 if all(R) else 1)
