// Fills a plain cover-letter template from the user's own details, resume and the job. No AI and no invented claims:
// only skills that the match check found on the resume are named, and every gap is left as a [bracketed] prompt.
//   draft({profile, job, matched, years}) -> {text, note, blanks}
(function (root) {
  const clean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, n || 120);
  const list = (a) => (a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
  function draft(o) {
    o = o || {}; const p = o.profile || {}, j = o.job || {};
    const name = clean(p.name) || "[Your name]", company = clean(j.company), title = clean(j.title);
    const skills = (Array.isArray(o.matched) ? o.matched : []).map((s) => clean(s, 40)).filter(Boolean).slice(0, 5);
    const yrs = Number(o.years) >= 1 ? Math.round(Number(o.years)) : 0;
    const L = ["Dear Hiring Team" + (company ? " at " + company : "") + ","];
    L.push("I am writing to apply for the " + (title || "[job title]") + " position" + (company ? " at " + company : "") + "." + (yrs ? " I bring about " + yrs + " years of experience." : ""));
    L.push(skills.length ? "The role asks for " + list(skills) + ", and my background includes " + (skills.length > 1 ? "them" : "it") + ". [Say where you used " + (skills.length > 1 ? "them" : "it") + ".]" : "[Name two or three skills from the job ad that you really have, and where you used them.]");
    L.push("[Add one specific result you achieved, with a number if you can.]");
    L.push("I would welcome the chance to talk about how I can contribute" + (company ? " to " + company : "") + ". Thank you for your time.");
    const contact = [clean(p.email, 200), clean(p.phone, 40), clean(p.linkedin, 200)].filter(Boolean).join(" | ");
    L.push("Kind regards,\n" + name + (contact ? "\n" + contact : ""));
    const text = L.join("\n\n");
    return { text, blanks: (text.match(/\[/g) || []).length, note: "A plain template filled from your own details. It is not written by AI. Replace every [bracket], edit it, and keep only what is true." };
  }
  const api = { draft };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_coverletter = api;
})(typeof self !== "undefined" ? self : this);
