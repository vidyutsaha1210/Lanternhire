// Compares the resume with the job description using the job's own words. Works for any field; no AI, no network.
(function (root) {
  const STOP = new Set("a an the base and or of for to in on at with by from as is are be will can you your we our us they their this that these those it its into over under about across within including such other more most also not but if than then who what which when where how all any each per via etc able ability strong excellent good great new best well team teams work working role job position company candidate candidates looking join responsibilities responsibility required requirements preferred plus years year experience experienced skills skill knowledge understanding must should may have has had do does using use used make help helps need needs needed day days week weekly opportunity opportunities benefits salary apply application equal employer employment people business environment ensure provide providing support supporting".split(" "));
  const REQ_HEAD = /(requirements?|qualifications?|what you('|’)?ll need|must have|you have|who you are|about you|skills|what we('|’)?re looking for|minimum)/i;
  const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");
  // Trim dots and slashes from both ends of a word without a pattern that can be slow on a hostile run of them.
  function trimDots(w) { let a = 0, b = w.length; while (a < b && (w[a] === "." || w[a] === "/")) a++; while (b > a && (w[b - 1] === "." || w[b - 1] === "/")) b--; return w.slice(a, b); }
  function words(t) { return String(t || "").slice(0, 400000).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9+#./ ]+/g, " ").split(/\s+/).filter(Boolean).map(trimDots).filter(Boolean); }
  const DISP = new Map();
  function terms(job) {
    const desc = String(job.description || ""); const w = words(desc); const tw = words(String(job.title || "").slice(0, 300));
    // find the part of the text after a requirements-style heading
    let reqStart = -1; const m = desc.search(REQ_HEAD); if (m >= 0) reqStart = words(desc.slice(0, m)).length;
    const weight = new Map(); const bump = (k, v, shown) => { weight.set(k, (weight.get(k) || 0) + v); if (shown && !DISP.has(k)) DISP.set(k, shown); };
    // The company's own name and work-permit words are not skills a resume should "add".
    const skip = new Set(words(String(job.company || "").slice(0, 200)).concat(["visa", "visas", "sponsorship", "sponsor", "relocation", "authorization", "authorisation", "citizenship"]).map(stem).concat(["visa", "visas", "sponsorship"]));
    const ok = (x) => x.length > 2 && !STOP.has(x) && !skip.has(x) && !skip.has(stem(x)) && !/^\d+$/.test(x);
    for (let i = 0; i < w.length; i++) {
      const inReq = reqStart >= 0 && i >= reqStart ? 1.5 : 1;
      if (ok(w[i])) bump(stem(w[i]), inReq, w[i]);
      if (i + 1 < w.length && ok(w[i]) && ok(w[i + 1])) bump(stem(w[i]) + " " + stem(w[i + 1]), 1.5 * inReq, w[i] + " " + w[i + 1]);
    }
    tw.forEach((x) => { if (ok(x)) bump(stem(x), 3, x); });
    return [...weight.entries()].filter(([, v]) => v >= 1.5).sort((a, b) => b[1] - a[1]).slice(0, 30);
  }
  function has(resumeStems, resumeText, term) { return term.includes(" ") ? resumeText.includes(term) : resumeStems.has(term); }
  function requiredYears(desc) {
    const re = /(\d{1,2})\s*\+?\s*(?:-\s*\d{1,2}\s*)?\+?\s*years?[^.]{0,60}(?:experience|exp)/gi; let m, best = 0; while ((m = re.exec(desc))) best = Math.max(best, +m[1]); return best || null;
  }
  function fit(resumeText, job, resumeYears) {
    const rt = words(resumeText).join(" "); const stems = new Set(words(resumeText).map(stem));
    const ts = terms(job); if (!job.description || ts.length < 5) return { level: "unknown", reason: "This page does not include a job description to compare with." };
    let total = 0, got = 0; const matched = [], missing = [];
    ts.forEach(([t, wt]) => { total += wt; if (has(stems, rt, t)) { got += wt; matched.push(t); } else missing.push(t); });
    const cov = got / total; const ry = requiredYears(job.description); const notes = [];
    if (ry != null && resumeYears != null) notes.push(resumeYears >= ry ? "The job asks for " + ry + "+ years; your dates add up to about " + resumeYears + "." : "The job asks for " + ry + "+ years; your dates add up to about " + resumeYears + ". That is a gap.");
    const degree = /\b(bachelor|master|phd|doctorate|degree)\b/i.test(job.description);
    if (degree && !/\b(bachelor|master|phd|doctorate|degree|b\.?sc|m\.?sc|mba|diploma|university|college)\b/i.test(resumeText)) notes.push("The job mentions a degree and your resume does not show one.");
    const uni = new Set(matched.concat(missing).filter((x) => !x.includes(" ")));
    const dedupe = (list) => { return list.filter((x) => !x.includes(" ") || !x.split(" ").every((p) => uni.has(p))); };
    const matchedD = dedupe(matched), missingD = dedupe(missing);
    const level = cov >= 0.6 ? "strong" : cov >= 0.4 ? "possible" : "weak";
    const gap = ry != null && resumeYears != null && resumeYears + 1 < ry;
    return { level: gap && level === "strong" ? "possible" : level, coverage: Math.round(cov * 100), matched: matchedD.slice(0, 12).map((x) => DISP.get(x) || x), missing: missingD.slice(0, 12).map((x) => DISP.get(x) || x), notes,
      note: "This compares words, not skill. It is a guide to what to add or stress, not a chance of being hired." };
  }
  const api = { fit, terms, requiredYears };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_fit = api;
})(typeof self !== "undefined" ? self : this);
