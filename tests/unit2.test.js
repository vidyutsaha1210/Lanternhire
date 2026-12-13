const assert = require("assert"); const fs = require("fs");
const R = require("../extension/lib/resume.js"), F = require("../extension/lib/fit.js"), I = require("../extension/lib/internal.js"), A = require("../extension/lib/advice.js");
let pass = 0, fail = 0; const t = (n, f) => { try { f(); pass++; } catch (e) { fail++; console.log("FAIL", n, "-", e.message); } };
const jane = fs.readFileSync(__dirname + "/fixtures/resume.txt", "utf8");
const strong = `Maria Lopez
maria@example.com | +34 600 123 456
Summary
Registered nurse with 9 years in emergency and intensive care.
Experience
Charge Nurse, City Hospital (2019 - Present)
- Led a team of 12 nurses across 3 shifts, cutting handover errors by 30%
- Trained 40 new staff on triage and ventilator care
- Managed a ward budget of 250000 euros
Staff Nurse, Regional Clinic (2014 - 2019)
- Treated 60 patients per shift in a busy emergency department
- Improved patient wait times by 20% by redesigning intake
- Coordinated care with 5 specialist teams
Education
BSc Nursing, University of Madrid (2010 - 2014)
Skills
Triage, ventilator care, patient assessment, team leadership, electronic health records, IV therapy, wound care ${"extra ".repeat(120)}`;
t("strong resume scores high", () => { const a = R.analyze(strong, 2026); assert(a.score >= 75, "got " + a.score); assert.strictEqual(a.checks.find((c) => c.id === "contact").status, "good"); });
t("short sample resume scores lower with tips", () => { const a = R.analyze(jane, 2026); assert(a.score < 75); assert(a.checks.some((c) => c.status !== "good" && c.tip)); });
t("empty resume covers few checklist items", () => assert.strictEqual(R.analyze("", 2026).label, "Few items covered"));
t("years of experience from overlapping dates", () => assert.strictEqual(R.yearsOfExperience("2016 - 2020 and 2019 - Present", 2026).years, 10));
t("checklist note says it is heuristic and not a prediction", () => { const n = R.analyze(strong).note; assert(n.includes("heuristic") && n.includes("does not predict")); });
const nurseJob = { title: "Registered Nurse Emergency", description: "About the role. Requirements: 5+ years experience as a registered nurse in an emergency department. Triage, patient assessment, ventilator care and IV therapy. Bachelor degree in nursing. Strong team leadership and electronic health records." };
const devJob = { title: "Software Engineer", description: "Requirements: 5 years experience with Kubernetes, Terraform, Golang and distributed systems. Build microservices, observability pipelines and Kubernetes operators." };
t("nurse matches nurse job strongly", () => { const f = F.fit(strong, nurseJob, 9); assert.strictEqual(f.level, "strong", JSON.stringify(f)); assert(f.matched.length >= 4); });
t("nurse vs software job is weak and lists missing terms", () => { const f = F.fit(strong, devJob, 9); assert.strictEqual(f.level, "weak"); assert(f.missing.some((m) => /kubernetes|terraform/.test(m))); });
t("required years gap is noted", () => { const f = F.fit(jane, { title: "Senior Engineer", description: "Requirements: 12+ years experience building python data platforms with kafka and sql. Python Kafka SQL Docker pipelines." }, 3); assert(f.notes.some((n) => n.includes("gap"))); assert.notStrictEqual(f.level, "strong"); });
t("no description = unknown, not a guess", () => assert.strictEqual(F.fit(strong, { title: "x" }).level, "unknown"));
t("required years parser", () => { assert.strictEqual(F.requiredYears("We want 3-5 years of relevant experience"), 3); assert.strictEqual(F.requiredYears("no numbers"), null); });
t("internal clues: text, window, repost", () => { const r = I.clues({ description: "Open to internal candidates and current employees.", datePosted: "2026-12-01", validThrough: "2026-12-04" }, { repost: { count: 3 } }); assert.strictEqual(r.level, "several"); assert.strictEqual(r.clues.length, 3); });
t("internal clues: none", () => assert.strictEqual(I.clues({ description: "Join us.", datePosted: "2026-12-01", validThrough: "2027-01-30" }, {}).level, "none"));
t("internal clues are labelled as clues", () => assert(I.clues({}, {}).note.includes("not proof")));
const act = (o) => A.decide(Object.assign({ hasResume: true, job: { verdict: "active" }, fit: { level: "strong", notes: [] }, internal: { level: "none" }, needsSponsorship: false, sponsor: null }, o)).action;
t("advice: apply", () => assert.strictEqual(act({}), "apply"));
t("advice: stale job is skip whatever the match", () => assert.strictEqual(act({ job: { verdict: "stale" } }), "skip"));
t("advice: partial match = tailor", () => assert.strictEqual(act({ fit: { level: "possible", notes: [] } }), "tailor"));
t("advice: several internal clues pull it down", () => assert.notStrictEqual(act({ internal: { level: "several" } }), "apply"));
t("advice: needs sponsorship but not listed lowers it", () => assert.notStrictEqual(act({ needsSponsorship: true, sponsor: { results: [{ status: "not_listed" }] } }), "apply"));
t("advice: weak match + unclear job = skip", () => assert.strictEqual(act({ job: { verdict: "unclear" }, fit: { level: "weak", notes: [] } }), "skip"));
t("fit: the company's own name and permit words are never suggested as missing skills", () => {
  const desc = "Acme builds payments software. As an engineer at Acme you will design services with Python and Kafka. Requirements: Python, Kafka, distributed systems, visa sponsorship is available for this Acme role. Python Kafka distributed systems experience required. Acme values learning.";
  const r = F.fit("Engineer. Built services in Python.", { title: "Payments Engineer", company: "Acme", description: desc }, 5);
  const miss = (r.missing || []).map((x) => x.toLowerCase());
  assert(!miss.includes("acme") && !miss.some((x) => /\bvisa|sponsor/.test(x) || /\bacme\b/.test(x)), JSON.stringify(miss));
  assert(miss.some((x) => /kafka/.test(x)), "real skills are still suggested: " + JSON.stringify(miss));
});
console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
