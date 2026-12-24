"""Contact details must not go into questions that only mention a contact word. Dummy data only."""
from playwright.sync_api import sync_playwright
import os, sys
src=open(os.path.join(os.path.dirname(__file__),'..','extension','lib','autofill.js')).read()
TRAPS=["Are you mobile and willing to relocate?","Miscellaneous notes","Did you find us on LinkedIn?","How did you hear about us (website)?","May we email you about other roles?","Cancellation period (notice)"]
REAL=["Phone","Mobile number","Email address","LinkedIn profile URL","What is your LinkedIn profile?","Website"]
qs=TRAPS+REAL
html="".join(f'<p><label for="f{i}">{q}</label><br><input id="f{i}" style="width:300px"></p>' for i,q in enumerate(qs))
bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.set_content("<body>"+html+"</body>"); pg.add_script_tag(content=src)
    pg.evaluate("async()=>JC_autofill.fill({name:'Jane Example',email:'jane@example.com',phone:'+48 600 100 200',linkedin:'https://linkedin.com/in/jane',portfolio:'https://jane.example'},[])")
    for i,q in enumerate(qs):
        v=pg.input_value(f'#f{i}'); ok=(v=='') if q in TRAPS else v!=''
        print(('ok  ' if ok else 'FAIL'),q,repr(v))
        if not ok: bad.append(q)
    b.close()
print("FAILED:",bad or "none"); sys.exit(1 if bad else 0)
