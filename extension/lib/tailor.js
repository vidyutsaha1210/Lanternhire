// Rule-based resume tailoring and upskilling tips. On the device, no network, no AI. Never invents experience:
// every output is a SUGGESTION for the user to confirm, and nothing here edits or writes resume text for them.
//
// API (global JC_tailor, or require):
//   analyze(resumeText, jobText, opts?) -> {
//     missing:   [{term, kind:'skill'|'keyword', importance, mentions, inTitle}]  job terms absent from the resume, most important first
//     present:   [{term, kind, importance, mentions, inTitle}]                    job terms the resume already shows
//     prompts:   [{term, prompt}]      bullet-rewrite prompts (templates, questions to the user; never finished claims)
//     sectionHints: [string]           advice on section order/presence
//     upskilling: [{skill, category, how}]  generic free-learning categories for missing known skills
//     note: string                     reminder that the user must confirm every item
//   }  opts: {title, maxMissing (default 12), maxPrompts (default 5), maxUpskill (default 5)}
//   importance: higher = the job leans on it more (mentions + title/requirements-section bonus)
//   extractTerms(jobText, title?) -> [{term, kind, importance, mentions, inTitle}] ranked
//   promptFor(term, kind) -> string      one rewrite-prompt template
//   learningFor(skill) -> {skill, category, how} | null
//   SKILLS: the built-in skills table (read-only use)
(function (root) {
  // skill -> [aliases], learning category. Categories are generic; no URLs.
  const CATS = {
    docs: ["Official documentation", "Read the vendor's or project's own documentation and follow its getting-started guide."],
    mooc: ["Free online course", "Look for a free-to-audit course from a university or open-courseware provider, then build a small project."],
    practice: ["Hands-on practice", "Use the free tier or free community edition of the tool and build a small project you can describe."],
    community: ["Community and open source", "Follow a community tutorial, then contribute a small fix or write up what you learned."],
    library: ["Public library or open book", "Borrow a book from a public library or read an open-licence textbook, then do the exercises."],
    cert: ["Free exam-prep material", "Use the certifying body's free exam outline and sample questions to see what to study."],
    comm: ["Practice with others", "Practise in a free local group, a volunteer role or with a friend, and note what you did."]
  };
  const S = (aliases, cat) => ({ aliases, cat });
  const SKILLS = {
    javascript: S(["javascript", "js", "ecmascript"], "docs"), typescript: S(["typescript"], "docs"), python: S(["python"], "mooc"), java: S(["java"], "mooc"),
    "c#": S(["c#", "csharp"], "docs"), "c++": S(["c++"], "mooc"), go: S(["golang"], "docs"), rust: S(["rust"], "docs"), sql: S(["sql", "postgresql", "mysql", "sqlite"], "practice"),
    react: S(["react", "reactjs"], "docs"), angular: S(["angular"], "docs"), vue: S(["vue", "vuejs"], "docs"), node: S(["node.js", "nodejs"], "docs"),
    html: S(["html", "html5"], "docs"), css: S(["css", "css3"], "docs"), git: S(["git", "github", "gitlab"], "practice"), linux: S(["linux", "unix", "bash"], "practice"),
    docker: S(["docker", "containers"], "practice"), kubernetes: S(["kubernetes", "k8s"], "docs"), aws: S(["aws", "amazon web services"], "practice"), azure: S(["azure"], "practice"),
    gcp: S(["gcp", "google cloud"], "practice"), terraform: S(["terraform"], "docs"), "ci/cd": S(["ci/cd", "continuous integration", "jenkins", "github actions"], "practice"),
    "machine learning": S(["machine learning", "ml"], "mooc"), "data analysis": S(["data analysis", "data analytics"], "mooc"), statistics: S(["statistics", "statistical"], "mooc"),
    excel: S(["excel", "spreadsheets"], "practice"), tableau: S(["tableau"], "practice"), "power bi": S(["power bi", "powerbi"], "practice"), spark: S(["spark", "pyspark"], "docs"),
    cobol: S(["cobol"], "docs"), mainframe: S(["mainframe", "z/os", "jcl", "cics", "db2"], "docs"), api: S(["api", "apis", "rest", "restful"], "docs"),
    testing: S(["unit testing", "test automation", "qa", "selenium"], "practice"), agile: S(["agile", "scrum", "kanban"], "mooc"), "project management": S(["project management", "pmp"], "cert"),
    security: S(["cybersecurity", "information security", "security"], "cert"), networking: S(["networking", "tcp/ip"], "mooc"),
    accounting: S(["accounting", "bookkeeping", "gaap", "ifrs"], "library"), "financial modelling": S(["financial modelling", "financial modeling"], "mooc"),
    marketing: S(["marketing", "seo", "content marketing"], "mooc"), sales: S(["sales", "business development"], "comm"), "customer service": S(["customer service", "customer support"], "comm"),
    nursing: S(["nursing", "patient care", "clinical"], "library"), teaching: S(["teaching", "lesson planning", "classroom management"], "library"),
    leadership: S(["leadership", "people management", "mentoring"], "comm"), communication: S(["communication", "presentation", "presentations"], "comm"),
    negotiation: S(["negotiation"], "comm"), "figma": S(["figma"], "practice"), "ux design": S(["ux", "user research", "wireframing"], "mooc"),
    "forklift": S(["forklift"], "cert"), "first aid": S(["first aid", "cpr"], "cert"), "food safety": S(["food safety", "haccp", "food hygiene"], "cert"),
    // Non-tech sectors (1.1): plain keyword lists only, so the same "do you have this? say it truthfully" prompts work outside tech.
    "life support": S(["bls", "acls", "basic life support", "advanced cardiac life support"], "cert"), triage: S(["triage"], "library"),
    "iv therapy": S(["iv therapy", "intravenous", "venepuncture", "cannulation"], "library"), "infection control": S(["infection control", "infection prevention"], "library"),
    "patient assessment": S(["patient assessment", "clinical assessment", "vital signs"], "library"), "medication administration": S(["medication administration", "administering medication", "medicines management"], "library"),
    "health records": S(["electronic health records", "ehr", "emr", "epic charting"], "practice"), "wound care": S(["wound care"], "library"),
    "accounts payable": S(["accounts payable"], "library"), "accounts receivable": S(["accounts receivable"], "library"), reconciliation: S(["reconciliation", "reconciliations", "month-end close", "month end close"], "library"),
    payroll: S(["payroll"], "library"), audit: S(["audit", "auditing"], "library"), tax: S(["tax", "taxation", "vat"], "library"), budgeting: S(["budgeting", "forecasting"], "library"),
    "accounting software": S(["xero", "quickbooks", "sage", "sap"], "practice"), "accounting qualification": S(["cpa", "acca", "cima", "aat"], "cert"),
    safeguarding: S(["safeguarding", "child protection"], "cert"), curriculum: S(["curriculum", "curriculum planning", "schemes of work"], "library"), differentiation: S(["differentiation", "differentiated"], "library"),
    "special needs": S(["sen", "special educational needs", "special needs"], "library"), "teaching qualification": S(["qts", "pgce", "teaching licence", "teaching license"], "cert"),
    "health and safety": S(["health and safety", "ohs", "whs"], "cert"), "inspection and testing": S(["inspection and testing", "pat testing"], "cert"), welding: S(["welding", "mig welding", "tig welding"], "practice"),
    "technical drawings": S(["technical drawings", "blueprints", "blueprint reading", "schematics"], "library"), "trade card": S(["cscs", "nvq", "red seal", "journeyman"], "cert"),
    "stock control": S(["stock control", "inventory management", "stocktake"], "practice"), "menu costing": S(["menu costing", "costing", "menu planning"], "library"), allergens: S(["allergen", "allergens", "allergen management"], "cert"),
    merchandising: S(["merchandising", "visual merchandising"], "practice"), "point of sale": S(["point of sale", "pos", "till operation", "cash handling"], "practice"),
    "supply chain": S(["supply chain", "logistics", "procurement"], "mooc"), warehouse: S(["warehouse", "picking", "packing", "dispatch"], "practice"),
    compliance: S(["compliance", "regulatory", "gdpr", "aml"], "library"), "contract management": S(["contract management", "contracts", "contract drafting"], "library"),
    "account management": S(["account management", "managing accounts", "key accounts"], "comm"),
    "lead generation": S(["lead generation", "prospecting", "cold calling", "outbound sales"], "comm"),
    "crm": S(["crm", "salesforce", "hubspot"], "practice"),
    "pipeline management": S(["pipeline management", "sales pipeline", "sales forecasting"], "comm"),
    "customer success": S(["customer success", "customer onboarding", "client onboarding", "customer retention"], "comm"),
    "stakeholder management": S(["stakeholder management", "stakeholder engagement", "manage stakeholders", "managing stakeholders"], "comm"),
    "product management": S(["product management", "product roadmap", "product strategy"], "mooc"),
    "recruiting": S(["talent acquisition", "full-cycle recruiting", "technical recruiting", "recruiting experience", "sourcing candidates"], "mooc"),
    "human resources": S(["human resources", "employee relations", "performance management", "hrbp", "people partner"], "mooc"),
    "paid media": S(["paid media", "programmatic", "ppc", "google ads", "paid social", "media buying"], "mooc"),
    "social media": S(["social media", "community management", "content creation"], "mooc"),
    "brand and campaigns": S(["brand strategy", "campaign management", "marketing campaigns", "creative direction"], "mooc"),
    "copywriting": S(["copywriting"], "practice"),
    "data privacy": S(["data protection", "data privacy", "gdpr", "ccpa", "privacy law"], "library"),
    "legal": S(["litigation", "legal research", "employment law", "commercial law", "legal counsel", "contract law"], "library"),
    "financial analysis": S(["financial analysis", "financial planning", "fp&a", "variance analysis", "financial reporting"], "library"),
    "distributed systems": S(["distributed systems", "microservices", "system design", "scalability"], "mooc"),
    "observability": S(["observability", "incident response", "on-call", "site reliability"], "practice"),
    "mobile development": S(["android", "ios", "kotlin", "swift", "react native", "flutter"], "practice"),
    "deep learning": S(["deep learning", "pytorch", "tensorflow", "llm", "llms", "large language models", "nlp", "speech recognition"], "mooc"),
    "phlebotomy": S(["phlebotomy", "venipuncture", "specimen collection", "blood draws"], "cert"),
    "vaccination": S(["vaccinations", "immunisations", "immunizations", "injections"], "cert"),
    "event planning": S(["event planning", "event management"], "practice"),
    "driving licence": S(["driving licence", "driver's license", "driving license", "drivers license"], "cert"),
    "case management": S(["case management", "caseload", "care planning"], "library"), "customer care": S(["guest service", "front of house", "client service"], "comm")
  };
  const STOP = new Set("a an the and or of for to in on at with by from as is are be will can you your we our us they their this that these those it its into over under about across within including such other more most also not but if than then who what which when where how all any each per via etc able ability strong excellent good great new best well team teams work working role job position company candidate candidates looking join responsibilities responsibility required requirements preferred plus years year experience experienced skills skill knowledge understanding must should may have has had do does using use used make help helps need needs needed day days week weekly opportunity opportunities benefits salary apply application equal employer employment people business environment ensure provide providing support supporting".split(" "));
  const REQ_HEAD = /(requirements?|qualifications?|what you('|’)?ll need|must have|you have|who you are|about you|what we('|’)?re looking for|minimum)/i;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
  // Everyday phrases that look like a skill but are not one ("excel in your role", "social security").
  const NOT_SKILL = /\bto excel\b|\bexcel(?:s|led)? (?:in|at|as|when)\b|\bspark(?:s|ed)? (?:a|an|the|joy|innovation|creativity|change|conversations?|curiosity)\b|\b(?:social|job) security\b|\bsecurity deposit\b|\bsecurity and protection of your\b|\bpre-?tax\b|\btax[- ](?:free|advantaged|benefits?|savings)\b/g;
  const norm = (t) => String(t || "").slice(0, 400000).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(NOT_SKILL, " ");
  function aliasRe(a) { return new RegExp("(^|[^a-z0-9+#])" + esc(a) + "(?![a-z0-9+#])", "g"); }
  function countAlias(text, a) { const m = text.match(aliasRe(a)); return m ? m.length : 0; }
  const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");
  function trimDots(w) { let a = 0, b = w.length; while (a < b && (w[a] === "." || w[a] === "/")) a++; while (b > a && (w[b - 1] === "." || w[b - 1] === "/")) b--; return w.slice(a, b); }
  function toks(t) { return norm(t).replace(/[^a-z0-9+#./ ]+/g, " ").split(/\s+/).map(trimDots).filter(Boolean); }
  const okw = (x) => x.length > 2 && !STOP.has(x) && !/^\d+$/.test(x);

  function extractTerms(jobText, title) {
    const desc = norm(jobText), ttl = norm(title); const out = new Map();
    const reqAt = (() => { const m = String(jobText || "").search(REQ_HEAD); return m >= 0 ? norm(String(jobText).slice(0, m)).length : -1; })();
    const add = (key, term, kind, mentions, inTitle, inReq) => {
      const imp = Math.round((mentions + (inTitle ? 3 : 0) + (inReq ? 1.5 : 0)) * 10) / 10;
      const cur = out.get(key); if (!cur || cur.importance < imp) out.set(key, { term, kind, importance: imp, mentions, inTitle: !!inTitle });
    };
    const covered = new Set();
    Object.keys(SKILLS).forEach((sk) => {
      let n = 0, inTitle = false, inReq = false;
      SKILLS[sk].aliases.forEach((a) => { const c = countAlias(desc, a); n += c; if (countAlias(ttl, a)) inTitle = true; if (c && reqAt >= 0) { const re = aliasRe(a); let m; while ((m = re.exec(desc))) if (m.index >= reqAt) inReq = true; } });
      if (n || inTitle) { add("s:" + sk, sk, "skill", n, inTitle, inReq); SKILLS[sk].aliases.forEach((a) => a.split(/\s+/).forEach((p) => covered.add(stem(p)))); }
    });
    const w = toks(jobText); const cnt = new Map();
    for (let i = 0; i < w.length; i++) {
      if (okw(w[i]) && !covered.has(stem(w[i]))) cnt.set(stem(w[i]), { t: w[i], n: ((cnt.get(stem(w[i])) || { n: 0 }).n) + 1 });
    }
    const tw = new Set(toks(title).filter(okw).map(stem));
    cnt.forEach((v, k) => { if (v.n >= 2 || tw.has(k)) add("k:" + k, v.t, "keyword", v.n, tw.has(k), false); });
    return [...out.values()].sort((a, b) => b.importance - a.importance || (a.term < b.term ? -1 : 1));
  }
  function resumeHas(t, resumeNorm, resumeStems) {
    if (t.kind === "skill") return SKILLS[t.term].aliases.some((a) => countAlias(resumeNorm, a) > 0);
    return resumeStems.has(stem(t.term));
  }
  const PROMPTS = {
    skill: ["Do you have real experience with {t}? If yes, add a line: what you did with {t}, and a number (how many, how much, how often).",
      "If you have used {t}, name the project or task, what you did with it, and the result you can prove."],
    keyword: ["If \"{t}\" describes work you have done, say so in your own words in a bullet, with a result you can back up.",
      "Think of a time you handled \"{t}\". If there is one, write what you did and what changed because of it."]
  };
  function promptFor(term, kind, i) { const a = PROMPTS[kind === "skill" ? "skill" : "keyword"]; return a[(i || 0) % a.length].replace(/\{t\}/g, term); }
  function learningFor(skill) { const s = SKILLS[skill]; if (!s) return null; const c = CATS[s.cat]; return { skill, category: c[0], how: c[1] }; }
  const HEADS = { summary: /^(summary|profile|objective|about( me)?|professional summary)$/i, experience: /^(experience|work experience|employment( history)?|work history|professional experience|career history)$/i,
    education: /^(education|qualifications|academic background|education and training|training)$/i, skills: /^(skills|key skills|core skills|technical skills|competencies|skills and tools)$/i,
    projects: /^(projects|selected projects)$/i, certs: /^(certifications?|licen[cs]es|certificates)$/i };
  function resumeSections(text) { const order = []; String(text || "").split(/\r?\n/).forEach((l) => { const t = l.replace(/[:\-–—_*#|]+/g, " ").trim(); if (t && t.length < 40) Object.keys(HEADS).forEach((k) => { if (HEADS[k].test(t) && !order.includes(k)) order.push(k); }); }); return order; }
  function sectionHints(resumeText, jobText, missing) {
    const sec = resumeSections(resumeText), h = []; const jd = norm(jobText);
    const entry = /\b(graduate|entry[- ]level|intern(ship)?|junior|trainee|apprentice)\b/.test(jd);
    const iE = sec.indexOf("experience"), iEd = sec.indexOf("education"), iS = sec.indexOf("skills");
    if (entry && iE >= 0 && iEd >= 0 && iEd > iE) h.push("This looks like an entry-level role. Consider putting Education above Experience if your education is your strongest match.");
    if (!entry && iE >= 0 && iEd >= 0 && iEd < iE) h.push("Consider putting Experience above Education, since employers usually look at recent work first.");
    if (!sec.includes("summary")) h.push("Consider a 2-3 line summary at the top that uses the job's main words, only for things that are true for you.");
    if (!sec.includes("skills")) h.push("Consider a clearly titled Skills section so the job's key skills are easy to find.");
    else if (iS > 2) h.push("Consider moving Skills nearer the top; the job asks for specific skills" + (missing.some((m) => m.kind === "skill") ? " and some of them are not visible in your resume yet." : "."));
    if (/\b(certif|licen[cs]e)/.test(jd) && !sec.includes("certs")) h.push("The job mentions certifications or licences. If you hold any, add a Certifications section.");
    return h;
  }
  function analyze(resumeText, jobText, opts) {
    opts = opts || {}; const mx = opts.maxMissing || 12, mp = opts.maxPrompts || 5, mu = opts.maxUpskill || 5;
    const rn = norm(resumeText); const rs = new Set(toks(resumeText).map(stem));
    const terms = extractTerms(jobText, opts.title); const missing = [], present = [];
    terms.forEach((t) => (resumeHas(t, rn, rs) ? present : missing).push(t));
    const top = missing.slice(0, mx);
    const prompts = top.slice(0, mp).map((t, i) => ({ term: t.term, prompt: promptFor(t.term, t.kind, i) }));
    const upskilling = missing.filter((t) => t.kind === "skill").slice(0, mu).map((t) => learningFor(t.term));
    return { missing: top, present: present.slice(0, mx), prompts, sectionHints: sectionHints(resumeText, jobText, top), upskilling,
      note: "These are suggestions only. Add something to your resume only if it is true for you. Lanternhire does not write or change your resume." };
  }
  const api = { analyze, extractTerms, promptFor, learningFor, SKILLS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_tailor = api;
})(typeof self !== "undefined" ? self : this);
