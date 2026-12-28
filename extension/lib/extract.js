// Reads the job on the page the user is looking at. Uses the standard schema.org JobPosting data most job pages publish.
// Runs only when the user clicks the extension button. Reads nothing else and sends nothing anywhere.
function __jcExtract() {
  const out = { url: location.href, host: location.hostname, source: "none" };
  const nodes = [];
  const walk = (x) => { if (!x) return; if (Array.isArray(x)) return x.forEach(walk); if (typeof x === "object") { nodes.push(x); if (x["@graph"]) walk(x["@graph"]); } };
  document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => { try { walk(JSON.parse(s.textContent)); } catch (e) { try { walk(JSON.parse(s.textContent.replace(/[\u0000-\u001f]+/g, " "))); } catch (e2) {} } }); // some boards (Net-Empregos) leave raw line breaks inside the text
  const isJob = (n) => { const t = n["@type"]; return t === "JobPosting" || (Array.isArray(t) && t.includes("JobPosting")); };
  // A list page (many JobPosting records, for example a job-board home page) is not one job: read none of them.
  const jobNodes = nodes.filter(isJob);
  const distinct = new Set(jobNodes.map((n) => String(n.title || n.name || "") + "|" + String(n.identifier && n.identifier.value || n.identifier || n.url || "")));
  const jp = distinct.size >= 3 ? undefined : jobNodes[0];
  const text = (v) => (v == null ? "" : typeof v === "string" ? v : Array.isArray(v) ? text(v[0]) : (v.name || v.value || ""));
  if (jp) {
    out.source = "jsonld";
    const dec = (v) => { v = String(v || ""); return typeof DOMParser !== "undefined" && /&(#\d+|#x[0-9a-f]+|[a-z]{2,8});/i.test(v) ? (new DOMParser().parseFromString(v.slice(0, 2000), "text/html").documentElement.textContent || v) : v; }; // some boards publish "&amp;" inside the text
    out.title = dec(text(jp.title));
    out.company = dec(text(jp.hiringOrganization));
    out.datePosted = text(jp.datePosted);
    out.validThrough = text(jp.validThrough);
    out.identifier = text(jp.identifier);
    out.employmentType = text(jp.employmentType);
    out.remote = String(jp.jobLocationType || "").toUpperCase().includes("TELECOMMUTE");
    const loc = Array.isArray(jp.jobLocation) ? jp.jobLocation[0] : jp.jobLocation;
    const addr = (loc && loc.address) || {};
    out.city = dec(text(addr.addressLocality)); out.region = dec(text(addr.addressRegion)); out.country = text(addr.addressCountry);
    if (!out.country && jp.applicantLocationRequirements) out.country = text(jp.applicantLocationRequirements);
    const raw = text(jp.description).slice(0, 200000); // capped before any pattern runs on it
    out.description = raw ? (new DOMParser().parseFromString(raw.replace(/<\/?(li|p|div|h[1-6]|br|tr|td|ul|ol|section|article)\b[^>]{0,300}>/gi, " "), "text/html").body.textContent || "").replace(/\s+/g, " ").trim().slice(0, 20000) : "";
    if (out.description.length < 200) { // some boards (for example Pracuj.pl) leave "description" empty and put the ad in these fields
      const more = [jp.responsibilities, jp.experienceRequirements, jp.qualifications, jp.skills, jp.jobBenefits].flat().filter((v) => typeof v === "string").join(" ").slice(0, 100000);
      if (more) out.description = (out.description + " " + (new DOMParser().parseFromString(more.replace(/<[^>]{0,300}>/g, " "), "text/html").body.textContent || "")).replace(/\s+/g, " ").trim().slice(0, 20000);
    }
    out.hasSalary = !!jp.baseSalary;
    // schema.org baseSalary: MonetaryAmount {currency, value: number | QuantitativeValue {value|minValue|maxValue, unitText}}
    try {
      const bs = Array.isArray(jp.baseSalary) ? jp.baseSalary[0] : jp.baseSalary;
      if (bs && typeof bs === "object") {
        const v = bs.value && typeof bs.value === "object" ? bs.value : bs;
        const num = (x) => { const n = parseFloat(String(x == null ? "" : x).replace(/[^0-9.]/g, "")); return isFinite(n) && n > 0 ? n : null; };
        let min = num(v.minValue), max = num(v.maxValue); const single = num(v.value);
        if (min == null && max == null && single != null) { min = single; max = single; }
        if (min == null) min = max; if (max == null) max = min;
        const per = String(v.unitText || bs.unitText || "").toUpperCase();
        const cur = String(bs.currency || v.currency || "").toUpperCase();
        if (min != null) out.salary = { min, max, currency: /^[A-Z]{3}$/.test(cur) ? cur : "", period: ["HOUR", "DAY", "WEEK", "MONTH", "YEAR"].includes(per) ? per : "" };
      }
    } catch (e) {}
    out.directApply = jp.directApply === true || jp.directApply === "true";
    // USAJOBS leaves the employer out of its job data and gives only a short summary.
    if (/(^|\.)usajobs\.gov$/i.test(location.hostname)) {
      const e = document.querySelector(".usajobs-joa-banner__agency"), m = document.querySelector("main");
      if (!out.company && e) out.company = e.textContent.replace(/\s+/g, " ").trim();
      const t = m ? (m.innerText || m.textContent || "").replace(/\s+/g, " ").trim() : "";
      if (t.length > out.description.length) out.description = t.slice(0, 20000);
    }
  } else {
    const clean = (t) => String(t || "").replace(/\s+/g, " ").trim();
    // The visible words of an element. List items and line breaks are kept apart ("ISPF" and "SDSF" must not become one word),
    // and style or script blocks inside it (Indeed has them) are not part of the ad.
    const BLOCK = "br,li,p,div,h1,h2,h3,h4,h5,h6,tr,td,ul,ol,section,article";
    const words = (e) => { if (!e.querySelector || !e.querySelector(BLOCK + ",style,script,noscript")) return clean(e.textContent); const k = e.cloneNode(true); k.querySelectorAll("style,script,noscript").forEach((x) => x.remove()); k.querySelectorAll(BLOCK).forEach((x) => { x.before(" "); x.after(" "); }); return clean(k.textContent); };
    // Canada's Job Bank marks the job up as schema.org "RDFa" (property attributes).
    try {
      const all = /(^|\.)jobbank\.gc\.ca$/i.test(location.hostname) ? document.querySelectorAll('[typeof~="JobPosting"]') : [];
      if (all.length === 1) {
        const r = all[0], one = (n) => r.querySelector('[property~="' + n + '"]');
        const val = (n) => { const e = one(n); return e ? clean(e.getAttribute("content") || e.textContent) : ""; };
        const title = val("title");
        if (title) {
          out.source = "page"; out.title = title;
          out.company = clean((val("hiringOrganization") || "").replace(/This link will open in a new window/i, ""));
          const day = new Date(val("datePosted").replace(/^[^A-Z0-9]*Posted on\s*/i, "") + " 12:00 UTC");
          const iso = /^\d{4}-\d{2}-\d{2}/.exec(val("datePosted"));
          out.datePosted = iso ? iso[0] : isFinite(day.getTime()) ? day.toISOString().slice(0, 10) : "";
          out.validThrough = val("validThrough"); out.employmentType = val("employmentType"); out.identifier = "";
          out.city = val("addressLocality"); out.region = val("addressRegion"); out.country = "CA"; out.remote = false;
          const parts = [...r.querySelectorAll('[property~="description"], [property~="responsibilities"], [property~="experienceRequirements"], [property~="skills"], [property~="jobBenefits"]')];
          out.description = parts.filter((e) => !parts.some((o) => o !== e && o.contains(e))).map(words).join(" ").slice(0, 20000);
          const num = (n) => { const x = parseFloat(val(n).replace(/[^0-9.]/g, "")); return x > 0 ? x : null; };
          const min = num("minValue") || num("maxValue"), max = num("maxValue") || min, per = val("unitText").toUpperCase(), cur = val("currency").toUpperCase();
          if (min) out.salary = { min, max, currency: /^[A-Z]{3}$/.test(cur) ? cur : "", period: ["HOUR", "DAY", "WEEK", "MONTH", "YEAR"].includes(per) ? per : "" };
          out.hasSalary = !!min; out.directApply = false;
          return out;
        }
      }
    } catch (e) {}
    // Public job boards that publish no usable job data: read the visible page. [host, path, title, company, place, ad text]
    try {
      const q1 = (sel) => { const e = document.querySelector(sel); return e ? clean(e.textContent) : ""; };
      const boards = [
        [/(^|\.)arbetsformedlingen\.se$/i, /\/annonser\/\d+/, () => q1("h1"), () => { const h = document.querySelector("h1"), n = h && h.nextElementSibling, c = n && n.firstElementChild; return c ? clean(c.textContent) : ""; }, () => (/Kommun:\s*([^\n]+)/.exec((document.querySelector("h1 + div") || {}).innerText || "") || [])[1] || "", () => { const m = document.querySelector("main"); return m ? words(m) : ""; }, "SE"],
        [/(^|\.)usajobs\.gov$/i, /^\/job\/\d+/, () => q1("h1.usajobs-joa-banner__title") || q1("h1"), () => q1(".usajobs-joa-banner__agency"), () => "", () => { const m = document.querySelector("main") || document.body; return words(m); }, "US"],
        [/(^|\.)infojobs\.net$/i, /\/of-i[0-9a-f]+/, () => q1("h1"), () => q1(".ij-OfferDetailHeader-companyLogo-companyName"), () => ((document.querySelector(".ij-OfferDetailHeader-details") || {}).innerText || "").split("\n")[0].trim(), () => [...document.querySelectorAll("article.ij-Box")].filter((a) => /^(requisitos|descripci)/i.test(clean((a.querySelector("h2,h3") || {}).textContent || ""))).concat([...document.querySelectorAll(".ij-OfferDetailHeader-details")]).map(words).join(" "), "ES"],
        [/^candidat\.francetravail\.fr$/i, /\/offres\/recherche\/detail\//, () => q1("[itemtype*=JobPosting] h2.media-heading") || q1("h2.media-heading"), () => "", () => q1("[itemtype*=JobPosting] p.subtext").replace(/^\d+\s*-\s*/, ""), () => { const e = document.querySelector('[itemtype*=JobPosting] p.description, [itemprop="description"]'); return e ? words(e) : ""; }, "FR"],
      ];
      const b = boards.find((x) => x[0].test(location.hostname) && x[1].test(location.pathname));
      if (b) {
        const title = b[2](), description = b[5]().slice(0, 20000);
        if (title && description) {
          Object.assign(out, { source: "page", title, company: b[3](), city: b[4](), region: "", country: b[6], datePosted: "", validThrough: "", employmentType: "", identifier: "", remote: false, description, hasSalary: false, directApply: false });
          return out;
        }
      }
    } catch (e) {}
    // Pages that publish the job as schema.org "microdata" (attributes in the page) instead of a script block, for example SmartRecruiters.
    try {
      const mr = document.querySelector('[itemscope][itemtype*="schema.org/JobPosting"]');
      if (mr) {
        const mp = (n) => { const e = mr.querySelector('[itemprop="' + n + '"]'); return e ? clean(e.getAttribute("content") || e.textContent) : ""; };
        const mt = mp("title");
        if (mt) {
          out.source = "jsonld"; out.title = mt;
          const org = mr.querySelector('[itemprop="hiringOrganization"] [itemprop="name"]'); out.company = org ? clean(org.getAttribute("content") || org.textContent) : "";
          out.datePosted = mp("datePosted"); out.validThrough = mp("validThrough"); out.employmentType = mp("employmentType"); out.identifier = "";
          out.city = mp("addressLocality"); out.region = mp("addressRegion"); out.country = mp("addressCountry");
          out.remote = /^remote$/i.test(out.region) || /telecommute/i.test(mp("jobLocationType")); if (/^remote$/i.test(out.region)) out.region = "";
          const de = mr.querySelector('[itemprop="description"]'); out.description = de ? words(de).slice(0, 20000) : "";
          out.hasSalary = !!mr.querySelector('[itemprop="baseSalary"]'); out.directApply = false;
          return out;
        }
      }
    } catch (e) {}
    const og = (p) => { const m = document.querySelector(`meta[property="${p}"]`); return m ? m.content : ""; };
    out.title = og("og:title") || document.title || "";
    out.company = og("og:site_name") || "";
    // Newer Greenhouse job pages (job-boards.greenhouse.io) publish no schema.org data: read the visible page instead.
    if (/(^|\.)greenhouse\.io$/i.test(location.hostname)) {
      const q = (sel) => { const e = document.querySelector(sel); return e ? words(e) : ""; };
      const dt = /^Job Application for (.+?) at .+$/.exec(document.title || "");
      const title = q(".job__title h1") || (dt ? dt[1].trim() : "") || q("h1") || q(".job__title") || og("og:title");
      // A company's list of openings also has a heading. Only a single job page is read as a job.
      const single = dt || q(".job__title") || q(".job__description") || /\/jobs\/\d+|[?&](?:token|gh_jid)=\d/.test(location.pathname + String(location.search || ""));
      if (title && single) {
        out.source = "page"; out.title = title;
        const m = /^Job Application for .+? at (.+)$/.exec(document.title || ""); out.company = m ? m[1].trim() : out.company;
        if (!out.company) { // some pages carry a placeholder page title: use the logo text, then the company name in the board address
          const lg = [...document.querySelectorAll("img[alt]")].map((i) => clean(i.alt)).find((a) => /\bLogo$/i.test(a) && a.length > 6);
          const sl = (/^\/([^/]+)\/jobs\//.exec(location.pathname) || [])[1];
          out.company = (lg ? lg.replace(/\s*Logo$/i, "").trim() : "") || (sl ? sl.replace(/[-_]+/g, " ").replace(/\d+$/, "").trim() : "");
        }
        out.city = q(".job__location") || q(".job__title").replace(title, "").trim(); out.region = ""; out.country = ""; out.datePosted = ""; out.validThrough = ""; out.remote = /remote/i.test(out.city);
        out.description = q(".job__description").slice(0, 20000); out.hasSalary = false; out.directApply = false;
      }
    }
    // LinkedIn and Indeed publish no schema.org data on job pages: read the visible page and the page title instead.
    const qa = (sel) => { try { const e = document.querySelector(sel); return e ? words(e) : ""; } catch (e) { return ""; } };
    const UNITS = [["minute", /^(minut|minute)/], ["hour", /^(hour|godzin|stunde|heure|hora|uur)/], ["day", /^(day|dni|dzień|tag|jour|día|dia|dag|giorn)/], ["week", /^(week|tydz|tygod|tyg|woche|semaine|semana|weken|settiman)/], ["month", /^(month|miesi|monat|mois|mes|mês|maand)/], ["year", /^(year|rok|lat|jahr|an|año|jaar)/]];
    const english = (s) => { const t = String(s || "").replace(/(^|[^\d\s]\s+)(tydzień|miesiąc|rok|dzień) temu/i, "$11 $2 temu"); const m = /(\d+)\s+(\p{L}+)\.?\s+(?:temu|geleden|fa)(?![\p{L}])/iu.exec(t) || /(?:\bvor|\bil y a|\bhace|\bhá)\s+(\d+)\s+(\p{L}+)/iu.exec(t); if (!m) return t; const u = UNITS.find((x) => x[1].test(m[2].toLowerCase())); return u ? m[1] + " " + u[0] + "s ago" : t; };
    const relDate = (raw) => { const t = english(raw); const m = /(\d+)\s*(minute|hour|day|week|month|year)s?\s+ago/i.exec(t || ""); if (!m) return /\b(just now|today)\b/i.test(t || "") ? new Date().toISOString().slice(0, 10) : /\byesterday\b/i.test(t || "") ? new Date(Date.now() - 864e5).toISOString().slice(0, 10) : ""; const days = { minute: 0, hour: 0, day: 1, week: 7, month: 30, year: 365 }[m[2].toLowerCase()] * Number(m[1]); return new Date(Date.now() - days * 864e5).toISOString().slice(0, 10); };
    const host = location.hostname;
    const section = (re) => { try { const h = [...document.querySelectorAll("h1,h2,h3,h4,span,div")].find((e) => e.children.length === 0 && re.test(clean(e.textContent))); if (!h) return ""; let n = h.parentElement; for (let i = 0; n && i < 6; i++, n = n.parentElement) { const t = words(n); if (t.length > 300) return t; } } catch (e) {} return ""; };
    // Personio career sites (company.jobs.personio.de / .com) publish no schema.org data: read the visible page.
    if (/\.jobs\.personio\.(de|com)$/i.test(host) && /^\/job\/\d+/.test(location.pathname)) {
      const title = qa("h1");
      if (title) {
        const sub = host.split(".")[0], tail = /\|\s*Jobs at\s+(.+)$/i.exec(clean(document.title));
        const attrs = [...document.querySelectorAll('[class*="JobAttributes"] span')].filter((e) => e.children.length === 0).map((e) => clean(e.textContent)).filter(Boolean);
        out.source = "page"; out.title = title; out.company = (tail ? tail[1] : "") || (sub && sub !== "jobs" ? sub.replace(/-/g, " ") : "");
        out.city = attrs[0] || ""; out.region = ""; out.country = ""; out.datePosted = ""; out.validThrough = ""; out.remote = /remote/i.test(attrs.join(" "));
        out.employmentType = attrs[1] || "";
        out.description = (qa('[class*="jobDescription"]') || qa("main")).slice(0, 20000); out.hasSalary = false; out.directApply = false;
      }
    }
    // Recruitee career sites (company.recruitee.com/o/...) publish no schema.org data: read the title, company and text.
    else if (/\.recruitee\.com$/i.test(host) && /^\/o\//.test(location.pathname)) {
      const title = qa("h1");
      if (title) {
        const tp = clean(document.title); const pre = tp.endsWith(" - " + title) ? tp.slice(0, tp.length - title.length - 3) : "";
        out.source = "page"; out.title = title; out.company = pre || host.split(".")[0].replace(/-/g, " ");
        out.city = ""; out.region = ""; out.country = ""; out.datePosted = ""; out.validThrough = ""; out.remote = false;
        out.description = (qa("main") || clean((document.body && document.body.textContent) || "")).slice(0, 20000); out.hasSalary = false; out.directApply = false;
      }
    }
    // Ashby job pages (jobs.ashbyhq.com/company/id) publish no schema.org data: read the visible headings and values.
    else if (/^jobs\.ashbyhq\.com$/i.test(host) && /^\/[^/]+\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}(\/application)?\/?$/i.test(location.pathname)) {
      const title = qa("h1");
      if (title) {
        const lab = (re) => { try { const h = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].find((e) => re.test(clean(e.textContent))); const n = h && h.nextElementSibling; return n ? clean(n.textContent).slice(0, 300) : ""; } catch (e) { return ""; } };
        const tm = / @ (.{1,120})$/.exec(clean(document.title)), slug = location.pathname.split("/")[1] || "";
        out.source = "page"; out.title = title; out.company = tm ? tm[1] : slug.replace(/[-_]+/g, " ");
        out.city = lab(/^Location$/i); out.region = ""; out.country = ""; out.datePosted = "";
        const dl = /([A-Z][a-z]+)\s+(\d{1,2}),\s+(\d{4})/.exec(lab(/^Deadline to Apply$/i)); const dd = dl ? new Date(dl[1] + " " + dl[2] + ", " + dl[3] + " 12:00 UTC") : null;
        out.validThrough = dd && isFinite(dd.getTime()) ? dd.toISOString().slice(0, 10) : "";
        out.employmentType = lab(/^Employment Type$/i); out.remote = /remote/i.test(lab(/^Location Type$/i)) || /^remote\b/i.test(out.city);
        out.description = (qa('[role="tabpanel"]') || qa("main")).slice(0, 20000); out.hasSalary = !!lab(/^Compensation$/i); out.directApply = false;
      }
    }
    else if (/(^|\.)linkedin\.com$/i.test(host) && (/\/jobs\/view\//.test(location.pathname) || /[?&]currentJobId=/.test(location.search))) {
      const parts = clean(document.title).replace(/^\(\d+\)\s*/, "").split(/\s+\|\s+/);
      // On the search-results layout the page has no job heading: the title is the job link beside the company link, and the page title only holds the search words.
      const onView = /\/jobs\/view\//.test(location.pathname), cid = (/[?&]currentJobId=(\d+)/.exec(location.search) || [])[1];
      let title = onView || !cid ? qa("h1") : "";
      const coSel = [".job-details-jobs-unified-top-card__company-name a", ".topcard__org-name-link", 'main a[href*="/company/"]', 'a[href*="/company/"]'].find((q) => document.querySelector(q)) || 'a[href*="/company/"]';
      if (!title && cid) { try { const co0 = document.querySelector(coSel); const scope = (co0 && (co0.closest("section, article") || co0.parentElement.parentElement.parentElement)) || document; const a = [...scope.querySelectorAll('a[href*="/jobs/view/' + cid + '"]')].map((x) => clean(x.textContent)).find(Boolean); title = a || ""; } catch (e) {} }
      if (!title) title = qa("h1") && cid && !onView ? qa("h1") : title;
      if (!title && onView) title = parts[0];
      if (title) {
        out.source = "page"; out.title = title;
        out.company = [...document.querySelectorAll(coSel)].map(words).find(Boolean) || (parts.length >= 3 ? parts[1] : "");
        // The age and place must come from this job. On the search layout other jobs are listed first, so look only around the open job's company link.
        const isAge = (e) => e.children.length === 0 && clean(e.textContent).length < 60 && /\d+\s*(minute|hour|day|week|month|year)s?\s+ago/i.test(english(e.textContent));
        let box = document.querySelector(coSel), leaves = [];
        for (let i = 0; box && i < 8 && !leaves.length; i++, box = box.parentElement) leaves = [...box.querySelectorAll("span, p, div, time")].filter(isAge);
        if (!document.querySelector(coSel)) leaves = [...document.querySelectorAll("span, p, div, time")].filter(isAge);
        const pick = leaves.find((e) => /^\s*Posted\b/i.test(e.textContent)) || leaves[0];
        let loc = "";
        for (const e of leaves) { if (!e.parentElement) continue; const sib = [...e.parentElement.querySelectorAll("span")].map((x) => clean(x.textContent)).find((t) => t && t.length < 100 && !/\bago\b/i.test(english(t)) && !/^[·•|-]$/.test(t)); if (sib) { loc = sib; break; } }
        out.city = loc; out.region = ""; out.country = ""; out.datePosted = pick ? relDate(pick.textContent) : ""; out.validThrough = ""; out.remote = /remote/i.test(loc);
        const pay = [...document.querySelectorAll("li, span, div")].filter((e) => !e.children.length && e.closest("main")).map((e) => clean(e.textContent)).slice(0, 300).find((t) => t.length < 80 && /[$£€₹]|PLN|zł|INR/.test(t) && /\d/.test(t) && /\/\s?(yr|hr|mo|month|year|hour)/i.test(t));
        if (pay) out.payChip = pay;
        out.description = (qa(".show-more-less-html__markup") || qa(".jobs-description__content") || qa("#job-details") || section(/^About the job$/i) || qa("main")).slice(0, 20000); out.hasSalary = false; out.directApply = false;
      }
    } else if (/(^|\.)indeed\.(com|co\.uk|co\.in|ca|de|fr|nl)$/i.test(host) && (/\/(viewjob|rc\/clk|pagead)/.test(location.pathname) || /[?&]vjk=/.test(location.search))) {
      const tp = clean(document.title).replace(/\s*[-|]\s*Indeed(\.[a-z.]+)?.*$/i, "").split(/\s+-\s+/);
      const specific = qa('[data-testid="jobsearch-JobInfoHeader-title"]') || qa('[data-testid="vj-job-title"]') || qa('h5[data-testid="vj-job-title"]') || (document.querySelector("#jobDescriptionText") ? qa("h1") : "");
      const title = specific || (/\/viewjob/.test(location.pathname) ? (qa("h1") || tp[0]) : "");
      if (title) {
        out.source = "page"; out.title = title.replace(/\s*-\s*job post$/i, "");
        const meta = qa('[data-testid="company-info-metadata"]');
        const metaCo = qa('[data-testid="company-info-metadata"] a');
        out.company = qa('[data-testid="inlineHeader-companyName"]') || qa('[data-company-name="true"]') || metaCo || qa('[data-testid="desktop-job-header"] a[href*="/cmp/"]') || (/\/viewjob/.test(location.pathname) ? qa('a[href*="/cmp/"]') : "") || (tp.length >= 3 ? tp[1] : "");
        let locMeta = ""; if (meta) { locMeta = meta; if (out.company && locMeta.indexOf(out.company) === 0) locMeta = locMeta.slice(out.company.length); locMeta = locMeta.replace(/^[\s·•|]*\d[.,]\d(?!\d)/, "").replace(/^[\s·•|]+/, "").trim(); if (locMeta.length > 100) locMeta = ""; }
        out.city = qa('[data-testid="inlineHeader-companyLocation"]') || qa('[data-testid="job-location"]') || locMeta || (tp.length >= 3 ? tp.slice(2).join(" - ") : tp.length === 2 ? tp[1] : ""); out.region = ""; out.country = ""; out.datePosted = ""; out.validThrough = ""; out.remote = /remote|zdaln/i.test(out.city);
        const SITE = { uk: "United Kingdom", in: "India", de: "Germany", pl: "Poland", nl: "Netherlands", ie: "Ireland", ca: "Canada", au: "Australia", sg: "Singapore" };
        out.country = SITE[(/^([a-z]{2})\.indeed\./i.exec(host) || [])[1]] || "";
        out.payChip = [qa("#salaryInfoAndJobType span"), qa("#salaryInfoAndJobType"), qa('[data-testid="jobsearch-OtherJobDetailsContainer"] span')].find((t) => t && t.length < 120 && /[$£€₹]|PLN|zł|INR/.test(t) && /\d/.test(t)) || "";
        out.description = (qa("#jobDescriptionText") || qa('[data-testid="viewjob-job-content"]') || section(/^Full job description$/i) || qa("main")).slice(0, 20000);
        { const body = clean((document.body && document.body.textContent) || ""); const i = body.search(/Full job description/i); out.hasSalary = !!out.payChip || /\$\s?\d[\d,]*(\.\d+)?\s*([-\u2013\u2014]|to)\s*\$?\s?\d[\d,]*.{0,12}\ba\s+(year|month|week|hour)/i.test(i > 0 ? body.slice(0, i) : body.slice(0, 8000)); } out.directApply = false;
      }
    }
  }
  // Hiring boards that this very page links to or embeds (apply button, embedded job list). Read from the page only; nothing is fetched.
  try {
    const seen = {}, links = [];
    document.querySelectorAll("a[href],iframe[src],script[src]").forEach((el, i) => {
      if (i > 600 || links.length >= 5) return;
      let u; try { u = new URL(el.getAttribute("href") || el.getAttribute("src"), location.href); } catch (e) { return; }
      const parts = u.pathname.split("/").filter(Boolean); let kind = "", slug = "";
      if (/(^|\.)greenhouse\.io$/.test(u.hostname)) { kind = "greenhouse"; slug = parts[0] === "embed" ? (u.searchParams.get("for") || "") : (parts[0] || ""); }
      else if (u.hostname === "jobs.lever.co") { kind = "lever"; slug = parts[0] || ""; }
      else if (u.hostname === "jobs.ashbyhq.com") { kind = "ashby"; slug = parts[0] || ""; }
      else if (u.hostname === "apply.workable.com" && !/^(j|api)$/i.test(parts[0] || "")) { kind = "workable"; slug = parts[0] || ""; }
      if (!kind || !/^[A-Za-z0-9_-]{1,80}$/.test(slug) || seen[kind + "/" + slug]) return;
      seen[kind + "/" + slug] = 1; links.push({ kind, slug });
    });
    if (links.length) out.boardLinks = links;
  } catch (e) {}
  return out;
}
if (typeof module !== "undefined" && module.exports) module.exports = { __jcExtract }; else __jcExtract();
