// Fills basic contact details on the page the user is looking at, only when the user clicks the button.
// Fields filled: name, first/last name, email, phone, LinkedIn, GitHub, portfolio. Never touches passwords, files,
// checkboxes, choices, empty-required answers or the submit button, and never overwrites a field that already has text.
//   fill(profile, answers?) -> {count, filled:[ids], fromAnswers:n}   runs inside the page; it is self-contained so it can be injected
//   answers (optional, from the user's saved-answers library): [{id, match:[keywords], text}]. A text box or text area whose question
//   (label, aria-label or placeholder) contains one of an answer's keywords as whole words gets that answer, only if it is empty and
//   the answer fits maxlength. Radios, checkboxes, dropdowns, files and passwords are never touched.
(function (root) {
  async function fill(profile, answers, onlyOrigin, rich) {
    { const allow = [].concat(onlyOrigin || []).filter(Boolean); if (allow.length && allow.indexOf(location.origin) < 0) return { count: 0, filled: [], fromAnswers: 0 }; } // this page (or frame) is not a site that was approved
    // Ask the browser itself which fields on screen can really be seen (it knows about overlays, filters, masks and clipping that no style check can list); a field it reports as not visible is skipped.
    const iv = new Map();
    {
      const w = document.documentElement.clientWidth || innerWidth;
      const cands = [...document.querySelectorAll("input, textarea, select")].filter((e) => { const r = e.getBoundingClientRect(); return r.width >= 2 && r.height >= 2 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < w; });
      if (cands.length && typeof IntersectionObserver === "function") await new Promise((res) => {
        const left = new Set(cands); let io;
        const end = () => { try { io.disconnect(); } catch (e) {} res(); };
        try {
          io = new IntersectionObserver((es) => { es.forEach((en) => { if ("isVisible" in en) iv.set(en.target, en.isIntersecting && en.isVisible); left.delete(en.target); try { io.unobserve(en.target); } catch (e) {} }); if (!left.size) end(); }, { threshold: [0.01], trackVisibility: true, delay: 100 });
          cands.forEach((c) => io.observe(c));
        } catch (e) { return res(); }
        setTimeout(end, 1200);
      });
    }
    const P = profile || {}; const parts = String(P.name || "").trim().split(/\s+/).filter(Boolean);
    const first = parts[0] || "", last = parts.slice(1).join(" ");
    const rules = [
      { id: "email", ac: ["email"], types: ["email"], re: /\be-?mail/i, val: P.email },
      { id: "phone", ac: ["tel", "tel-national"], types: ["tel"], re: /\b(?:phone|mobile|telephone|cell|cellphone|mobilephone)(?:\b|number|no\b)/i, val: P.phone },
      { id: "first", ac: ["given-name"], re: /first.?name|given.?name|forename/i, val: first },
      { id: "last", ac: ["family-name"], re: /last.?name|family.?name|surname/i, val: last },
      { id: "name", ac: ["name"], re: /^(your |full |legal |candidate )*name$/i, val: P.name },
      { id: "linkedin", re: /linkedin/i, val: P.linkedin },
      { id: "github", re: /github/i, val: P.github },
      { id: "portfolio", re: /portfolio|personal.?(web)?site|website/i, val: P.portfolio }
    ].filter((r) => r.val);
    // A yes/no or open question that happens to mention a word such as "mobile" is not a request for contact details.
    const asks = (t) => (/\?/.test(t) || /^\s*(are|is|do|does|did|how|have|has|had|may|can|could|will|would|why|where|when|which|who)\b/i.test(t)) && !/\b(what(?:'s| is)?|enter|provide|share|add)\b[^?]*\byour\b/i.test(t);
    const words = (t) => String(t || "").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_+/g, " ");
    const skipType = /^(hidden|password|file|checkbox|radio|submit|button|image|reset|range|color|date|datetime-local|month|week|time|number)$/i;
    const bad = /company|employer|school|university|reference|referr|manager|supervisor|emergency|current.?title|job.?title/i;
    // Only fill fields the person can actually see: a page can hide inputs (transparent, clipped, off-screen) to collect what gets filled.
    const alphaOf = (c) => { c = String(c || "").trim().toLowerCase(); if (!c || c === "transparent") return 0; const i = c.indexOf("("); if (i < 0) return 1; const inner = c.slice(i + 1, c.lastIndexOf(")")); let a; if (inner.indexOf("/") >= 0) a = inner.split("/").pop().trim(); else { const p = inner.split(/[,\s]+/).filter(Boolean); a = p.length === 4 ? p[3] : "1"; } const v = parseFloat(a); if (!isFinite(v)) return 1; return /%\s*$/.test(a) ? v / 100 : v; };
    // Something the eye can see: a coloured background or image, a border, a shadow or an outline.
    const paints = (n) => { const c = getComputedStyle(n); if (alphaOf(c.backgroundColor) > 0.05 || (c.backgroundImage && c.backgroundImage !== "none") || (c.boxShadow && c.boxShadow !== "none") || (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0 && alphaOf(c.outlineColor) > 0.05)) return true; return ["Top", "Right", "Bottom", "Left"].some((d) => c["border" + d + "Style"] !== "none" && parseFloat(c["border" + d + "Width"]) > 0 && alphaOf(c["border" + d + "Color"]) > 0.05); };
    // Opaque layers that let clicks pass through (pointer-events:none) are invisible to elementFromPoint, so find them once and treat a field under one as covered.
    let inert = null;
    const coveredByInert = (el, r) => {
      if (!inert) { inert = []; document.querySelectorAll("body *").forEach((n) => { try { const c = getComputedStyle(n); if (c.pointerEvents === "none" && c.display !== "none" && c.visibility !== "hidden" && parseFloat(c.opacity) > 0.5 && (alphaOf(c.backgroundColor) > 0.9 || (c.backgroundImage && c.backgroundImage !== "none"))) inert.push(n); } catch (e) {} }); }
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      return inert.some((n) => { if (n === el || n.contains(el) || el.contains(n)) return false; const b = n.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; });
    };
    // The label text must also be readable against what is behind it, inside every box that clips it, and not covered by another element.
    const rgba = (c) => { const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?/i.exec(String(c || "")); if (!m) return null; let a = m[4] == null ? 1 : parseFloat(m[4]); if (/%$/.test(m[4] || "")) a /= 100; return { r: +m[1], g: +m[2], b: +m[3], a }; };
    const lum = (k) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(k.r) + 0.7152 * f(k.g) + 0.0722 * f(k.b); };
    const readable = (e, b, l, cs) => {
      // 1. colour against the nearest solid background (an image or gradient on the way means we cannot tell, so the text is not used)
      const fg = rgba(cs.color); let bg = null;
      for (let n = e, i = 0; n && n.nodeType === 1 && i < 40; n = n.parentElement, i++) { const k = getComputedStyle(n); if (k.backgroundImage && k.backgroundImage !== "none") return false; const col = rgba(k.backgroundColor); if (col && col.a > 0.95) { bg = col; break; } if (col && col.a > 0.05) return false; }
      if (!bg) bg = { r: 255, g: 255, b: 255, a: 1 };
      if (!fg) return false; const l1 = lum(fg), l2 = lum(bg); if ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) < 1.5) return false;
      // 2. every ancestor that clips must still show a real part of the text
      for (let n = e; n && n.nodeType === 1 && n !== document.documentElement; n = n.parentElement) {
        const k = getComputedStyle(n); if (n === e || /^(visible)$/.test(k.overflowX) && /^(visible)$/.test(k.overflowY)) continue;
        const a = n.getBoundingClientRect(); const ow = Math.min(b.right, a.right) - Math.max(b.left, a.left), oh = Math.min(b.bottom, a.bottom) - Math.max(b.top, a.top);
        if (oh < Math.min(b.height * 0.5, 8) || ow < Math.min(b.width * 0.5, 8)) return false;
      }
      // 3. nothing else may sit on top of the text
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      if (x >= 0 && y >= 0 && x < (document.documentElement.clientWidth || innerWidth) && y < innerHeight) { const top = document.elementFromPoint(x, y); if (top && !(top === e || e.contains(top) || top.contains(e) || l.contains(top))) { const pe = getComputedStyle(top).pointerEvents; if (pe !== "none") return false; } }
      return true;
    };
    // Text of a label that a person can actually read: every text piece is checked on its own, so invisible words hidden inside a visible label never count.
    const labelText = (l) => {
      try {
        const vw0 = document.documentElement.clientWidth || innerWidth; let out = "", len = 0;
        const w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT);
        for (let nd = w.nextNode(); nd && len < 2000; nd = w.nextNode()) {
          const e = nd.parentElement; if (!e || !nd.data.trim()) continue;
          if (typeof e.checkVisibility === "function" && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) continue;
          const c = getComputedStyle(e); if (c.visibility === "hidden" || c.display === "none" || (c.clipPath && c.clipPath !== "none")) continue;
          if (!(parseFloat(c.opacity) > 0.1) || !(alphaOf(c.color) > 0.1) || !(parseFloat(c.fontSize) >= 6) || alphaOf(c.webkitTextFillColor || c.color) < 0.1) continue;
          if (c.maskImage && c.maskImage !== "none") continue;
          const r = document.createRange(); r.selectNodeContents(nd); const b = r.getBoundingClientRect();
          if (b.width < 2 || b.height < 2 || b.right <= 0 || b.left >= vw0 || b.bottom + (window.scrollY || 0) <= 0) continue;
          if (!readable(e, b, l, c)) continue;
          out += " " + nd.data; len += nd.data.length;
        }
        return out;
      } catch (e) { return ""; }
    };
    const visibleToUser = (el) => {
      const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
      if (iv.get(el) === false) return false; // the browser says it cannot be seen
      if (r.right + (window.scrollX || 0) <= 0 || r.bottom + (window.scrollY || 0) <= 0) return false;
      const vw = document.documentElement.clientWidth || innerWidth, vh = innerHeight, inView = r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh;
      if (r.left >= vw || r.right <= 0) return false; // never to the side of the page, even where the page can be scrolled sideways
      if (r.top + (window.scrollY || 0) >= Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0)) return false;
      const own = getComputedStyle(el);
      if (alphaOf(own.color) < 0.1 || alphaOf(own.webkitTextFillColor) < 0.1) return false; // text that cannot be seen
      if ((own.maskImage && own.maskImage !== "none") || (own.webkitMaskImage && own.webkitMaskImage !== "none")) return false;
      if (!paints(el)) { // no visible box of its own: it must sit tightly inside one that is drawn around it (a styled wrapper)
        const near = (b) => Math.abs(b.left - r.left) <= 24 && Math.abs(b.right - r.right) <= 24 && Math.abs(b.top - r.top) <= 24 && Math.abs(b.bottom - r.bottom) <= 24;
        let ok = false; for (let n = el.parentElement, i = 0; n && i < 3 && !ok; n = n.parentElement, i++) ok = paints(n) && near(n.getBoundingClientRect());
        if (!ok) return false;
      }
      let eff = 1; if (coveredByInert(el, r)) return false;
      for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (!inView && (cs.position === "fixed" || cs.position === "sticky" || cs.position === "absolute")) return false; // placed outside the screen on purpose
        if ((cs.maskImage && cs.maskImage !== "none") || (cs.webkitMaskImage && cs.webkitMaskImage !== "none")) return false; // a mask on any container can hide what is inside
        if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse" || (eff *= parseFloat(cs.opacity)) < 0.1) return false; // opacity multiplies down through the containers
        if (cs.filter && cs.filter !== "none") { const fo = /opacity\(\s*([\d.]+)(%?)\s*\)/.exec(cs.filter); if (fo && (fo[2] ? +fo[1] / 100 : +fo[1]) < 0.1) return false; } // filter:opacity(0) hides like opacity:0
        if ((cs.clipPath && cs.clipPath !== "none") || (cs.clip && cs.clip !== "auto" && cs.position !== "static") || cs.contentVisibility === "hidden") return false;
        if (n !== el && cs.overflow !== "visible") { // a box that clips its content: the field must overlap it
          const b = n.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || r.right <= b.left || r.left >= b.right || r.bottom <= b.top || r.top >= b.bottom) return false; const oh = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top), ow = Math.min(r.right, b.right) - Math.max(r.left, b.left); if (oh < Math.min(r.height * 0.5, 8) || ow < Math.min(r.width * 0.5, 8)) return false; /* a sliver of the field is not enough: the person must be able to see a real part of it */
        }
      }
      try { const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight) { const top = document.elementFromPoint(x, y); if (top && top !== el && !el.contains(top) && !top.contains(el) && !(el.labels && [...el.labels].some((l) => l === top || l.contains(top)))) return false; } } catch (e) {}
      return true;
    };
    // A placeholder counts as a visible question only if the page really draws it (not transparent, tiny, hidden or pushed off the field).
    const placeholderVisible = (el) => {
      try {
        if (!String(el.getAttribute("placeholder") || "").trim()) return false;
        const c = getComputedStyle(el, "::placeholder"), base = getComputedStyle(el);
        if (c.display === "none" || c.visibility === "hidden" || base.visibility === "hidden") return false;
        if (parseFloat(c.opacity) < 0.3 || alphaOf(c.color) < 0.3 || alphaOf(c.webkitTextFillColor || c.color) < 0.3) return false;
        if (parseFloat(c.fontSize) < 8) return false;
        const pw = el.clientWidth - (parseFloat(base.paddingLeft) || 0) - (parseFloat(base.paddingRight) || 0), ph = el.clientHeight - (parseFloat(base.paddingTop) || 0) - (parseFloat(base.paddingBottom) || 0);
        if (el.clientWidth && (pw < 24 || ph < Math.min(parseFloat(c.fontSize) || 8, 8))) return false; // padding that squeezes the text out of the box hides it (scan alert #52)
        if (Math.abs(parseFloat(c.textIndent) || 0) > 40 || Math.abs(parseFloat(c.letterSpacing) || 0) > 20) return false;
        if (c.color === base.backgroundColor && alphaOf(base.backgroundColor) > 0.9) return false;
        return true;
      } catch (e) { return false; }
    };
    // What the field and its question looked like when it was chosen. Compared again right before writing, so a page that changes the field in between gets nothing.
    const snapshot = (el) => [el.tagName, String(el.getAttribute("type") || "text").toLowerCase(), String(el.getAttribute("autocomplete") || "").toLowerCase(), [...(el.labels || [])].map(labelText).join(" ").replace(/\s+/g, " ").trim(), el.getAttribute("placeholder") || "", el.disabled ? "d" : "", el.readOnly ? "r" : "", (el.tagName === "SELECT" ? (el.selectedIndex > 0 && el.value !== "") : String(el.value || "").trim()) ? "v" : ""].join("|");
    const done = [], pend = [], plan = []; let fromAnswers = 0; // values are all set first and the page is told only afterwards, so it cannot rearrange the page between two fields
    const A = (Array.isArray(answers) ? answers : []).filter((a) => a && a.text && Array.isArray(a.match) && a.match.length);
    const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const answerFor = (q) => A.find((a) => a.match.some((k) => k && new RegExp("(^|[^a-z0-9])" + esc(String(k).toLowerCase()) + "([^a-z0-9]|$)").test(q)));
    document.querySelectorAll("input, textarea").forEach((el) => {
      try {
        const tag = el.tagName.toLowerCase(), type = (el.getAttribute("type") || "text").toLowerCase();
        if (tag === "input" && skipType.test(type)) return; if (el.disabled || el.readOnly || String(el.value || "").trim()) return;
        if (!visibleToUser(el)) return;
        const lab = [...(el.labels || [])].map(labelText).join(" "); // only a label the person can see
        const hint = [el.getAttribute("aria-label"), el.getAttribute("placeholder"), lab].map((s) => String(s || "").replace(/\s+/g, " ").trim()).filter(Boolean).join(" ");
        const key = [hint, el.name, el.id].join(" ");
        const ac = String(el.getAttribute("autocomplete") || "").toLowerCase().split(/\s+/).pop();
        const blocked = bad.test(key) && !rules.some((x) => x.ac && x.ac.includes(ac)); // contact rules skip employer/school/etc. fields; saved answers use their own keywords
        let hit = blocked ? null : rules.find((x) => x.ac && x.ac.includes(ac)) || rules.find((x) => x.types && x.types.includes(type));
        if (!hit && !blocked && !asks(hint)) hit = rules.find((x) => x.id !== "name" && (x.re.test(key) || x.re.test(words(key)))) || rules.find((x) => x.id === "name" && ([el.getAttribute("aria-label"), el.getAttribute("placeholder"), lab].some((t) => x.re.test(String(t || "").replace(/[*\u2731\u2217\s]+$/g, "").replace(/\s+/g, " ").trim())) || /^(_systemfield_)?(full_?)?name$/i.test(String(el.name || el.id || ""))));
        if (hit && (hit.id === "email" || hit.id === "phone")) { // the question the person reads must not contradict what the field is set up to take
          const seen = String(lab || el.getAttribute("placeholder") || "").replace(/\s+/g, " ").trim(), other = hit.id === "email" ? "phone" : "email", ro = rules.find((x) => x.id === other);
          if (seen && ro && ro.re.test(seen) && !hit.re.test(seen)) return;
          const acKind = /^tel/.test(ac) ? "phone" : ac === "email" ? "email" : ""; if (acKind && acKind !== hit.id) return; // the field says it takes a phone number but the question reads as email, or the reverse: leave it
        }
        if (!hit || (tag === "textarea" && hit.id !== "portfolio")) {
          // Not a contact field: a saved answer may fit the question text (never the field's name/id, which can be arbitrary).
          // Match only on the question the person can see: the visible label, else the placeholder (an aria-label is never shown, so it is not used). Never a mix, so a hidden label cannot steer a saved answer.
          const q = [lab, placeholderVisible(el) ? el.getAttribute("placeholder") : ""].map((s) => String(s || "").replace(/\s+/g, " ").trim()).find(Boolean) || ""; 
          const okType = tag === "textarea" || /^(text|search|)$/.test(type);
          const a = q && okType ? answerFor(q.toLowerCase()) : null;
          if (a && !(el.maxLength > 0 && a.text.length > el.maxLength)) {
            plan.push({ el, pr: tag === "textarea" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, v: String(a.text), tag: "answer:" + (a.id || ""), ans: true, snap: snapshot(el) });
          }
          return;
        }
        plan.push({ el, pr: tag === "textarea" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, v: String(hit.val), tag: hit.id, snap: snapshot(el) });
      } catch (e) {}
    });
    // ---- Fill from my resume (1.8): only when a reviewed resume profile is passed in. Same rules as above: visible fields only, empty fields only, never passwords, radios, checkboxes or the Submit button. ----
    const R = rich && typeof rich === "object" ? rich : null; const out = { fields: 0, jobs: 0, schools: 0, rowsAdded: 0, file: false }; let left = [], unmatched = [];
    if (R) {
      const planned = new Set(plan.map((x) => x.el));
      // A question only counts when its text sits next to the field: text parked far down the page cannot name a visible input.
      const near = (n, el) => { const a = n.getBoundingClientRect(), b = el.getBoundingClientRect(); return Math.max(0, a.top - b.bottom, b.top - a.bottom) <= 400; };
      const qOf = (el) => { let t = [...(el.labels || [])].filter((l) => near(l, el)).map(labelText).join(" "); if (!t.trim()) { const ids = String(el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean).slice(0, 3); t = ids.map((i) => { const n = document.getElementById(i); return n && near(n, el) ? labelText(n) : ""; }).join(" "); } if (!t.trim() && placeholderVisible(el)) t = el.getAttribute("placeholder"); return String(t || "").replace(/[*✱∗]/g, " ").replace(/\s+/g, " ").trim().slice(0, 160); };
      const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
      const parseD = (d) => { const m = /(?:(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s+)?((?:19|20)\d{2})/i.exec(String(d || "")); return m ? { m: m[1] ? MON.indexOf(m[1].toLowerCase()) + 1 : 0, y: m[2] } : null; };
      const fmtD = (d, el, q) => { const x = parseD(d); if (!x) return ""; const ph = String(el.getAttribute("placeholder") || ""); const two = (n) => (n < 10 ? "0" : "") + n;
        if (/mm\s*[\/.\-]\s*yyyy/i.test(ph)) return x.m ? two(x.m) + "/" + x.y : ""; if (/yyyy\s*[\/.\-]\s*mm/i.test(ph)) return x.m ? x.y + "-" + two(x.m) : ""; if (/^\s*yyyy\s*$/i.test(ph) || /\byear\b/i.test(q)) return x.y; return ""; };
      const countryAlias = (c) => { c = String(c || "").toLowerCase(); const a = { "united states": ["united states", "united states of america", "usa", "us", "u.s.", "u.s.a."], "united kingdom": ["united kingdom", "uk", "u.k.", "great britain", "england"], "united arab emirates": ["united arab emirates", "uae"], czechia: ["czechia", "czech republic"], "south korea": ["south korea", "korea, republic of", "republic of korea", "korea"] }; return a[c] || [c]; };
      const degreeKind = (t) => { t = String(t || "").toLowerCase(); if (/\b(ph\.?d|doctor)/.test(t)) return "phd"; if (/\b(mba|master|m\.?sc|m\.?a\.?|m\.?tech|m\.?e\.?|m\.?com|mca|llm|ms)\b/.test(t)) return "master"; if (/\b(bachelor|b\.?sc|b\.?a\.?|b\.?tech|b\.?e\.?|b\.?com|bca|llb|bs)\b/.test(t)) return "bachelor"; if (/associate/.test(t)) return "associate"; if (/high school|secondary|a-levels/.test(t)) return "highschool"; if (/diploma|certificate/.test(t)) return "diploma"; return ""; };
      const optKind = (t) => { t = String(t || "").toLowerCase(); if (/doctor|ph\.?d/.test(t)) return "phd"; if (/master|mba/.test(t)) return "master"; if (/bachelor/.test(t)) return "bachelor"; if (/associate/.test(t)) return "associate"; if (/high school|secondary|ged|a-level/.test(t)) return "highschool"; if (/diploma|certificate/.test(t)) return "diploma"; return ""; };
      const jobs = Array.isArray(R.jobs) ? R.jobs.slice(0, 8) : [], schools = Array.isArray(R.schools) ? R.schools.slice(0, 6) : [];
      const cur = jobs.find((j) => j.current) || jobs[0] || null;
      const KINDS = [ // order matters: the first that matches wins; each looks only at the question the person can see
        { k: "company", sec: "job", re: /^(current |most recent |present |previous |last )?(company|employer|organi[sz]ation)( name)?$/i },
        { k: "title", sec: "job", re: /^(current |most recent |present |previous |last )?(job |position |role )?(title|position|role)$/i },
        { k: "jstart", sec: "job", re: /(start|from|begin)/i, date: true }, { k: "jend", sec: "job", re: /(end|to|until)\b/i, date: true },
        { k: "school", sec: "edu", re: /^(school|university|college|institution|school name|university name)( or university)?$/i },
        { k: "degree", sec: "edu", re: /^(degree|degree type|level of education|highest (level of )?education|qualification)$/i },
        { k: "city", re: /^(current |home )?(city|town)( of residence)?$/i }, { k: "country", re: /^(current )?(country|country of residence)$/i },
        { k: "location", re: /^(current |your )?location( \(city.*\))?$/i }
      ];
      const sect = (el) => { const b = el.closest("fieldset, section, [role=group], div[class*=ntry], div[class*=ection]"); return b ? (b.querySelector("legend, h1, h2, h3, h4") || {}).textContent || "" : ""; };
      const kindOf = (q, sectionHint) => { if (!q) return null; for (const d of KINDS) { if (!d.re.test(q)) continue; if (d.date) { if (!/(job|work|employ|position|experience)/i.test(sectionHint || "")) continue; } return d; } return null; };
      const grpOf = (el) => { const g = el.closest("fieldset, [role=group]"); if (g) { const lg = g.querySelector("legend"); if (lg) return lg.textContent.slice(0, 60); const al = g.getAttribute("aria-label"); if (al) return al.slice(0, 60); const lb = g.getAttribute("aria-labelledby"), ln = lb && document.getElementById(lb.split(/\s+/)[0]); if (ln) return ln.textContent.slice(0, 60);
          const f = [...g.children].find((c) => /^(div|span|p|strong|b)$/i.test(c.tagName) && c.textContent.trim() && c.textContent.trim().length < 30 && !c.querySelector("input, select, textarea, button")); if (f) return f.textContent.trim(); }
        let n = el; for (let i = 0; i < 4 && n; i++, n = n.parentElement) { const p = n.previousElementSibling; if (p && /^(label|legend|span|div|p)$/i.test(p.tagName) && p.textContent && p.textContent.trim().length < 30 && !p.querySelector("input, select, textarea")) return p.textContent.trim(); } return ""; };
      const splitKind = (el, q) => { const m = /^(month|mm|year|yyyy)$/i.exec(q || ""); if (!m) return null; const part = /^m/i.test(m[1]) ? "m" : "y"; const sc = headBefore(el) || sect(el), job = /(job|work|employ|position|experience)/i.test(sc), edu = /(educat|school|degree|universit)/i.test(sc); if (job === edu) return null;
        const g = grpOf(el), which = /(from|start|begin)/i.test(g) ? "start" : /\b(to|end|until)\b/i.test(g) ? "end" : ""; if (!which) return null; if (edu && part === "m") return null; return { k: (job ? "j" : "e") + which + "_" + part, sec: job ? "job" : "edu" }; };
      const classify = () => { const list = []; document.querySelectorAll("input, textarea, select, button[aria-haspopup=listbox]").forEach((el) => { try {
        const tag = el.tagName.toLowerCase(), type = (el.getAttribute("type") || "text").toLowerCase(); if (tag === "input" && skipType.test(type)) return; if (el.disabled || el.readOnly) return;
        if (tag === "select" ? (el.selectedIndex > 0 && el.value !== "") : tag === "button" ? !/^\s*(select( one)?|choose( one)?|please select)?\s*[*✱]?\s*$/i.test(el.textContent || "") : String(el.value || "").trim()) return; if (planned.has(el)) return; if (!visibleToUser(el)) return;
        const q = qOf(el); if (!q) return; let d = splitKind(el, q) || kindOf(q, sect(el)); if (!d) return; if ((d.k === "company" || d.k === "title") && /^(current|most recent|present)/i.test(q)) d = Object.assign({}, d, { k: "cur_" + d.k }); list.push({ el, q, d }); } catch (e) {} }); return list; };
      const headBefore = (b) => { let last = ""; try { document.querySelectorAll("h1, h2, h3, h4, legend, [role=heading]").forEach((h) => { if (h.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) last = String(h.textContent || "").slice(0, 80); }); } catch (e) {} return last; }; // the nearest heading above a button: which part of the form it belongs to
      const addBtn = (sec) => { const re = sec === "job" ? /^\s*(\+\s*)?add( another| more)?\s*(employment|experience|work( experience| history)?|position|job|employer)?\s*$/i : /^\s*(\+\s*)?add( another| more)?\s*(education|school|degree|university)?\s*$/i;
        const secRe = sec === "job" ? /employ|experience|work|position|job/i : /educat|school|degree|universit/i;
        return [...document.querySelectorAll("button, [role=button]")].find((b) => { try { if (b.disabled || String(b.getAttribute("type") || "button").toLowerCase() === "submit" || b.closest("form button[type=submit]") === b) return false; const t = labelText(b).replace(/\s+/g, " ").trim(); if (!t || t.length > 40 || !re.test(t)) return false; if (!(sec === "job" ? /employ|experience|work|position|job/i : /educat|school|degree|universit/i).test(t)) { const box = b.closest("section, fieldset, div[class], div[id]"); const hd = box ? (box.querySelector("h1,h2,h3,h4,legend") || {}).textContent || "" : ""; if (!secRe.test(hd + " " + (b.getAttribute("aria-label") || "")) && !secRe.test(headBefore(b))) return false; } return visibleToUser(b); } catch (e) { return false; } }); };
      const countOf = (list, k) => list.filter((x) => x.d.k === k).length;
      // add the missing rows (a click on "Add another" is the only button this ever presses), then look at the page again
      let cls = classify();
      for (const [sec, key, want] of [["job", "company", jobs.length], ["edu", "school", schools.length]]) {
        for (let i = 0; i < 7 && countOf(cls, key) < want && countOf(cls, key) > 0; i++) { const b = addBtn(sec); if (!b) break; const before = cls.length; const type = b.getAttribute("type"), isButton = b.tagName === "BUTTON"; // a button with no type submits its form, so it is pressed as a plain button
          try { b.scrollIntoView({ block: "center", behavior: "instant" }); if (isButton) b.setAttribute("type", "button"); b.click(); } catch (e) { break; } finally { if (isButton) { if (type === null) b.removeAttribute("type"); else b.setAttribute("type", type); } } out.rowsAdded++; await new Promise((res) => setTimeout(res, 350)); cls = classify(); if (cls.length <= before) break; }
      }
      const seen = {}; const nextOf = (k) => (seen[k] = (seen[k] || 0) + 1) - 1;
      cls.forEach((c) => { const idx = nextOf(c.d.k); let v = "", opt = null; const el = c.el, tag = el.tagName.toLowerCase();
        const job = c.d.k === "cur_company" || c.d.k === "cur_title" ? cur : (c.d.k === "company" || c.d.k === "title" || c.d.k === "jstart" || c.d.k === "jend" ? jobs[idx] : null);
        if ((c.d.k === "company" || c.d.k === "cur_company") && job) v = job.company; else if ((c.d.k === "title" || c.d.k === "cur_title") && job) v = job.title;
        else if ((c.d.k === "jstart" || c.d.k === "jend") && job && /(job|work|employ|position|experience)/i.test(sect(el))) v = fmtD(c.d.k === "jstart" ? job.start : job.end, el, c.q);
        else if (/^[je](start|end)_[my]$/.test(c.d.k)) { const sp = /^([je])(start|end)_([my])$/.exec(c.d.k), rec = sp[1] === "j" ? jobs[idx] : schools[idx]; if (rec && !(sp[2] === "end" && rec.current)) { const x = parseD(sp[2] === "start" ? rec.start : rec.end); if (x) v = sp[3] === "y" ? x.y : (x.m ? (x.m < 10 ? "0" : "") + x.m : ""); } }
        else if (c.d.k === "school" && schools[idx]) v = schools[idx].school; else if (c.d.k === "degree" && schools[idx]) v = schools[idx].degree;
        else if (c.d.k === "city") v = R.city || ""; else if (c.d.k === "location") v = [R.city, R.country].filter(Boolean).join(", "); else if (c.d.k === "country") v = R.country || "";
        if (!v) return; const entry = { el, v: String(v).slice(0, 200), tag: "resume:" + c.d.k, snap: snapshot(el), rich: true, k: c.d.k };
        if (tag === "select") { // pick an option only when exactly one option says the same thing
          const opts = [...el.options].filter((o) => o.value !== "" && !el.disabled);
          let hit = []; if (c.d.k === "country") { const al = countryAlias(R.country); hit = opts.filter((o) => al.includes(o.text.trim().toLowerCase())); } else if (c.d.k === "degree") { const k = degreeKind(v); hit = k ? opts.filter((o) => optKind(o.text) === k) : []; }
          if (hit.length !== 1) return; entry.opt = hit[0].value; entry.pr = HTMLSelectElement.prototype; entry.v = hit[0].value; }
        else if (tag === "button") { // a dropdown button (the list opens when it is clicked): only country and degree, and only when exactly one option says the same thing
          if (c.d.k !== "degree" && c.d.k !== "country") return; const dk = degreeKind(v), al = countryAlias(R.country); if (c.d.k === "degree" && !dk) return;
          entry.combo = { q: "", btn: true, pick: (texts) => texts.map((t, i) => (c.d.k === "country" ? al.includes(t.trim().toLowerCase()) : optKind(t) === dk) ? i : -1).filter((i) => i >= 0) }; entry.pr = HTMLInputElement.prototype; }
        else if ((c.d.k === "degree" || c.d.k === "country") && tag === "input" && (el.getAttribute("role") === "combobox" || el.getAttribute("aria-haspopup") === "listbox" || (el.getAttribute("aria-autocomplete") === "list" && el.getAttribute("aria-controls")))) { // a searchable dropdown: type a short search, then click the one option that matches
          const dk = degreeKind(v), q = c.d.k === "country" ? R.country : ({ phd: "Doctor", master: "Master", bachelor: "Bachelor", associate: "Associate", highschool: "High school", diploma: "Diploma" })[dk]; if (!q) return;
          const al = countryAlias(R.country); entry.combo = { q, pick: (texts) => texts.map((t, i) => (c.d.k === "country" ? al.includes(t.trim().toLowerCase()) : (dk && optKind(t) === dk)) ? i : -1).filter((i) => i >= 0) }; entry.pr = HTMLInputElement.prototype; }
        else if (c.d.k === "degree" || c.d.k === "country") { if (tag === "textarea") return; entry.pr = HTMLInputElement.prototype; }
        else entry.pr = tag === "textarea" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        if (el.maxLength > 0 && entry.v.length > el.maxLength) return; plan.push(entry); planned.add(el);
        if (c.d.k === "company" || c.d.k === "title") out.jobs = Math.max(out.jobs, idx + 1); if (c.d.k === "school") out.schools = Math.max(out.schools, idx + 1); });
      // the resume file, only into a box about the resume that the person can see
      const f = R.file; if (f && f.b64 && f.name) { try {
        const inputs = [...document.querySelectorAll("input[type=file]")].filter((el) => !el.disabled && !(el.files && el.files.length));
        for (const el of inputs) { const box = el.closest("label, [class*=upload], [class*=drop], [class*=attach], fieldset, div"); const around = (labelText(box || el) + " " + qOf(el) + " " + String(el.getAttribute("aria-label") || "")).toLowerCase(); // only text the person can read counts: a hidden input named "resume" is not a resume question (scan alert #51)
          if (!/resume|\bcv\b|curriculum/.test(around) || /cover.?letter|photo|portfolio/.test(around)) continue;
          const acc = String(el.getAttribute("accept") || "").toLowerCase(); const ext = (f.name.split(".").pop() || "").toLowerCase(); if (acc && !(acc.split(",").some((a) => { a = a.trim(); return a === "." + ext || a === (f.type || "").toLowerCase() || a === "application/*" || a === "*/*"; }))) continue;
          let shown = visibleToUser(el);
          if (!shown && box) { // a styled upload box hides the real file input: the visible box itself must be drawn, on screen and not covered
            try { box.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }); } catch (e) {} await new Promise((res) => setTimeout(res, 40));
            const bs = getComputedStyle(box), r = box.getBoundingClientRect(); const vw = document.documentElement.clientWidth || innerWidth;
            if (r.width >= 40 && r.height >= 16 && bs.visibility !== "hidden" && bs.display !== "none" && parseFloat(bs.opacity) > 0.3 && alphaOf(bs.color) > 0.1 && r.right > 0 && r.left < vw && r.bottom > 0 && r.top < innerHeight) {
              const t = document.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 0), vw - 1), Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1)); shown = !!t && box.contains(t) && !coveredByInert(box, r); } }
          if (!shown) continue;
          plan.push({ el, file: f, tag: "resume:file", snap: "file", rich: true }); break; } } catch (e) {} }
      // what is left for the person: legal, visa, equal-opportunity and pay questions are never filled; anything else required that could not be matched
      const LEFT = /authori[sz]ed to work|work authori[sz]ation|right to work|legally|sponsor|\bvisa\b|veteran|disabilit|gender|\brace\b|ethnic|hispanic|latino|diversity|equal opportunity|\beeo\b|pronoun|sexual orientation|salary|compensation|pay expectation/i;
      const seenQ = new Set(); const planned2 = new Set(plan.map((x) => x.el));
      document.querySelectorAll("input, textarea, select").forEach((el) => { try {
        const tag = el.tagName.toLowerCase(), type = (el.getAttribute("type") || "text").toLowerCase(); if (/^(hidden|password|submit|button|image|reset|file)$/.test(type) || el.disabled) return; if (type === "radio" || type === "checkbox" ? !(() => { const r = el.getBoundingClientRect(), c = getComputedStyle(el); return r.width >= 6 && r.height >= 6 && c.display !== "none" && c.visibility !== "hidden"; })() : !visibleToUser(el)) return;
        let q = qOf(el); if (type === "radio" || type === "checkbox") { const fs = el.closest("fieldset, [role=radiogroup], [role=group]"); q = fs ? ((fs.querySelector("legend") ? labelText(fs.querySelector("legend")) : "") || String(fs.getAttribute("aria-label") || "")).replace(/[*\s]+/g, " ").trim() : q; }
        q = String(q || "").slice(0, 110); if (!q || seenQ.has(q.toLowerCase())) return;
        let empty; if (type === "radio") { const g = el.name ? [...document.getElementsByName(el.name)] : [el]; empty = !g.some((r) => r.checked); } else if (type === "checkbox") empty = !el.checked; else if (tag === "select") empty = !(el.selectedIndex > 0 && el.value !== ""); else empty = !String(el.value || "").trim();
        if (!empty || planned2.has(el)) return; seenQ.add(q.toLowerCase());
        if (LEFT.test(q)) left.push(q); else if ((el.required || el.getAttribute("aria-required") === "true" || /\*\s*$/.test([...(el.labels || [])].map((l) => l.textContent).join(" "))) && unmatched.length < 8 && type !== "checkbox") unmatched.push(q);
      } catch (e) {} });
      left = left.slice(0, 8);
    }
    // Final gate, the same for every field and independent of how the page is styled: bring the field into view, then write to it only if (1) the browser reports it as really visible
    // (not covered, clipped, masked or see-through) and (2) a click on any of five points of the field would land on the field itself. A field that fails either test is never written to.
    const sx0 = window.scrollX, sy0 = window.scrollY;
    const verify = async (el) => {
      try { el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }); } catch (e) {}
      await new Promise((res) => setTimeout(res, 40));
      const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
      const vw = document.documentElement.clientWidth || innerWidth;
      if (r.right <= 0 || r.left >= vw || r.bottom <= 0 || r.top >= innerHeight) return false;
      const own = (t) => t === el || el.contains(t) || (el.labels && [...el.labels].some((l) => l === t || l.contains(t)));
      for (const [px, py] of [[0.5, 0.5], [0.2, 0.5], [0.8, 0.5], [0.5, 0.25], [0.5, 0.75]]) {
        const x = Math.min(Math.max(r.left + r.width * px, 0), vw - 1), y = Math.min(Math.max(r.top + r.height * py, 0), innerHeight - 1);
        const t = document.elementFromPoint(x, y); if (!t || !own(t)) return false;
      }
      const seen = await new Promise((res) => {
        let fin = false; const end = (v) => { if (!fin) { fin = true; res(v); } };
        try {
          const io = new IntersectionObserver((es) => { const en = es[es.length - 1]; try { io.disconnect(); } catch (e) {} end("isVisible" in en ? en.isIntersecting && en.isVisible : null); }, { threshold: [0.3], trackVisibility: true, delay: 100 });
          io.observe(el); setTimeout(() => { try { io.disconnect(); } catch (e) {} end(null); }, 900);
        } catch (e) { end(null); }
      });
      return seen !== false; // null only where the browser cannot say; the click-point test above still applied
    };
    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    const listOpts = (el) => { const lid = el.getAttribute("aria-controls") || el.getAttribute("aria-owns"); let root = lid ? document.getElementById(lid) : null;
      if (!root) { let p = el.parentElement; for (let i = 0; i < 4 && p && !root; i++, p = p.parentElement) if (p.querySelector("[role=option]")) root = p; }
      if (!root && el.tagName === "BUTTON") root = document.body;
      return root ? [...root.querySelectorAll("[role=option]")].filter((o) => { const r = o.getBoundingClientRect(); return r.width > 1 && r.height > 1; }) : []; };
    // A button with no type, or type submit, sends its form when clicked. Press it as a plain button, then put it back.
    const asPlain = (node, press) => { const b = node.closest("button, input[type=submit], input[type=image]"); if (!b) return press(); const type = b.getAttribute("type");
      try { b.setAttribute("type", "button"); press(); } finally { if (type === null) b.removeAttribute("type"); else b.setAttribute("type", type); } };
    const comboFill = async (it) => { // types a short search into a searchable dropdown and clicks the option only when exactly one option matches; otherwise puts everything back
      const el = it.el, sp = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      const undo = () => { try { if (it.combo.btn) { el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); return; } sp.call(el, ""); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); } catch (e) {} };
      try { el.focus(); el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true })); if (it.combo.btn) asPlain(el, () => el.click()); else { sp.call(el, it.combo.q); el.dispatchEvent(new Event("input", { bubbles: true })); }
        let opts = []; for (let i = 0; i < 10 && !opts.length; i++) { await sleep(150); opts = listOpts(el); }
        const hit = it.combo.pick(opts.map((o) => String(o.textContent || ""))); if (hit.length !== 1) { undo(); return false; }
        const o = opts[hit[0]]; asPlain(o, () => ["mousedown", "mouseup", "click"].forEach((t) => o.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true })))); await sleep(80); return true;
      } catch (e) { undo(); return false; } };
    for (const it of plan) {
      try {
        if (!it.file && !(await verify(it.el))) continue;
        // Check again, right before writing: same kind of field, same question, still empty, and never a password or other skipped type.
        if ((!it.file && snapshot(it.el) !== it.snap) || (it.el.tagName === "INPUT" && !it.file && skipType.test(String(it.el.getAttribute("type") || "text").toLowerCase())) || it.el.type === "password") continue; // no await between this check and the write below
        if (it.file) { // a resume file: only into a file box about the resume, and only when it is still empty
          if (it.el.type !== "file" || (it.el.files && it.el.files.length)) continue;
          const bin = atob(String(it.file.b64)); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          const dt = new DataTransfer(); dt.items.add(new File([u8], String(it.file.name).slice(0, 120), { type: String(it.file.type || "application/octet-stream") })); it.el.files = dt.files;
          pend.push(it.el); done.push(it.tag); out.file = true; continue; }
        if (it.combo) { if (await comboFill(it)) { done.push(it.tag); out.fields++; } continue; }
        Object.getOwnPropertyDescriptor(it.pr, "value").set.call(it.el, it.v);
        pend.push(it.el); done.push(it.tag); if (it.ans) fromAnswers++; if (it.rich) out.fields++;
      } catch (e) {}
    }
    try { window.scrollTo({ left: sx0, top: sy0, behavior: "instant" }); } catch (e) {}
    pend.forEach((el) => { try { try { el.focus({ preventScroll: true }); } catch (e) {} el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); try { el.blur(); } catch (e) {} el.dispatchEvent(new FocusEvent("focusout", { bubbles: true })); } catch (e) {} }); // pages such as Workday keep a value only after the field has been left, as when a person types and moves on
    return R ? { count: done.length, filled: done, fromAnswers, resume: out, left, unmatched } : { count: done.length, filled: done, fromAnswers };
  }
  const api = { fill };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_autofill = api;
})(typeof self !== "undefined" ? self : this);
