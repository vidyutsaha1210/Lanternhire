// Fills basic contact details on the page the user is looking at, only when the user clicks the button.
// Fields filled: name, first/last name, email, phone, LinkedIn, GitHub, portfolio. Never touches passwords, files,
// checkboxes, choices, empty-required answers or the submit button, and never overwrites a field that already has text.
//   fill(profile) -> {count, filled:[ids]}   runs inside the page; it is self-contained so it can be injected
(function (root) {
  function fill(profile) {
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
    const done = [];
    document.querySelectorAll("input, textarea").forEach((el) => {
      try {
        const tag = el.tagName.toLowerCase(), type = (el.getAttribute("type") || "text").toLowerCase();
        if (tag === "input" && skipType.test(type)) return; if (el.disabled || el.readOnly || String(el.value || "").trim()) return;
        const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
        const lab = [...(el.labels || [])].map((l) => l.textContent).join(" ");
        const hint = [el.getAttribute("aria-label"), el.getAttribute("placeholder"), lab].map((s) => String(s || "").replace(/\s+/g, " ").trim()).filter(Boolean).join(" ");
        const key = [hint, el.name, el.id].join(" ");
        const ac = String(el.getAttribute("autocomplete") || "").toLowerCase().split(/\s+/).pop();
        if (bad.test(key) && !rules.some((x) => x.ac && x.ac.includes(ac))) return;
        let hit = rules.find((x) => x.ac && x.ac.includes(ac)) || rules.find((x) => x.types && x.types.includes(type));
        if (!hit) hit = rules.find((x) => x.id !== "name" && x.re.test(key)) || rules.find((x) => x.id === "name" && ([el.getAttribute("aria-label"), el.getAttribute("placeholder"), lab].some((t) => x.re.test(String(t || "").replace(/[*\u2731\u2217\s]+$/g, "").replace(/\s+/g, " ").trim())) || /^(_systemfield_)?(full_?)?name$/i.test(String(el.name || el.id || ""))));
        if (!hit || (tag === "textarea" && hit.id !== "portfolio")) return;
        const proto = tag === "textarea" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(hit.val));
        el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
        done.push(hit.id);
      } catch (e) {}
    });
    return { count: done.length, filled: done };
  }
  const api = { fill };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_autofill = api;
})(typeof self !== "undefined" ? self : this);
