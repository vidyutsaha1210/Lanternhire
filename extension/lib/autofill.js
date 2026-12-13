// Fills basic contact details on the page the user is looking at, only when the user clicks the button.
// Fields filled: name, first/last name, email, phone, LinkedIn, GitHub, portfolio. Never touches passwords, files,
// checkboxes, choices, empty-required answers or the submit button, and never overwrites a field that already has text.
//   fill(profile, answers?) -> {count, filled:[ids], fromAnswers:n}   runs inside the page; it is self-contained so it can be injected
//   answers (optional, from the user's saved-answers library): [{id, match:[keywords], text}]. A text box or text area whose question
//   (label, aria-label or placeholder) contains one of an answer's keywords as whole words gets that answer, only if it is empty and
//   the answer fits maxlength. Radios, checkboxes, dropdowns, files and passwords are never touched.
(function (root) {
  async function fill(profile, answers, onlyOrigin) {
    if (onlyOrigin && location.origin !== onlyOrigin) return { count: 0, filled: [], fromAnswers: 0 }; // the page is no longer the site that was approved
    // Ask the browser itself which fields on screen can really be seen (it knows about overlays, filters, masks and clipping that no style check can list); a field it reports as not visible is skipped.
    const iv = new Map();
    {
      const w = document.documentElement.clientWidth || innerWidth;
      const cands = [...document.querySelectorAll("input, textarea")].filter((e) => { const r = e.getBoundingClientRect(); return r.width >= 2 && r.height >= 2 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < w; });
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
      { id: "email", ac: ["email"], types: ["email"], re: /e-?mail/i, val: P.email },
      { id: "phone", ac: ["tel", "tel-national"], types: ["tel"], re: /phone|mobile|telephone|cell/i, val: P.phone },
      { id: "first", ac: ["given-name"], re: /first.?name|given.?name|forename/i, val: first },
      { id: "last", ac: ["family-name"], re: /last.?name|family.?name|surname/i, val: last },
      { id: "name", ac: ["name"], re: /^(your |full |legal |candidate )*name$/i, val: P.name },
      { id: "linkedin", re: /linkedin/i, val: P.linkedin },
      { id: "github", re: /github/i, val: P.github },
      { id: "portfolio", re: /portfolio|personal.?(web)?site|website/i, val: P.portfolio }
    ].filter((r) => r.val);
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
        if (Math.abs(parseFloat(c.textIndent) || 0) > 40 || Math.abs(parseFloat(c.letterSpacing) || 0) > 20) return false;
        if (c.color === base.backgroundColor && alphaOf(base.backgroundColor) > 0.9) return false;
        return true;
      } catch (e) { return false; }
    };
    // What the field and its question looked like when it was chosen. Compared again right before writing, so a page that changes the field in between gets nothing.
    const snapshot = (el) => [el.tagName, String(el.getAttribute("type") || "text").toLowerCase(), String(el.getAttribute("autocomplete") || "").toLowerCase(), [...(el.labels || [])].map(labelText).join(" ").replace(/\s+/g, " ").trim(), el.getAttribute("placeholder") || "", el.disabled ? "d" : "", el.readOnly ? "r" : "", String(el.value || "").trim() ? "v" : ""].join("|");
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
        if (!hit && !blocked) hit = rules.find((x) => x.id !== "name" && x.re.test(key)) || rules.find((x) => x.id === "name" && ([el.getAttribute("aria-label"), el.getAttribute("placeholder"), lab].some((t) => x.re.test(String(t || "").replace(/[*\u2731\u2217\s]+$/g, "").replace(/\s+/g, " ").trim())) || /^(_systemfield_)?(full_?)?name$/i.test(String(el.name || el.id || ""))));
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
    for (const it of plan) {
      try {
        if (!(await verify(it.el))) continue;
        // Check again, right before writing: same kind of field, same question, still empty, and never a password or other skipped type.
        if (snapshot(it.el) !== it.snap || (it.el.tagName === "INPUT" && skipType.test(String(it.el.getAttribute("type") || "text").toLowerCase())) || it.el.type === "password") continue; // no await between this check and the write below
        Object.getOwnPropertyDescriptor(it.pr, "value").set.call(it.el, it.v);
        pend.push(it.el); done.push(it.tag); if (it.ans) fromAnswers++;
      } catch (e) {}
    }
    try { window.scrollTo({ left: sx0, top: sy0, behavior: "instant" }); } catch (e) {}
    pend.forEach((el) => { try { el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) {} });
    return { count: done.length, filled: done, fromAnswers };
  }
  const api = { fill };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_autofill = api;
})(typeof self !== "undefined" ? self : this);
