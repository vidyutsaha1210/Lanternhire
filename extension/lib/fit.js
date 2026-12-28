// Compares the resume with the job description using the job's own words. Works for any field; no AI, no network.
(function (root) {
  const STOP = new Set("a an the base and or of for to in on at with by from as is are be will can you your we our us they their this that these those it its into over under about across within including such other more most also not but if than then who what which when where how all any each per via etc able ability strong excellent good great new best well team teams work working role job position company candidate candidates looking join responsibilities responsibility required requirements preferred plus years year experience experienced skills skill knowledge understanding must should may have has had do does using use used make help helps need needs needed day days week weekly opportunity opportunities benefits salary apply application equal design develop developing maintain perform plan execute manage install configure administer implement create creating define deliver drive ensure ensuring review analyze analyse collect validate troubleshoot troubleshooting upgrade automate lead leading expert specialist senior junior total relevant location full time remote hybrid onsite shift mandatory nice like looking seeking based one two three key complex existing various related across level high standards processes process employer employment people business environment customer customers online information millions product products company companies join mission world global build building built get take make want love impact great drive help helping every one day growth grow scale solutions solution services service experiences ensure provide providing support supporting end ends paid pay out own self face entirely during week weeks leave employee employees member members program programs starting start earn life per perks perk benefit hybrid monday friday offer offers ideal highly well-being day days".split(" "));
  const REQ_HEAD = /(requirements?|qualifications?|what you('|’)?ll need|must have|you have|who you are|about you|skills|what we('|’)?re looking for|minimum)/i;
  const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");
  // Trim dots and slashes from both ends of a word without a pattern that can be slow on a hostile run of them.
  function trimDots(w) { let a = 0, b = w.length; while (a < b && (w[a] === "." || w[a] === "/")) a++; while (b > a && (w[b - 1] === "." || w[b - 1] === "/")) b--; return w.slice(a, b); }
  function words(t) { return String(t || "").slice(0, 400000).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9+#./ ]+/g, " ").split(/\s+/).filter(Boolean).map(trimDots).filter(Boolean); }
  const DISP = new Map();
  const NOTSKILL = new Set("usa the and our you are all inc ltd llc gmbh pln usd eur gbp inr ctc lpa eeo dei ceo cto faq est ist cet pdf usd emea apac www http https job hiring note key".split(" "));
  // Two words are a term only if they are a known phrase, are repeated, or are in the job title; other neighbours are noise.
  const PHRASES = new Set(["machine learning", "data analysis", "data analytics", "project management", "power bi", "workload scheduler", "workload automation", "incident management", "problem management", "change management", "disaster recovery", "system automation", "rest apis", "customer service", "patient care", "accounts payable", "accounts receivable", "business development", "lesson planning", "stock control", "first aid", "food safety", "health safety", "infection control", "google cloud", "unit testing", "test automation", "stakeholder management", "performance tuning"].map((p) => p.split(" ").map(stem).join(" ")));
  // "TWS/TWSz" or "Linux/UNIX" also counts as each of its parts.
  const parts = (list) => list.concat(...list.filter((w) => w.includes("/")).map((w) => w.split("/").filter(Boolean)));
  const phrased = (t) => t.slice(0, 400000).split(/[,;:()\[\]\u2022|!?\n]+|\.(?=\s|$)/).map(words).filter((s) => s.length);
  // Sentences about the law, pay, benefits or the employer itself are not things a resume should contain.
  const BOILER = /equal (opportunity|employment)|reasonable (accommodations?|adjustments)|(disability|veteran) status|protected veteran|regardless of [^.]{0,80}(race|gender|disability|religion)|sexual orientation|national origin|recruit(ing|ment) (scams?|fraud)|never ask|privacy (notice|policy)|background check|e-?verify|(salary|compensation|pay) (range|band|package)|base (pay|salary)|(we offer|our)\b[^.]{0,60}\b(benefits|perks)\b|benefits include|401\s?\(?k|health insurance|medical, dental|paid (time off|leave)|parental leave|applicants? (will|with)|qualified applicants|how we (use|process) your|your (personal )?(data|information)|cash outs?|insurance (plans?|coverage)|(life|disability) insurance|weeks? (of )?(fully )?paid|annual leave|holiday allowance|equity (grant|package)/i;
  const own = (d) => d.split(/(?<=[.!?])\s+/).filter((s) => s.length > 600 || !BOILER.test(s)).join(" ");
  function terms(job) {
    const desc = own(String(job.description || "")); const segs = phrased(desc); const w = [].concat(...segs); const ends = new Set(); segs.reduce((n, s) => { ends.add(n + s.length - 1); return n + s.length; }, 0); const tw = words(String(job.title || "").slice(0, 300));
    // find the part of the text after a requirements-style heading
    let reqStart = -1; const m = desc.search(REQ_HEAD); if (m >= 0) reqStart = words(desc.slice(0, m)).length;
    const weight = new Map(); const bump = (k, v, shown) => { weight.set(k, (weight.get(k) || 0) + v); if (shown && !DISP.has(k)) DISP.set(k, shown); };
    // The company's own name and work-permit words are not skills a resume should "add".
    const skip = new Set(words(String(job.company || "").slice(0, 200)).concat(words(String(job.location || "").slice(0, 200)),["visa", "visas", "sponsorship", "sponsor", "relocation", "authorization", "authorisation", "citizenship"]).map(stem).concat(["visa", "visas", "sponsorship"]));
    const ok = (x) => x.length > 2 && !STOP.has(x) && !skip.has(x) && !skip.has(stem(x)) && !/^\d+$/.test(x);
    for (let i = 0; i < w.length; i++) {
      const inReq = reqStart >= 0 && i >= reqStart ? 1.5 : 1;
      if (ok(w[i])) bump(stem(w[i]), inReq, w[i]);
      if (i + 1 < w.length && !ends.has(i) && ok(w[i]) && ok(w[i + 1])) bump(stem(w[i]) + " " + stem(w[i + 1]), 1.5 * inReq, w[i] + " " + w[i + 1]);
    }
    tw.forEach((x) => { if (ok(x)) bump(stem(x), 3, x); });
    // A product or tool written in capitals (REXX, SDSF, ESP) counts even when the ad names it only once. Not in an all-capitals ad.
    const caps = desc.slice(0, 20000).match(/\b[A-Z][A-Z0-9]{2,}(?:\/[A-Z0-9]{2,})?\b/g) || [];
    if (caps.length < w.length * 0.5) new Set(words(caps.join(" "))).forEach((x) => { const k = stem(x); if (ok(x) && !NOTSKILL.has(x) && (weight.get(k) || 0) < 1.5) weight.set(k, 1.5); if (weight.has(k)) DISP.set(k, x.toUpperCase()); });
    const seen = new Map(); for (let i = 0; i + 1 < w.length; i++) if (!ends.has(i)) { const k = stem(w[i]) + " " + stem(w[i + 1]); seen.set(k, (seen.get(k) || 0) + 1); }
    const titleKeys = new Set(tw.slice(1).map((x, i) => stem(tw[i]) + " " + stem(x)));
    const real = (k) => !k.includes(" ") || PHRASES.has(k) || seen.get(k) > 1 || titleKeys.has(k);
    return [...weight.entries()].filter(([k, v]) => v >= 1.5 && real(k)).sort((a, b) => b[1] - a[1]).slice(0, 30);
  }
  function has(resumeStems, resumeText, term) { return term.includes(" ") ? resumeText.includes(term) : resumeStems.has(term) || (term.includes("/") && term.split("/").every((p) => resumeStems.has(p))); }
  function requiredYears(desc) {
    const re = /(\d{1,2})\s*\+?\s*(?:-\s*\d{1,2}\s*)?\+?\s*years?[^.]{0,60}(?:experience|exp)/gi; let m, best = 0; while ((m = re.exec(desc))) best = Math.max(best, +m[1]); return best || null;
  }
  function fit(resumeText, job, resumeYears) {
    const rw = words(resumeText), rt = rw.join(" "); const stems = new Set(parts(rw).map(stem));
    const ts = terms(job); if (!job.description || ts.length < 5) return { level: "unknown", reason: "This page does not include a job description to compare with." };
    let total = 0, got = 0; const matched = [], missing = [];
    ts.forEach(([t, wt]) => { total += wt; if (has(stems, rt, t)) { got += wt; matched.push(t); } else missing.push(t); });
    if (rw.length < 4) return { level: "unknown", reason: "Your resume text is very short. Add your full resume to compare it with this job." };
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
