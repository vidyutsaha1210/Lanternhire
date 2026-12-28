// Small fixes to what was read from a job page, shared by the popup and "Say it once".
(function (root) {
  const node = typeof module !== "undefined" && module.exports;
  const C = node ? require("./countries.js") : root.JC_countries;
  const S = node ? require("./sponsor.js") : root.JC_sponsor;
  const P = node ? require("./salary.js") : root.JC_salary;
  // Pages like Lever and Greenhouse give only a place text. One country named: use it. Several: keep them all, so only their lists are read.
  function prepare(job) {
    if (!job.country) { const all = C.allIn([job.city, job.region].filter(Boolean).join(", ")); if (all.length === 1) job.country = all[0]; else if (all.length > 1) job.countries = all; }
    if (!job.salary && job.payChip) { const s = P.fromChip(job.payChip); if (s) { job.salary = s; job.hasSalary = true; } }
    if (!job.salary) { const s = P.fromText(job.description); if (s) { job.salary = s; job.hasSalary = true; } }
    return job;
  }
  function listsFor(job) { return job.countries ? job.countries.map(S.countryKey).filter(Boolean) : S.listsToLoad(job.country); }
  const api = { prepare, listsFor };
  if (node) module.exports = api; else root.JC_check = api;
})(typeof self !== "undefined" ? self : this);
