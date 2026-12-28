// Rates the structure and clarity of a resume, on the device. It does not predict what any employer will decide.
(function (root) {
  const VERBS = "led managed built created developed designed delivered improved increased reduced launched owned ran taught trained supported organised organized planned analysed analyzed implemented negotiated sold served treated cared coordinated operated maintained repaired installed wrote edited translated audited reviewed prepared resolved achieved drove grew saved won opened handled supervised mentored".split(" ");
  const HEAD = { summary: /^(summary|profile|objective|about( me)?|professional summary)$/i, experience: /^(experience|work experience|employment( history)?|work history|professional experience|career history)$/i,
    education: /^(education|qualifications|academic background|education and training|training)$/i, skills: /^(skills|key skills|core skills|technical skills|competencies|skills and tools)$/i,
    projects: /^(projects|selected projects)$/i, certs: /^(certifications?|licen[cs]es|certificates)$/i, languages: /^(languages)$/i };
  function sections(text) {
    const found = {}; text.split(/\r?\n/).forEach((l) => { const t = l.replace(/[:\-–—_*#|]+/g, " ").trim(); if (t && t.length < 40) Object.keys(HEAD).forEach((k) => { if (HEAD[k].test(t)) found[k] = true; }); }); return found;
  }
  function yearsOfExperience(text, nowYear) {
    let study = false; text = String(text || "").split(/\r?\n/).filter((l) => {
      const h = l.replace(/[:\-–—_*#|]+/g, " ").trim(); if (h && h.length < 40) { const k = Object.keys(HEAD).find((x) => HEAD[x].test(h)); if (k) study = k === "education"; }
      return !study; }).join("\n");
    const spans = []; const re = /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+)?((?:19|20)\d{2})\s*(?:-|–|—|to)\s*(?:((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+)?((?:19|20)\d{2})|(present|current|now|today))/gi; let m;
    while ((m = re.exec(text))) { const a = +m[2], b = m[4] ? +m[4] : nowYear; if (b >= a && b - a <= 45) spans.push([a, b]); }
    spans.sort((x, y) => x[0] - y[0]); let total = 0, cur = null;
    spans.forEach((s) => { if (!cur) cur = s.slice(); else if (s[0] <= cur[1]) cur[1] = Math.max(cur[1], s[1]); else { total += cur[1] - cur[0]; cur = s.slice(); } });
    if (cur) total += cur[1] - cur[0]; return { years: total, ranges: spans.length };
  }
  function analyze(text, nowYear) {
    nowYear = nowYear || new Date().getFullYear(); const t = String(text || ""); const lines = t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const words = (t.match(/\S+/g) || []).length; const sec = sections(t);
    const bullets = lines.filter((l) => /^[-•*·▪●–]\s*\S/.test(l)); const body = bullets.length ? bullets : lines.filter((l) => l.split(" ").length >= 6);
    const quant = body.filter((l) => /\d|%|\$|€|£/.test(l)).length; const verbs = body.filter((l) => VERBS.includes(l.replace(/^[-•*·▪●–\s]+/, "").split(" ")[0].toLowerCase())).length;
    const yrs = yearsOfExperience(t, nowYear); const head = t.slice(0, 300000), email = /[\w.+-]{1,64}@[\w-]{1,63}\.[\w.]{1,63}/.test(head), phone = /(\+?\d[\d\s().-]{8,40}\d)/.test(head); // bounded, so a long run of letters or digits cannot make it slow
    const checks = []; let score = 0; const add = (id, label, pts, got, tip) => { score += got; checks.push({ id, label, points: pts, got, status: got >= pts ? "good" : got > 0 ? "partial" : "missing", tip }); };
    add("contact", "Contact details", 10, (email ? 6 : 0) + (phone ? 4 : 0), email && phone ? "" : "Add " + [!email && "an email address", !phone && "a phone number"].filter(Boolean).join(" and ") + ".");
    add("experience", "Work experience section", 10, sec.experience ? 10 : 0, sec.experience ? "" : "Consider a clearly titled 'Experience' section.");
    add("education", "Education or training section", 6, sec.education ? 6 : 0, sec.education ? "" : "Consider an 'Education' section if it is relevant.");
    add("skills", "Skills section", 8, sec.skills ? 8 : 0, sec.skills ? "" : "Add a 'Skills' section with the tools and abilities the job asks for.");
    add("summary", "Short summary at the top", 4, sec.summary ? 4 : 0, sec.summary ? "" : "A 2-3 line summary helps a reader see your fit quickly.");
    add("dates", "Dated roles", 12, yrs.ranges >= 2 ? 12 : yrs.ranges === 1 ? 6 : 0, yrs.ranges >= 2 ? "" : "Show start and end dates for each role (for example 2021 - 2024).");
    add("length", "Sensible length", 10, words >= 250 && words <= 1000 ? 10 : words >= 150 && words <= 1400 ? 5 : 0, words < 250 ? "This looks short (" + words + " words). Add detail on what you did." : words > 1000 ? "This is long (" + words + " words). Aim for one or two pages." : "");
    const bs = bullets.length >= 6 ? 10 : bullets.length >= 3 ? 5 : 0; add("bullets", "Clear bullet points", 10, bs, bs >= 10 ? "" : "Use short bullet points for what you did in each role.");
    const qs = body.length ? quant / body.length : 0; add("results", "Numbers and results", 15, qs >= 0.3 ? 15 : qs >= 0.15 ? 8 : 0, qs >= 0.3 ? "" : "Add numbers where you can: how many, how much, how fast, how often.");
    const vs = body.length ? verbs / body.length : 0; add("verbs", "Starts lines with action words", 10, vs >= 0.4 ? 10 : vs >= 0.2 ? 5 : 0, vs >= 0.4 ? "" : "Begin bullets with action words such as built, led, reduced, taught or served.");
    const label = score >= 80 ? "Most items covered" : score >= 60 ? "Many items covered" : score >= 40 ? "Some items covered" : "Few items covered";
    return { score, label, checks, stats: { words, bullets: bullets.length, years: yrs.years, sections: Object.keys(sec) },
      note: "A heuristic checklist of common layout and wording habits, scored by simple rules. Many good resumes skip some of these (a summary or numbers suit some fields and countries better than others). It does not predict interviews or hiring." };
  }
  const api = { analyze, yearsOfExperience };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_resume = api;
})(typeof self !== "undefined" ? self : this);
