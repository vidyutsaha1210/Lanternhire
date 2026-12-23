// Checks whether the job is listed on the company's own hiring system (Greenhouse, Lever, Ashby, Workable public job boards).
// Runs in the user's browser. Only these public job-board addresses are contacted, with the company name as the board name.
(function (root) {
  const N = (typeof module !== "undefined" && module.exports) ? require("./normalize.js") : root.JC_normalize;
  const STOP = new Set(["a","an","the","and","of","for","to","in","at","sr","jr"]);
  function tokens(t) { return String(t || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").split(" ").filter((w) => w && !STOP.has(w)); }
  function titleSimilarity(a, b) {
    const A = new Set(tokens(a)), B = new Set(tokens(b)); if (!A.size || !B.size) return 0;
    let i = 0; A.forEach((w) => { if (B.has(w)) i++; }); return i / (A.size + B.size - i);
  }
  // If the page itself is on a known hiring system, we can read the board name from the address.
  function boardFromUrl(url) {
    let u; try { u = new URL(url); } catch (e) { return null; }
    const parts = u.pathname.split("/").filter(Boolean);
    if (/(^|\.)greenhouse\.io$/.test(u.hostname) && parts[0] === "embed") { const f = u.searchParams.get("for"); return f && /^[A-Za-z0-9_-]+$/.test(f) ? { kind: "greenhouse", slug: f } : null; }
    if (/(^|\.)greenhouse\.io$/.test(u.hostname) && parts[0]) return { kind: "greenhouse", slug: parts[0] };
    if (u.hostname === "jobs.lever.co" && parts[0]) return { kind: "lever", slug: parts[0] };
    if (u.hostname === "jobs.ashbyhq.com" && parts[0]) return { kind: "ashby", slug: parts[0] };
    if (u.hostname === "apply.workable.com" && parts[0] && !/^(j|api)$/i.test(parts[0]) && /^[A-Za-z0-9_-]+$/.test(parts[0])) return { kind: "workable", slug: parts[0] };
    return null;
  }
  function slugGuesses(company) {
    const n = N.normalizeCompany(company); if (!n) return [];
    const a = n.replace(/ /g, ""), b = n.replace(/ /g, "-");
    return [...new Set([a, b])];
  }
  const URLS = {
    greenhouse: (s) => "https://boards-api.greenhouse.io/v1/boards/" + encodeURIComponent(s) + "/jobs",
    lever: (s) => "https://api.lever.co/v0/postings/" + encodeURIComponent(s) + "?mode=json",
    ashby: (s) => "https://api.ashbyhq.com/posting-api/job-board/" + encodeURIComponent(s),
    // Workable's public jobs feed. It allows cross-origin reads, so it needs no extension permission.
    workable: (s) => "https://apply.workable.com/api/v1/widget/accounts/" + encodeURIComponent(s)
  };
  function titlesOf(kind, data) {
    if (kind === "greenhouse") return (data.jobs || []).map((j) => j.title);
    if (kind === "lever") return (Array.isArray(data) ? data : []).map((j) => j.text);
    if (kind === "ashby" || kind === "workable") return (data.jobs || []).map((j) => j.title);
    return [];
  }
  // Hiring pattern from the same public feed: what is open today and for how long. It says nothing about why, and no history is kept.
  const DATE_OF = { greenhouse: (j) => j.first_published, lever: (j) => j.createdAt, ashby: (j) => j.publishedAt, workable: (j) => j.published_on };
  function hiringPattern(kind, data, jobTitle, today) {
    const jobs = (kind === "lever" ? data : data && data.jobs) || []; if (!Array.isArray(jobs) || !jobs.length) return null;
    const days = jobs.map((j) => Math.floor((today - new Date(DATE_OF[kind](j) || NaN).getTime()) / 86400000)).filter((d) => d >= 0).sort((a, b) => a - b);
    const norm = (t) => tokens(t).join(" "), want = norm(jobTitle);
    const out = { open: jobs.length, sameTitle: want ? titlesOf(kind, data).filter((t) => norm(t) === want).length : 0 };
    if (days.length >= jobs.length * 0.8) { out.medianDays = days[Math.floor(days.length / 2)]; out.over90 = days.filter((d) => d > 90).length; }
    return out;
  }
  async function fetchBoard(kind, slug, fetchFn, jobTitle) {
    try { const r = await fetchFn(URLS[kind](slug)); if (!r.ok) return null; const data = await r.json(), titles = titlesOf(kind, data); titles.pattern = hiringPattern(kind, data, jobTitle, Date.now()); return titles; } catch (e) { return null; }
  }
  // ---- Domain identity ----------------------------------------------------------------------------------------------
  // The registered domain comes from the Public Suffix List (extension/vendor/psl.min.js, ICANN and private sections, see VERSIONS.txt), never from
  // string tricks. A host counts only if it parses with the URL API, is a well-formed DNS name, and ends in a listed public suffix.
  // "acme.com.evil", "acme.evil" and "acme.co.uk.evil" are refused because ".evil" is not a public suffix. Shared hosting
  // platforms (acme.github.io, tenant.vercel.app) come from the private section of the list and never count as a company's own site.
  const PSL = (typeof module !== "undefined" && module.exports) ? require("../vendor/psl.min.js") : root.JC_psl;
  function registeredDomain(input) {
    if (typeof input !== "string" || !input || input.length > 2048 || !PSL) return null;
    let u; try { u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(input) ? input : "https://" + input); } catch (e) { return null; }
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (u.username || u.password) return null;
    if (/\.\./.test(u.hostname)) return null;
    const h = u.hostname.toLowerCase().replace(/\.$/, ""); // one trailing dot is the same name; the URL API lower-cases and converts international names to xn-- form
    if (!h || h.length > 253 || /^\[/.test(h) || /^[0-9.]+$/.test(h)) return null; // no IP addresses
    const labels = h.split("."); if (labels.length < 2) return null;
    if (!labels.every((l) => l && l.length <= 63 && /^[a-z0-9-]+$/.test(l) && !/^-|-$/.test(l))) return null;
    let r; try { r = PSL.parse(h); } catch (e) { return null; }
    if (!r || r.error || !r.listed || !r.domain || !r.sld) return null; // an unlisted ending is never trusted
    const shared = !!(PSL.privateSuffixes && PSL.privateSuffixes.indexOf(r.tld) >= 0); // a shared host (vercel.app, github.io): the name before it belongs to whoever signed up, not to the host
    return { domain: r.domain, name: r.sld, suffix: r.tld, shared };
  }
  // True only when the registered domain's own name equals the company name (careers.acme.com and acme.co.uk for "Acme").
  // This is still a name coincidence, not legal proof of ownership. Aggregators (indeed.com) and hosting platforms never match.
  function hostLooksLikeCompany(hostOrUrl, company) {
    const info = registeredDomain(hostOrUrl); if (!info || info.shared) return false; // a tenant on a shared host never counts as the company's own site
    const want = slugGuesses(company); if (!want.some((x) => x.replace(/-/g, "").length >= 4)) return false; // too short to mean anything
    const asciiName = (x) => { try { return new URL("https://" + x + ".example").hostname.split(".")[0]; } catch (e) { return ""; } };
    return want.some((w) => w === info.name || asciiName(w) === info.name); // exact: "ac-me.com" is not "Acme"
  }
  // ---- Hiring board ownership ---------------------------------------------------------------------------------------
  // Greenhouse and Workable publish the board's own name. info.name is that name, info.matches says it equals the company once normalised.
  // A matching name is evidence, not proof: a different company can have the same name. Lever and Ashby publish no board name.
  async function boardInfo(kind, slug, company, fetchFn) {
    try {
      const r = await fetchFn(kind === "workable" ? URLS.workable(slug) : "https://boards-api.greenhouse.io/v1/boards/" + encodeURIComponent(slug));
      if (!r.ok) return { name: "", matches: false };
      const d = await r.json(); const a = N.normalizeCompany(d && d.name), b = N.normalizeCompany(company);
      return { name: a ? String(d.name).slice(0, 80) : "", matches: !!a && a === b };
    } catch (e) { return { name: "", matches: false }; }
  }
  // Each result says how the board was tied to the company (method), how far that can be trusted (confidence) and what kind of tie it is (ownership).
  //   linked-from-employer-site  high    the page is on a registered domain named like the company and links to that board
  //   board-name-match           medium  a Greenhouse or Workable board's published name equals the company name
  //   page-on-board              medium  the page is on a Greenhouse board whose name equals the company name
  //                              low     any other page on a hiring board: the job is listed there, but who owns the board is not confirmed
  const verification = (method, confidence, ownership, text, extra) => Object.assign({ method, confidence, ownership, text }, extra || {});
  const V = {
    linked: () => verification("linked-from-employer-site", "high", "domain-linked", "the company's own website (its registered domain name matches the company name) links to that hiring board"),
    nameMatch: (n) => verification("board-name-match", "medium", "name-match", "the board's published name matches the company name. A name match is not proof of ownership", { boardName: n }),
    pageNamed: (n) => verification("page-on-board", "medium", "name-match", "this page is on a hiring board whose published name matches the company name. A name match is not proof of ownership", { boardName: n }),
    pagePlain: (note, n) => verification("page-on-board", "low", "unconfirmed", "this page is hosted on that hiring board, so the job is listed there, but who owns the board is not confirmed" + (note || ""), n ? { boardName: n } : {}),
    none: () => verification("none", "none", "none", "no way to tie a hiring page to this company was found")
  };
  const NAMED = ["greenhouse", "workable"]; // the systems whose feed gives the board's own name
  // returns {status:'found'|'not_found'|'unknown', where?, reason?, best?, certain?, verification}
  // found/not_found say whether the job is listed on that board. certain:true means the board is where the page itself lives or the company's own site points to,
  // so absence there is real evidence the job was taken down. The verification block says how much to trust that the board is the employer's.
  // Uncertain evidence is never upgraded: only a registered-domain match plus a link gives high confidence. Nothing is crawled.
  async function checkOnSite(job, fetchFn) {
    const known = boardFromUrl(job.url);
    const linked = (Array.isArray(job.boardLinks) ? job.boardLinks : []).filter((l) => l && /^[A-Za-z0-9_-]{1,80}$/.test(l.slug || "") && ["greenhouse", "lever", "ashby", "workable"].includes(l.kind));
    const employerSite = !known && hostLooksLikeCompany(job.url || job.host, job.company);
    const tries = known ? [known] : slugGuesses(job.company).flatMap((s) => ["greenhouse", "lever", "ashby", "workable"].map((k) => ({ kind: k, slug: s })));
    if (!tries.length) return { status: "unknown", reason: "company name not found on the page", verification: V.none() };
    let unverified = null, unverifiedMatch = null, empty = null;
    for (const t of tries) {
      const titles = await fetchBoard(t.kind, t.slug, fetchFn, job.title);
      if (titles == null) continue;
      const where = t.kind + "/" + t.slug;
      if (!titles.length) { if (!empty) empty = where; continue; }
      let best = 0, bt = "";
      titles.forEach((x) => { const s = titleSimilarity(job.title, x); if (s > best) { best = s; bt = x; } });
      const matched = best >= 0.8;
      const found = (v) => ({ status: "found", where, best: bt, verification: v, pattern: titles.pattern });
      const absent = (v, certain) => ({ status: "not_found", where, best: bt, bestScore: best, certain, verification: v, pattern: titles.pattern, reason: certain ? undefined : "the board named like the company does not list it, but a name match alone does not prove the board is theirs" });
      if (known) { // the page lives on this board: the job being listed or missing there is a fact about the page, ownership is judged separately
        let v = V.pagePlain();
        if (NAMED.includes(t.kind)) { const g = await boardInfo(t.kind, t.slug, job.company, fetchFn); if (g.matches) v = V.pageNamed(g.name); else if (g.name) v = V.pagePlain(". The board's published name (" + g.name + ") differs from the company name on the page", g.name); }
        return matched ? found(v) : absent(v, true);
      }
      if (employerSite && linked.some((l) => l.kind === t.kind && l.slug === t.slug)) return matched ? found(V.linked()) : absent(V.linked(), true);
      if (NAMED.includes(t.kind)) { const g = await boardInfo(t.kind, t.slug, job.company, fetchFn); if (g.matches) return matched ? found(V.nameMatch(g.name)) : absent(V.nameMatch(g.name), false); }
      if (matched) { if (!unverifiedMatch) unverifiedMatch = where; } else if (!unverified) unverified = where;
    }
    if (unverifiedMatch) return { status: "unknown", reason: "a similar job title was listed on a hiring page with a similar name, but that page could not be tied to this company", where: unverifiedMatch, certain: false, verification: V.none() };
    if (unverified) return { status: "unknown", reason: "a hiring page with a similar name was found but it may belong to another company", where: unverified, certain: false, verification: V.none() };
    if (empty) return { status: "unknown", reason: "that hiring page is empty", where: empty, verification: V.none() };
    return { status: "unknown", reason: "no public hiring page found for this company name", verification: V.none() };
  }
  // New Greenhouse job pages show no posting date. Greenhouse's own public job endpoint gives the date the job was first published.
  async function publishedDate(job, fetchFn) {
    let u; try { u = new URL(job.url); } catch (e) { return ""; }
    const b = boardFromUrl(job.url); const m = /\/jobs\/(\d{4,15})\/?$/.exec(u.pathname);
    if (!b || b.kind !== "greenhouse" || !m) return "";
    try {
      const r = await fetchFn("https://boards-api.greenhouse.io/v1/boards/" + encodeURIComponent(b.slug) + "/jobs/" + m[1]);
      if (!r.ok) return "";
      const j = await r.json(); const t = Date.parse(j && j.first_published);
      return (isNaN(t) || t > Date.now() + 864e5 || t < Date.parse("2005-01-01")) ? "" : new Date(t).toISOString();
    } catch (e) { return ""; }
  }
  const api = { titleSimilarity, boardFromUrl, slugGuesses, registeredDomain, hostLooksLikeCompany, checkOnSite, publishedDate, hiringPattern };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_ats = api;
})(typeof self !== "undefined" ? self : this);
