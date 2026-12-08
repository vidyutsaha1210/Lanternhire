// Names the hiring system a job page is hosted on, from the web address only. Says nothing about how any system ranks or reads resumes.
(function (root) {
  // [name, host test, optional path test]
  const R = [
    ["Greenhouse", /(^|\.)greenhouse\.io$/],
    ["Lever", /(^|\.)lever\.co$/],
    ["Ashby", /(^|\.)ashbyhq\.com$/],
    ["Workday", /(^|\.)myworkdayjobs\.com$/],
    ["iCIMS", /(^|\.)icims\.com$/],
    ["SmartRecruiters", /(^|\.)smartrecruiters\.com$/],
    ["Taleo", /(^|\.)taleo\.net$/],
    ["SuccessFactors", /(^|\.)(successfactors\.(com|eu)|jobs\.sap\.com)$/],
    ["BambooHR", /(^|\.)bamboohr\.com$/, /^\/(careers|jobs)/i],
    ["Workable", /(^|\.)workable\.com$/],
    ["Recruitee", /(^|\.)recruitee\.com$/],
    ["Teamtailor", /(^|\.)teamtailor\.com$/],
    ["JazzHR", /(^|\.)(applytojob\.com|jazz\.co)$/],
    ["Jobvite", /(^|\.)jobvite\.com$/],
    ["Oracle Recruiting", /(^|\.)oraclecloud\.com$/, /\/hcmUI\/CandidateExperience/i],
    ["Personio", /(^|\.)personio\.(de|com)$/],
    ["Breezy", /(^|\.)breezy\.hr$/],
    ["Rippling", /(^|\.)rippling\.com$/, /^\/[^/]+\/jobs|^\/jobs/i],
    ["Gem", /^jobs\.gem\.com$/],
    ["Dayforce", /(^|\.)dayforcehcm\.com$/],
    ["UKG", /(^|\.)(ukg\.com|ultipro\.com)$/, /RecruitingJobs|JobBoard|careers/i]
  ];
  // Returns {name, kind:'hiring system'} or null when the address does not clearly show one.
  function detect(url) {
    let u; try { u = new URL(String(url || "")); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    const host = u.hostname.toLowerCase().replace(/\.$/, ""), path = u.pathname;
    for (const r of R) if (r[1].test(host) && (!r[2] || r[2].test(path))) return { name: r[0], kind: "applicant tracking system" };
    return null;
  }
  const api = { detect };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_atsdetect = api;
})(typeof self !== "undefined" ? self : this);
