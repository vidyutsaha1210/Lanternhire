// Checks whether the job is listed on the company's own hiring system (Greenhouse, Lever, Ashby public job boards).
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
    ashby: (s) => "https://api.ashbyhq.com/posting-api/job-board/" + encodeURIComponent(s)
  };
  function titlesOf(kind, data) {
    if (kind === "greenhouse") return (data.jobs || []).map((j) => j.title);
    if (kind === "lever") return (Array.isArray(data) ? data : []).map((j) => j.text);
    if (kind === "ashby") return (data.jobs || []).map((j) => j.title);
    return [];
  }
  async function fetchBoard(kind, slug, fetchFn) {
    try { const r = await fetchFn(URLS[kind](slug)); if (!r.ok) return null; return titlesOf(kind, await r.json()); } catch (e) { return null; }
  }
  // Greenhouse publishes the board's own name, so a guessed Greenhouse board can be matched to the company. Lever and Ashby do not, so a guessed board there stays unverified.
  // Greenhouse publishes the board's own name. Returns the name when it equals the company's name once normalised, else "".
  // This is evidence, not proof: a different company can have the same name. Lever and Ashby publish no board name.
  async function greenhouseBoardName(slug, company, fetchFn) {
    try {
      const r = await fetchFn("https://boards-api.greenhouse.io/v1/boards/" + encodeURIComponent(slug));
      if (!r.ok) return "";
      const d = await r.json(); const a = N.normalizeCompany(d && d.name), b = N.normalizeCompany(company);
      return (a && a === b) ? String(d.name).slice(0, 80) : "";
    } catch (e) { return ""; }
  }
  // True when a domain name of the page itself looks like the company's (careers.acme.com for "Acme"). Aggregator pages (indeed.com, linkedin.com) never match a company.
  function hostLooksLikeCompany(host, company) {
    const g = slugGuesses(company); if (!g.length) return false;
    const want = new Set(g.map((x) => x.replace(/-/g, ""))); if ([...want].every((x) => x.length < 4)) return false;
    const parts = String(host || "").toLowerCase().split("."); if (parts.length < 2) return false;
    let i = parts.length - 2; if (i >= 1 && /^(co|com|org|net|gov|ac|edu)$/.test(parts[i])) i--; // the registered name: careers.acme.com and acme.co.uk both give "acme"
    return want.has(parts[i].replace(/-/g, ""));
  }
  const METHODS = {
    "page-on-board": { confidence: "high", text: "this page is hosted on that hiring board" },
    "linked-from-employer-site": { confidence: "high", text: "the company's own website links to that hiring board" },
    "board-name-match": { confidence: "medium", text: "the board's published name matches the company name. A name match is not proof of ownership" }
  };
  const verification = (method, extra) => Object.assign({ method, confidence: METHODS[method].confidence, text: METHODS[method].text }, extra || {});
  // returns {status:'found'|'not_found'|'unknown', where?, reason?, best?, certain?, verification:{method, confidence, text}}
  // found and a certain not_found need HIGH confidence (the page is on the board, or the company's own site links to it).
  // A Greenhouse board whose name equals the company gives found with MEDIUM confidence, and its absence is not counted against the job.
  // A title match on any other guessed board is unknown. Nothing is crawled: only boards named by the page address, links already on the page, and name guesses are read.
  async function checkOnSite(job, fetchFn) {
    const known = boardFromUrl(job.url);
    const linked = (Array.isArray(job.boardLinks) ? job.boardLinks : []).filter((l) => l && /^[A-Za-z0-9_-]{1,80}$/.test(l.slug || "") && ["greenhouse", "lever", "ashby"].includes(l.kind));
    const employerSite = hostLooksLikeCompany(job.host || (function () { try { return new URL(job.url).hostname; } catch (e) { return ""; } })(), job.company);
    const none = { method: "none", confidence: "none", text: "no way to tie a hiring page to this company was found" };
    const tries = known ? [known] : slugGuesses(job.company).flatMap((s) => ["greenhouse", "lever", "ashby"].map((k) => ({ kind: k, slug: s })));
    if (!tries.length) return { status: "unknown", reason: "company name not found on the page", verification: none };
    let unverified = null, unverifiedMatch = null, empty = null;
    for (const t of tries) {
      const titles = await fetchBoard(t.kind, t.slug, fetchFn);
      if (titles == null) continue;
      const where = t.kind + "/" + t.slug;
      if (!titles.length) { if (!empty) empty = where; continue; }
      let best = 0, bt = "";
      titles.forEach((x) => { const s = titleSimilarity(job.title, x); if (s > best) { best = s; bt = x; } });
      const matched = best >= 0.8;
      const found = (v) => ({ status: "found", where, best: bt, verification: v });
      const absent = (v, certain) => ({ status: "not_found", where, best: bt, bestScore: best, certain, verification: v, reason: certain ? undefined : "the board named like the company does not list it, but a name match alone does not prove the board is theirs" });
      if (known) return matched ? found(verification("page-on-board")) : absent(verification("page-on-board"), true);
      if (employerSite && linked.some((l) => l.kind === t.kind && l.slug === t.slug)) return matched ? found(verification("linked-from-employer-site")) : absent(verification("linked-from-employer-site"), true);
      if (t.kind === "greenhouse") { const nm = await greenhouseBoardName(t.slug, job.company, fetchFn); if (nm) return matched ? found(verification("board-name-match", { boardName: nm })) : absent(verification("board-name-match", { boardName: nm }), false); }
      if (matched) { if (!unverifiedMatch) unverifiedMatch = where; } else if (!unverified) unverified = where;
    }
    if (unverifiedMatch) return { status: "unknown", reason: "a similar job title was listed on a hiring page with a similar name, but that page could not be tied to this company", where: unverifiedMatch, certain: false, verification: none };
    if (unverified) return { status: "unknown", reason: "a hiring page with a similar name was found but it may belong to another company", where: unverified, certain: false, verification: none };
    if (empty) return { status: "unknown", reason: "that hiring page is empty", where: empty, verification: none };
    return { status: "unknown", reason: "no public hiring page found for this company name", verification: none };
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
  const api = { titleSimilarity, boardFromUrl, slugGuesses, hostLooksLikeCompany, checkOnSite, publishedDate };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_ats = api;
})(typeof self !== "undefined" ? self : this);
