const assert = require("assert"); const A = require("../extension/lib/atsdetect.js");
let pass = 0, fail = 0; const t = (n, f) => { try { f(); pass++; } catch (e) { fail++; console.log("FAIL", n, "-", e.message); } };
const name = (u) => { const r = A.detect(u); return r && r.name; };
const cases = [
  ["https://boards.greenhouse.io/acme/jobs/123", "Greenhouse"], ["https://job-boards.greenhouse.io/acme/jobs/1", "Greenhouse"],
  ["https://jobs.lever.co/acme/abc", "Lever"], ["https://jobs.ashbyhq.com/acme/uuid", "Ashby"],
  ["https://acme.wd5.myworkdayjobs.com/en-US/Careers/job/X", "Workday"], ["https://careers-acme.icims.com/jobs/1/job", "iCIMS"],
  ["https://jobs.smartrecruiters.com/Acme/123", "SmartRecruiters"], ["https://acme.taleo.net/careersection/jobdetail.ftl", "Taleo"],
  ["https://career5.successfactors.com/career?company=acme", "SuccessFactors"], ["https://jobs.sap.com/job/Berlin/123", "SuccessFactors"],
  ["https://acme.bamboohr.com/careers/12", "BambooHR"], ["https://apply.workable.com/acme/j/ABC/", "Workable"],
  ["https://acme.recruitee.com/o/dev", "Recruitee"], ["https://acme.teamtailor.com/jobs/1-dev", "Teamtailor"],
  ["https://acme.applytojob.com/apply/abc", "JazzHR"], ["https://jobs.jobvite.com/acme/job/o1", "Jobvite"],
  ["https://eabc.fa.us2.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX/job/1", "Oracle Recruiting"],
  ["https://acme.jobs.personio.de/job/1", "Personio"], ["https://acme.breezy.hr/p/abc", "Breezy"],
  ["https://ats.rippling.com/acme/jobs/abc", "Rippling"], ["https://jobs.gem.com/acme/abc", "Gem"],
  ["https://us59.dayforcehcm.com/CandidatePortal/en-US/acme/Posting/View/1", "Dayforce"], ["https://recruiting.ultipro.com/ACM1000/JobBoard/abc/OpportunityDetail", "UKG"]
];
for (const [u, n] of cases) t(n + " " + u, () => assert.strictEqual(name(u), n));
t("kind is set", () => assert.strictEqual(A.detect("https://jobs.lever.co/a/b").kind, "applicant tracking system"));
t("company site null", () => assert.strictEqual(A.detect("https://www.acme.com/careers/engineer"), null));
t("lookalike host not matched", () => { assert.strictEqual(A.detect("https://greenhouse.io.evil.com/x"), null); assert.strictEqual(A.detect("https://notlever.co/x"), null); });
t("keyword only in path not matched", () => assert.strictEqual(A.detect("https://acme.com/greenhouse/jobs"), null));
t("oracle cloud without candidate path null", () => assert.strictEqual(A.detect("https://eabc.fa.us2.oraclecloud.com/other"), null));
t("bad input null", () => { assert.strictEqual(A.detect(""), null); assert.strictEqual(A.detect(null), null); assert.strictEqual(A.detect("not a url"), null); assert.strictEqual(A.detect("javascript:alert(1)"), null); });
console.log("atsdetect:", pass, "passed,", fail, "failed"); process.exit(fail ? 1 : 0);
