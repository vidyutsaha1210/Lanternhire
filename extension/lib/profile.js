// Reads a resume's text into a profile (contact details, location, jobs, schools, skills, languages). On the device only; nothing is sent anywhere.
// Rules-based, so it can be wrong: every field it is unsure of is flagged, and the person reviews the profile before anything is filled.
//
// API (global JC_profile, or require):
//   parse(text) -> profile   {name,email,phone,linkedin,github,portfolio,city,country,jobs:[{title,company,start,end,current,flag}],
//                             schools:[{degree,school,start,end,flag}],skills:[],languages:[],reviewed:false}
//   clean(p) -> profile      the same shape, every value clipped and checked (used before saving and before filling)
//   KEY: storage key ("jc_resume_profile")
(function (root) {
  const KEY = "jc_resume_profile";
  const MON = "jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december";
  const COUNTRIES = ["Australia","Austria","Belgium","Canada","Czechia","Czech Republic","Denmark","Estonia","Finland","France","Germany","Hong Kong","Ireland","Italy","Japan","Luxembourg","Malaysia","Malta","Netherlands","New Zealand","Norway","Poland","Portugal","Qatar","Saudi Arabia","Singapore","South Korea","Spain","Sweden","Switzerland","United Arab Emirates","United Kingdom","United States","UK","USA","UAE","India","Pakistan","Bangladesh","Sri Lanka","Nepal","China","Taiwan","Philippines","Indonesia","Vietnam","Thailand","Brazil","Argentina","Chile","Colombia","Mexico","Peru","Nigeria","Kenya","Ghana","South Africa","Egypt","Morocco","Turkey","Israel","Jordan","Greece","Romania","Hungary","Bulgaria","Croatia","Serbia","Slovakia","Slovenia","Lithuania","Latvia","Ukraine","Russia","Iceland","Cyprus"];
  const CANON = { uk: "United Kingdom", usa: "United States", uae: "United Arab Emirates", "czech republic": "Czechia" };
  const HEAD = { summary: /^(summary|profile|objective|about( me)?|professional summary|career summary)$/i, experience: /^(experience|work experience|employment( history)?|work history|professional experience|career history|relevant experience|berufserfahrung|beruflicher werdegang|werdegang|arbeitserfahrung|expérience professionnelle|expériences professionnelles|expérience|experiencia laboral|experiencia profesional|experiencia|doświadczenie zawodowe|doświadczenie|esperienza lavorativa|esperienza professionale|experiência profissional|werkervaring)$/i,
    education: /^(education|qualifications|academic background|education and training|academic qualifications|ausbildung|bildung|studium|bildungsweg|formation|formación|educación|educacion|wykształcenie|istruzione|formazione|educação|opleiding)$/i, skills: /^(skills|key skills|core skills|technical skills|competencies|skills and tools|skills & tools|core competencies|kenntnisse|fähigkeiten|fachkenntnisse|compétences|habilidades|competencias|umiejętności|competenze|competências|vaardigheden)$/i,
    projects: /^(projects|selected projects|personal projects)$/i, certs: /^(certifications?|licen[cs]es|certificates|training|courses)$/i, languages: /^(languages?|sprachen|langues|idiomas|języki|lingue|línguas|talen)$/i, other: /^(interests|hobbies|references|awards|publications|volunteering|volunteer experience|achievements)$/i };
  const TITLE = /\b(engineer|developer|analyst|manager|director|intern|internship|consultant|lead|specialist|designer|scientist|officer|assistant|associate|architect|administrator|coordinator|head|executive|representative|technician|teacher|lecturer|nurse|accountant|advisor|adviser|researcher|programmer|tester|trainee|supervisor|clerk|founder|co-founder|owner|president|vp|cto|ceo|cfo|agent|planner|recruiter|writer|editor|operator|driver|chef|mechanic|electrician|pharmacist|physician|doctor|professor|apprentice|freelancer|contractor)\b/i;
  const DEGREE = /\b(bachelor|master|msc|m\.sc|bsc|b\.sc|b\.a\.?|m\.a\.?|mba|phd|ph\.d|doctorate|b\.?tech|m\.?tech|b\.?e\.?|m\.?e\.?|b\.?com|m\.?com|bca|mca|llb|llm|diploma|associate degree|a-levels|high school|secondary school|certificate|bs|ms)\b/i;
  const SCHOOL = /\b(university|universität|universite|université|universidad|college|institute|institut|school|academy|polytechnic|hochschule|iit|nit|faculty|uni|università|universidade|universiteit|politecnico|tu|eth|epfl|egitim|akademie|högskola|uczelnia|politechnika|uniwersytet)\b/i;
  const clip = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
  const url = (s) => { s = clip(s, 300); if (!s) return ""; if (!/^https?:\/\//i.test(s)) s = /^[\w-]+(\.[\w-]+)+(\/|$)/.test(s) ? "https://" + s : ""; try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : ""; } catch (e) { return ""; } };
  const DATE = "(?:(?:" + MON + ")\\.?,?\\s+)?(?:19|20)\\d{2}";
  const RANGE = new RegExp("(" + DATE + ")\\s*(?:-|–|—|to|until|bis)\\s*(" + DATE + "|present|current|now|today|ongoing|heute|aktuell|présent|aujourd.hui|actualidad|actualmente|presente|obecnie|attuale|oggi)", "i");
  const YEAR1 = /\b((?:19|20)\d{2})\b/;
  function countryOf(s) { s = String(s || "").trim().replace(/\.$/, ""); const k = COUNTRIES.find((c) => c.toLowerCase() === s.toLowerCase()); return k ? (CANON[k.toLowerCase()] || k) : ""; }
  function sectionsOf(lines) {
    const out = { top: [] }; let cur = "top";
    lines.forEach((l) => { const t = l.replace(/[:\-–—_*#|•▪]+/g, " ").replace(/\s+/g, " ").trim(); let hit = null;
      if (t && t.length < 40) Object.keys(HEAD).forEach((k) => { if (!hit && HEAD[k].test(t)) hit = k; });
      if (hit) { cur = hit; if (!out[cur]) out[cur] = []; } else (out[cur] = out[cur] || []).push(l); });
    return out;
  }
  const isBullet = (l) => /^\s*[•▪◦●\-*–·]\s+/.test(l) || (l.length > 110);
  const stripRange = (l) => l.replace(new RegExp("[(\\[]\\s*" + RANGE.source + "\\s*[)\\]]", "i"), " ").replace(RANGE, " ").replace(/[()|]+\s*$/g, "").replace(/\s+/g, " ").trim();
  function splitTC(text) { // "Title at Company", "Title, Company", "Title | Company", "Title - Company"
    const parts = text.split(/\s+(?:at|@)\s+|\s*[|•·]\s*|\s+[-–—]\s+|,\s+/).map((x) => x.trim()).filter(Boolean);
    return parts;
  }
  function pairTitleCompany(parts) {
    if (!parts.length) return { title: "", company: "", flag: true };
    if (parts.length === 1) return TITLE.test(parts[0]) ? { title: parts[0], company: "", flag: true } : { title: "", company: parts[0], flag: true };
    const t = parts.findIndex((p) => TITLE.test(p)); if (t >= 0) { const c = parts.find((p, i) => i !== t && !TITLE.test(p) && !countryOf(p)) || parts.find((p, i) => i !== t) || ""; return { title: parts[t], company: c, flag: !c }; }
    return { title: parts[0], company: parts[1], flag: true };
  }
  const tidy = (x) => { x = String(x || "").replace(/^[\s,;:|\-–—]+|[\s,;:|\-–—]+$/g, "").replace(/\s+/g, " ").trim(); return /\b(inc|ltd|llc|corp|co|jr|sr)\.$/i.test(x) ? x : x.replace(/\.+$/, ""); };
  const usable = (l) => l && !isBullet(l) && !RANGE.test(l) && l.length < 80 && !/[.:]$/.test(l);
  const lineParts = (l) => splitTC(l).map(tidy).filter(Boolean);
  function parseJobs(lines) {
    const jobs = [], used = new Set(); let after = null; /* true when this resume writes the title on the line below the company */ const ok = (k) => k >= 0 && !used.has(k) && usable(lines[k]);
    for (let i = 0; i < lines.length; i++) {
      const m = RANGE.exec(lines[i]); if (!m) continue;
      const rest = stripRange(lines[i]); let parts = [];
      if (rest.length >= 3 && !isBullet(lines[i])) parts = lineParts(rest);
      const done = () => parts.some((p) => TITLE.test(p)) && parts.length >= 2;
      if (!done()) { // the title and company sit on the lines just above the dates
        let before = []; if (ok(i - 1)) { before = lineParts(lines[i - 1]); const far = ok(i - 2) && !(jobs.length && i - 2 <= (jobs[jobs.length - 1].at || -1));
          if (before.length === 1 && far) before = lineParts(lines[i - 2]).concat(before);
          else if (before.length >= 2 && far && !before.some((p) => TITLE.test(p)) && TITLE.test(lines[i - 2])) before = lineParts(lines[i - 2]).slice(0, 1).concat(before.slice(0, 1)); } // title, then "Company, City", then the dates
        if (before.length && after === null) after = false; parts = before.concat(parts);
      }
      if (!parts.length && ok(i + 1)) parts = lineParts(lines[i + 1]);
      else if (parts.length && !parts.some((p) => TITLE.test(p)) && ok(i + 1) && TITLE.test(lines[i + 1]) && lines[i + 1].length < 60 && (after === true || (after === null && !ok(i - 1)))) { after = true; parts = parts.concat(lineParts(lines[i + 1]).slice(0, 1)); used.add(i + 1); } // "Company  dates" with the title on the next line
      const pr = pairTitleCompany(parts); const cur = /present|current|now|today|ongoing|heute|aktuell|présent|aujourd|actualidad|actualmente|presente|obecnie|attuale|oggi/i.test(m[2]);
      jobs.push({ title: clip(pr.title, 120), company: clip(pr.company, 120), start: clip(m[1], 30), end: cur ? "Present" : clip(m[2], 30), current: cur, flag: !!pr.flag || !pr.title || !pr.company, at: i });
    }
    return jobs.slice(0, 8).map((j) => { delete j.at; return j; });
  }
  function parseSchools(lines) {
    const out = []; let skip = -1;
    for (let i = 0; i < lines.length; i++) {
      if (i <= skip) continue; const l = lines[i]; const hasD = DEGREE.test(l), hasS = SCHOOL.test(l); if (!hasD && !hasS) continue; if (isBullet(l) && !hasD) continue;
      const r = RANGE.exec(l); const yr = r ? null : YEAR1.exec(l);
      const text = stripRange(l).replace(YEAR1, " ").replace(/\s+/g, " ").trim(); let degree = "", school = "";
      text.split(/\s*[|•·]\s*|\s+[-–—]\s+|,\s+|\s+at\s+/).map(tidy).filter(Boolean).forEach((p) => { if (DEGREE.test(p) && !degree) degree = p; else if (SCHOOL.test(p) && !school) school = p; });
      const nxt = lines[i + 1] || ""; const nx = tidy(nxt.replace(RANGE, " ").replace(YEAR1, " "));
      if (!school && hasD && SCHOOL.test(nxt) && !DEGREE.test(nxt)) { school = nx; skip = i + 1; }
      if (!degree && hasS && DEGREE.test(nxt) && !SCHOOL.test(nxt)) { degree = nx; skip = i + 1; }
      if (degree && !school) { const o = text.split(/\s*[|•·]\s*|\s+[-–—]\s+|,\s+|\s+at\s+/).map(tidy).filter(Boolean).find((p) => !DEGREE.test(p) && p.length >= 3 && !/\d/.test(p) && !countryOf(p)); if (o) school = o; } // a school with no usual keyword (INSEAD, MIT, Stanford)
      if (!degree && !school) continue;
      let start = "", end = ""; if (r) { start = r[1]; end = r[2]; } else { const rr = RANGE.exec(nxt); if (rr) { start = rr[1]; end = rr[2]; if (skip < i + 1 && !SCHOOL.test(nxt) && !DEGREE.test(nxt)) skip = i + 1; else if (skip === i + 1) {} } else if (yr) end = yr[1]; else { const y2 = YEAR1.exec(nxt); if (y2 && !isBullet(nxt)) end = y2[1]; } }
      if (!start && !r && skip === i + 1) { const rr = RANGE.exec(nxt); if (rr) { start = rr[1]; end = rr[2]; } }
      out.push({ degree: clip(degree, 120), school: clip(school, 120), start: clip(start, 30), end: clip(end, 30), flag: !degree || !school });
    }
    return out.slice(0, 6);
  }
  function tokens(lines, max) {
    const out = []; lines.join("\n").split(/[\n,;|•▪◦●·]+/).forEach((t) => { t = t.replace(/\(.*?\)/g, "").replace(/^[\s\-*–:]+|[\s.]+$/g, "").replace(/^[A-Za-z &/]+:\s*/, "").trim(); if (t && t.length <= 40 && !/^\d+$/.test(t) && !out.some((x) => x.toLowerCase() === t.toLowerCase())) out.push(t); });
    return out.slice(0, max);
  }
  function parse(text) {
    const lines = String(text || "").slice(0, 60000).split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim().slice(0, 400)).filter(Boolean).slice(0, 1500); text = lines.join("\n"); // long lines are cut so no pattern can run for long
    const email = (text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/) || [""])[0];
    const phoneM = text.match(/(?:\+|\b00)?\d[\d ()./-]{7,18}\d/g) || []; const phone = (phoneM.find((x) => { const d = x.replace(/\D/g, ""); return d.length >= 8 && d.length <= 15 && !new RegExp("^(19|20)\\d{2}\\D+(19|20)\\d{2}$").test(x.trim()); }) || "").trim();
    const linkedin = url((text.match(/(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?/i) || [""])[0]);
    const github = url((text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9\-_]+/i) || [""])[0]);
    const others = (text.match(/(?:https?:\/\/)?(?:www\.)?[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|io|dev|me|net|org|co|app|tech|in|de|uk)(?:\/[^\s,;)]*)?/gi) || []).filter((u) => !/linkedin|github|@|gmail|outlook|hotmail|yahoo/i.test(u) && !new RegExp(email.split("@")[1] ? email.split("@")[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : "$^", "i").test(u));
    const portfolio = url(others[0] || "");
    const MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const normDates = (l) => l // numeric dates as many resumes write them (03/2022, 06.2019, 2018-07, 01.03.2019) become "Mar 2022" so one reader handles them all
      .replace(/(?<![\d.\/-])(0?[1-9]|[12]\d|3[01])[.\/](0?[1-9]|1[0-2])[.\/]((?:19|20)\d{2})(?!\d)/g, (m, d, mo, y) => MN[mo - 1] + " " + y)
      .replace(/(?<![\d.\/-])(0?[1-9]|1[0-2])\s*[.\/-]\s*((?:19|20)\d{2})(?!\d)/g, (m, mo, y) => MN[mo - 1] + " " + y)
      .replace(/(?<![\d.\/-])((?:19|20)\d{2})\s*[.\/-]\s*(0?[1-9]|1[0-2])(?![\d.\/-])/g, (m, y, mo) => MN[mo - 1] + " " + y);
    const secs = sectionsOf(lines.map(normDates)); const top = (secs.top || []).slice(0, 12);
    // name: the first short line of letters at the top, before contact details
    let name = ""; for (const l of top) { if (/@|\d|https?:|linkedin|github|www\./i.test(l)) continue; const w = l.split(" "); if (w.length >= 2 && w.length <= 4 && l.length <= 50 && /^[\p{L}][\p{L} .'’-]+$/u.test(l) && !TITLE.test(l) && !/resume|curriculum|vitae|cv$/i.test(l)) { name = l.replace(/\s+/g, " "); break; } }
    if (name === name.toUpperCase() && /[A-Z]/.test(name)) name = name.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
    let city = "", country = ""; for (const l of top) { const parts = l.split(/\s*[|•·]\s*|\s{2,}/); for (const part of parts) { const m = /^([\p{L}][\p{L} .'-]{1,40}),\s*([\p{L}][\p{L} .'-]{1,40})$/u.exec(part.trim()); if (m && !/@/.test(part)) { const c = countryOf(m[2]) || countryOf(m[2].replace(/^[\p{L} ]+,\s*/u, "")); if (c) { city = m[1].trim(); country = c; break; } } const m3 = /^([\p{L}][\p{L} .'-]{1,40}),\s*[\p{L} .'-]{2,30},\s*([\p{L} .'-]{2,40})$/u.exec(part.trim()); if (m3 && countryOf(m3[2])) { city = m3[1].trim(); country = countryOf(m3[2]); break; } } if (city) break; }
    const jobs = parseJobs(secs.experience || []); const schools = parseSchools(secs.education || []);
    const skills = tokens(secs.skills || [], 40); const languages = tokens(secs.languages || [], 10).filter((x) => x.split(" ").length <= 3);
    return clean({ name, email, phone, linkedin, github, portfolio, city, country, jobs, schools, skills, languages, reviewed: false });
  }
  function clean(p) {
    p = p || {}; const email = clip(p.email, 200); const arr = (a, n) => (Array.isArray(a) ? a.slice(0, n) : []);
    return { name: clip(p.name, 120), email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "", phone: clip(p.phone, 40), linkedin: url(p.linkedin), github: url(p.github), portfolio: url(p.portfolio),
      city: clip(p.city, 80), country: clip(p.country, 80),
      jobs: arr(p.jobs, 8).map((j) => ({ title: clip(j && j.title, 120), company: clip(j && j.company, 120), start: clip(j && j.start, 30), end: clip(j && j.end, 30), current: !!(j && j.current), flag: !!(j && j.flag) })).filter((j) => j.title || j.company),
      schools: arr(p.schools, 6).map((s) => ({ degree: clip(s && s.degree, 120), school: clip(s && s.school, 120), start: clip(s && s.start, 30), end: clip(s && s.end, 30), flag: !!(s && s.flag) })).filter((s) => s.degree || s.school),
      skills: arr(p.skills, 40).map((x) => clip(x, 40)).filter(Boolean), languages: arr(p.languages, 10).map((x) => clip(x, 40)).filter(Boolean), reviewed: !!p.reviewed };
  }
  const api = { parse, clean, KEY, countryOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_profile = api;
})(typeof self !== "undefined" ? self : this);
