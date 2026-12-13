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
  async function greenhouseBoardIsCompany(slug, company, fetchFn) {
    try {
      const r = await fetchFn("https://boards-api.greenhouse.io/v1/boards/" + encodeURIComponent(slug));
      if (!r.ok) return false;
      const d = await r.json(); const a = N.normalizeCompany(d && d.name), b = N.normalizeCompany(company);
      return !!a && a === b;
    } catch (e) { return false; }
  }
  // returns {status:'found'|'not_found'|'unknown', where?, reason?, best?, certain?}
  // not_found is only returned when the board is known to belong to the company (the page is on that board, or the board's own name matches).
  // A board guessed from the company name that does not list the job is never proof of absence: it gives unknown and the other providers are still tried.
  async function checkOnSite(job, fetchFn) {
    const known = boardFromUrl(job.url);
    const tries = known ? [known] : slugGuesses(job.company).flatMap((s) => ["greenhouse", "lever", "ashby"].map((k) => ({ kind: k, slug: s })));
    if (!tries.length) return { status: "unknown", reason: "company name not found on the page" };
    // A job title that matches on a board guessed from a company name proves nothing about who owns the board.
    // Only a board named by the page's own address, or a Greenhouse board whose published name equals the company, can give found or not_found.
    let unverified = null, unverifiedMatch = null, empty = null;
    for (const t of tries) {
      const titles = await fetchBoard(t.kind, t.slug, fetchFn);
      if (titles == null) continue;
      const where = t.kind + "/" + t.slug;
      if (!titles.length) { if (!empty) empty = where; continue; }
      let best = 0, bt = "";
      titles.forEach((x) => { const s = titleSimilarity(job.title, x); if (s > best) { best = s; bt = x; } });
      const matched = best >= 0.8;
      if (known) return matched ? { status: "found", where, best: bt } : { status: "not_found", where, best: bt, bestScore: best, certain: true };
      if (t.kind === "greenhouse" && await greenhouseBoardIsCompany(t.slug, job.company, fetchFn)) {
        return matched ? { status: "found", where, best: bt } : { status: "not_found", where, best: bt, bestScore: best, certain: true };
      }
      if (matched) { if (!unverifiedMatch) unverifiedMatch = where; } else if (!unverified) unverified = where;
    }
    if (unverifiedMatch) return { status: "unknown", reason: "a similar job title was listed on a hiring page with a similar name, but that page could not be tied to this company", where: unverifiedMatch, certain: false };
    if (unverified) return { status: "unknown", reason: "a hiring page with a similar name was found but it may belong to another company", where: unverified, certain: false };
    if (empty) return { status: "unknown", reason: "that hiring page is empty", where: empty };
    return { status: "unknown", reason: "no public hiring page found for this company name" };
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
  const api = { titleSimilarity, boardFromUrl, slugGuesses, checkOnSite, publishedDate };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_ats = api;
})(typeof self !== "undefined" ? self : this);
