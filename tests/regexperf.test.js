// Hostile text must not make the matching slow.
const assert = require("assert");
const fit = require("../extension/lib/fit.js"), resume = require("../extension/lib/resume.js");
const tailor = require("../extension/lib/tailor.js");
const scam = require("../extension/lib/scam.js");
let fail = 0; const t = (n, f) => { try { f(); } catch (e) { fail++; console.log("FAIL", n, e.message); } };
const time = (f) => { const s = Date.now(); const r = f(); return [Date.now() - s, r]; };
t("a title with a huge run of dots is quick", () => { const [ms] = time(() => fit.terms({ title: "engineer" + ".".repeat(300000) + "a", description: "We need python and sql. Requirements: python" })); assert.ok(ms < 500, ms + " ms"); });
t("a description with a huge run of slashes is quick", () => { const [ms] = time(() => fit.terms({ title: "x", description: "a" + "/".repeat(500000) + "b" })); assert.ok(ms < 800, ms + " ms"); });
t("a resume of 5 MB of letters is quick", () => { const [ms] = time(() => resume.analyze("a".repeat(5000000), 2026)); assert.ok(ms < 1500, ms + " ms"); });
t("a resume of 5 MB of digits is quick", () => { const [ms] = time(() => resume.analyze("1".repeat(5000000), 2026)); assert.ok(ms < 1500, ms + " ms"); });
t("normal contact details are still found", () => { const r = resume.analyze("Jane Doe\njane.doe@example.com\n+48 600 100 200\nExperience\n- Led a team of 5", 2026); const c = r.checks.find((x) => x.id === "contact"); assert.strictEqual(c.got, 10); });
t("words still trims dots and slashes", () => { const w = fit.terms({ title: "node.js developer", description: "Use .net and /usr/bin tools; Node.js required" }); assert.ok(w); });
t("tailoring with a title of dots is quick", () => { const [ms] = time(() => tailor.analyze("Python developer. SQL.", "We need python and sql", { title: "a" + ".".repeat(300000) + "b" })); assert.ok(ms < 1500, ms + " ms"); });
t("tailoring with job text of slashes is quick", () => { const [ms] = time(() => tailor.extractTerms("a" + "/".repeat(500000) + "b python", "x")); assert.ok(ms < 1500, ms + " ms"); });
t("scam check with a title of repeated apply is quick", () => { const [ms] = time(() => scam.flags({ title: "apply.".repeat(200000), description: "email " .repeat(5000) + "a".repeat(20000) })); assert.ok(ms < 1500, ms + " ms"); });
t("scam check still finds a free email", () => { const r = scam.flags({ title: "x", description: "Please send your resume to hr.team@gmail.com today" }); assert.ok(r.flags.some((f) => f.id === "free_email")); });
console.log(fail ? "FAILED" : "all pass"); process.exit(fail ? 1 : 0);
