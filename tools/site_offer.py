"""The 'Check this offer' page: a phone-first, no-sign-up guide to checking an overseas job offer or recruiter
before paying anything. Every fact below was read on the official government page named next to it (read 20 Dec 2026);
a route with no verified fact says so and offers a request button instead. English and Hindi; more languages follow requests.
Static HTML only: /js/offer-check.js just switches the language and nothing leaves the device."""
import html
import urllib.parse

E = html.escape
READ = "20 Dec 2026"

# (id, en name, hi name, [(en, hi, source label, url)], note-en, note-hi)
ROUTES = [
    ("india", "Recruited from India (any country)", "भारत से भर्ती (किसी भी देश के लिए)", [
        ("Deal only with a registered recruiting agent. Check the agent on the eMigrate portal and ask for the agent's licence number.",
         "केवल पंजीकृत भर्ती एजेंट से बात करें। एजेंट को eMigrate पोर्टल पर जाँचें और उसका लाइसेंस नंबर माँगें।",
         "Ministry of External Affairs, complaints against recruiting agents", "https://mea.gov.in/complaints-against-recruiting-agents.htm"),
        ("Under the Protector General of Emigrants guidelines, an agent's service charge cannot be more than Rs. 20,000 per emigrant.",
         "प्रोटेक्टर जनरल ऑफ़ एमिग्रेंट्स के दिशानिर्देशों के अनुसार एजेंट का सेवा शुल्क प्रति प्रवासी 20,000 रुपये से अधिक नहीं हो सकता।",
         "Ministry of External Affairs, complaints against recruiting agents", "https://mea.gov.in/complaints-against-recruiting-agents.htm"),
        ("If something goes wrong: complain to the office of the Protector General of Emigrants, contact the Indian Embassy or Consulate, or register on the MADAD portal.",
         "कुछ गलत हो तो: प्रोटेक्टर जनरल ऑफ़ एमिग्रेंट्स के कार्यालय में शिकायत करें, भारतीय दूतावास या वाणिज्य दूतावास से संपर्क करें, या MADAD पोर्टल पर दर्ज करें।",
         "Ministry of External Affairs, complaints against recruiting agents", "https://mea.gov.in/complaints-against-recruiting-agents.htm"),
    ], [("eMigrate portal", "https://www.emigrate.gov.in/"), ("MADAD portal", "https://www.madad.gov.in/madad/")]),
    ("uae", "Job in the United Arab Emirates", "संयुक्त अरब अमीरात में नौकरी", [
        ("A job offer should be issued through the Ministry of Human Resources and Emiratisation (MOHRE) and signed by the authorised manager. Check it with the MOHRE enquiry service using the offer's reference number.",
         "नौकरी का प्रस्ताव मानव संसाधन और अमीरातीकरण मंत्रालय (MOHRE) के माध्यम से जारी होना चाहिए और अधिकृत प्रबंधक के हस्ताक्षर होने चाहिए। प्रस्ताव के संदर्भ नंबर से MOHRE की पूछताछ सेवा पर जाँचें।",
         "UAE government portal, tips to avoid labour and visa fraud", "https://u.ae/en/information-and-services/visa-and-emirates-id/visa-information/tips-to-avoid-labour-and-visa-fraud"),
        ("Search the company's English and Arabic names in the National Economic Register.",
         "कंपनी के अंग्रेज़ी और अरबी नाम राष्ट्रीय आर्थिक रजिस्टर में खोजें।",
         "UAE government portal, tips to avoid labour and visa fraud", "https://u.ae/en/information-and-services/visa-and-emirates-id/visa-information/tips-to-avoid-labour-and-visa-fraud"),
        ("A visit or tourist visa does not allow you to work in the UAE.",
         "विज़िट या पर्यटक वीज़ा से यूएई में काम करने की अनुमति नहीं मिलती।",
         "UAE government portal, tips to avoid labour and visa fraud", "https://u.ae/en/information-and-services/visa-and-emirates-id/visa-information/tips-to-avoid-labour-and-visa-fraud"),
        ("Under the UAE Labour Law, the employer is responsible for paying recruitment expenses.",
         "यूएई श्रम कानून के तहत भर्ती का खर्च देना नियोक्ता की ज़िम्मेदारी है।",
         "UAE government portal, tips to avoid labour and visa fraud", "https://u.ae/en/information-and-services/visa-and-emirates-id/visa-information/tips-to-avoid-labour-and-visa-fraud"),
    ], []),
    ("saudi", "Job in Saudi Arabia", "सऊदी अरब में नौकरी", [
        ("Private-sector employment contracts are documented on the Qiwa platform. The worker can approve, reject or ask for changes in their own Qiwa account, and the contract counts as certified by the Ministry when both sides agree.",
         "निजी क्षेत्र के रोज़गार अनुबंध Qiwa प्लेटफ़ॉर्म पर दर्ज होते हैं। कर्मचारी अपने Qiwa खाते में उसे मंज़ूर, अस्वीकार या बदलाव के लिए कह सकता है, और दोनों पक्षों के सहमत होने पर अनुबंध मंत्रालय द्वारा प्रमाणित माना जाता है।",
         "HRSD, Contract Management", "https://www.hrsd.gov.sa/en/ministry-services/services/%D8%A5%D8%AF%D8%A7%D8%B1%D8%A9-%D8%A7%D9%84%D8%B9%D9%82%D9%88%D8%AF"),
        ("For domestic workers, the Ministry says recruitment transactions should go through the Musaned platform, and it inspects unlicensed recruitment offices.",
         "घरेलू कामगारों के लिए मंत्रालय का कहना है कि भर्ती के लेन-देन Musaned प्लेटफ़ॉर्म से होने चाहिए, और वह बिना लाइसेंस वाले भर्ती कार्यालयों का निरीक्षण करता है।",
         "HRSD, Musaned and contractual rights", "https://www.hrsd.gov.sa/en/media-center/news/%D8%AD%D9%81%D8%B8-%D8%A7%D9%84%D8%AD%D9%82%D9%88%D9%82-%D8%A7%D9%84%D8%AA%D8%B9%D8%A7%D9%82%D8%AF%D9%8A%D8%A9-%D8%A8%D9%8A%D9%86-%D8%A3%D8%B5%D8%AD%D8%A7%D8%A8-%D8%A7%D9%84%D8%B9%D9%85%D9%84-%D9%88%D8%A7%D9%84%D8%B9%D9%85%D8%A7%D9%84%D8%A9"),
    ], []),
]

# Routes where the official pages are not yet verified here: the page says so and lets people ask for them.
PENDING = [("Qatar", "क़तर"), ("Kuwait", "कुवैत"), ("Oman", "ओमान"), ("Bahrain", "बहरीन")]

FAQ = [
    ("Is this a list of good and bad agents?",
     "No. Lanternhire never names or rates an agent. It sends you to the official page of the government that licenses agents, so you can check for yourself."),
    ("Does the page store what I type?",
     "No. The page has no form that sends anything. Choosing a language only changes what you see, and the choice is kept on your own device."),
    ("My country or language is missing.",
     "Use the request buttons on the page. They open an email to us. We add countries only when we can read the official page and write down its source."),
    ("Is this legal advice?",
     "No. It is free guidance. Always confirm on the official page and with the authority in your own country."),
]


def faq_ld(faq=FAQ):
    return {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}


def faq_html(faq=FAQ):
    return '<div class="card"><h2>Questions</h2>' + "".join(f"<h3>{E(q)}</h3><p>{E(a)}</p>" for q, a in faq) + "</div>"


def both(en, hi, tag="span"):
    return f'<{tag} lang="en" class="l-en">{E(en)}</{tag}><{tag} lang="hi" class="l-hi" hidden>{E(hi)}</{tag}>'


def body(email, base):
    share_text = "Check a job offer or recruiter before you pay anything: " + base + "/check-offer/"
    wa = "https://wa.me/?text=" + urllib.parse.quote(share_text)
    mail = lambda subj, msg: f"mailto:{email}?subject=" + urllib.parse.quote(subj) + "&body=" + urllib.parse.quote(msg)
    o = ['<div class="lang-bar" role="group" aria-label="Language"><button type="button" class="pill" data-lang-btn="en" aria-pressed="true">English</button> '
         '<button type="button" class="pill" data-lang-btn="hi" aria-pressed="false">हिन्दी</button></div>',
         "<h1>" + both("Check this job offer before you pay", "पैसे देने से पहले इस नौकरी के प्रस्ताव को जाँचें", "span") + "</h1>",
         '<p class="muted">' + both("Free, no sign-up. Pick your route, then check the agent or employer on the official government page. We never name or rate any agent.",
                                    "मुफ़्त, साइन-अप नहीं। अपना रास्ता चुनें, फिर एजेंट या नियोक्ता को सरकार के आधिकारिक पेज पर जाँचें। हम किसी एजेंट का नाम नहीं लेते और न ही उसे रेटिंग देते हैं।") + "</p>",
         '<div class="card"><h2>' + both("Pick your route", "अपना रास्ता चुनें") + '</h2><ul class="grid">'
         + "".join(f'<li><a href="#{rid}">{both(en, hi)}</a></li>' for rid, en, hi, _f, _l in ROUTES) + "</ul></div>"]
    for rid, en, hi, facts, links in ROUTES:
        o.append(f'<div class="card" id="{rid}"><h2>{both(en, hi)}</h2><ul>')
        for fen, fhi, sl, su, *rd in facts:
            o.append(f'<li>{both(fen, fhi)} <span class="src">(<a href="{E(su)}" rel="noopener">{E(sl)}</a>, read {rd[0] if rd else READ})</span></li>')
        o.append("</ul>")
        if links:
            o.append('<p class="btns">' + " ".join(f'<a class="pill" href="{E(u)}" rel="noopener">{E(t)}</a>' for t, u in links) + "</p>")
        o.append("</div>")
    o.append('<div class="card"><h2>' + both("Other routes: not yet checked here", "अन्य रास्ते: यहाँ अभी जाँचे नहीं गए") + "</h2><p>"
             + both("We add a country only after we have read its official page and written down the source. These are next. Tell us which one you need, and in which language.",
                    "हम किसी देश को तभी जोड़ते हैं जब उसका आधिकारिक पेज पढ़कर स्रोत लिख लेते हैं। ये अगले हैं। हमें बताइए कि आपको कौन-सा चाहिए और किस भाषा में।") + "</p><ul class=\"grid\">"
             + "".join(f'<li><a href="{E(mail("Please add this route: " + en, "Route: " + en + chr(10) + "Language I need:" + chr(10) + chr(10) + "(please do not include personal details)"))}">{both(en, hi)}</a></li>' for en, hi in PENDING)
             + "</ul><p>"
             + f'<a class="pill" href="{E(mail("I need this page in my language", "Language I need:" + chr(10) + "Country:" + chr(10) + chr(10) + "(please do not include personal details)"))}">'
             + both("I need this in my language", "मुझे यह मेरी भाषा में चाहिए") + "</a></p></div>")
    fwd_en, fwd_hi = "Before you pay anyone for an overseas job, check the offer and the agent on the official government page. Free, no sign-up: " + base + "/check-offer/", "विदेश में नौकरी के लिए किसी को भी पैसे देने से पहले, प्रस्ताव और एजेंट को सरकार के आधिकारिक पेज पर जाँचें। मुफ़्त, साइन-अप नहीं: " + base + "/check-offer/"
    o.append('<div class="card"><h2>' + both("Forward this message", "यह संदेश आगे भेजें") + '</h2><p class="fwd-text"><span class="l-en">' + E(fwd_en) + '</span><span lang="hi" class="l-hi" hidden>' + E(fwd_hi) + '</span></p><p class="btns">'
             f'<a class="pill l-en" lang="en" href="{E("https://wa.me/?text=" + urllib.parse.quote(fwd_en))}" rel="noopener">Forward on WhatsApp</a>'
             f'<a class="pill l-hi" lang="hi" href="{E("https://wa.me/?text=" + urllib.parse.quote(fwd_hi))}" rel="noopener" hidden>WhatsApp पर भेजें</a> '
             f'<button class="pill" type="button" data-copy-fwd><span lang="en" class="l-en">Copy message</span><span lang="hi" class="l-hi" hidden>संदेश कॉपी करें</span></button></p>'
             '<p class="src" id="fwd-note" role="status" aria-live="polite"></p></div>')
    o.append('<div class="card"><h2>' + both("Share and report", "साझा करें और गलती बताएँ") + '</h2><p class="btns">'
             f'<a class="pill" href="{E(wa)}" rel="noopener">{both("Share on WhatsApp", "WhatsApp पर साझा करें")}</a> '
             f'<a class="pill" href="{E(mail("Mistake on the Check this offer page", "What is wrong, and which link shows the right fact?" + chr(10) + chr(10) + "(please do not include personal details)"))}">{both("Report a mistake", "गलती बताएँ")}</a></p></div>')
    o.append(faq_html())
    o.append('<p class="src">' + both("Free guidance, not legal advice. Hindi text may contain mistakes: please report them.",
                                         "मुफ़्त मार्गदर्शन, कानूनी सलाह नहीं। हिन्दी पाठ में गलतियाँ हो सकती हैं, कृपया बताएँ।") + "</p>")
    return "\n".join(o)
