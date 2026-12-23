// Pay check, start-date planner, message check, new-sponsor figures.
const assert = require("assert");
const P = require("../extension/lib/paycheck.js"), PL = require("../extension/lib/planner.js"), M = require("../extension/lib/msgcheck.js"), data = require("../extension/packs/pay.json");
const t = "2026-12-23";
assert.strictEqual(P.check(data, "uk", 50000, "year", t).state, "meets");
assert.strictEqual(P.check(data, "uk", 38000, "year", t).state, "depends");
assert.strictEqual(P.check(data, "uk", 30000, "year", t).state, "below");
assert.strictEqual(P.check(data, "nl", 5000, "month", t, 35).state, "depends");
assert.strictEqual(P.check(data, "nl", 5000, "month", t, 25).state, "meets");
assert.strictEqual(P.check(data, "de", 4300, "month", t).state, "meets"); // 51,600 a year
assert.strictEqual(P.check(data, "de", 60000, "year", "2027-01-01").state, "stale", "an ended figure is never used");
assert.strictEqual(P.check(data, "uk", 60000, "year", "2027-08-01").state, "stale", "a figure not re-read is never used");
assert.strictEqual(P.check(data, "sg", 5000, "month", t).state, "below");
assert.strictEqual(P.check(data, "sg", 5800, "month", "2027-01-02").state, "below", "the 2027 floor applies in 2027");
assert.strictEqual(P.check(data, "zz", 1, "year", t).state, "unknown");
for (const [code, c] of Object.entries(data.countries)) {
  if (c.source) assert(/^https:\/\//.test(c.source), code);
  (c.levels || []).forEach((l) => assert(l.amount > 0 && c.source && c.currency && c.period, code + " figure without source, currency or period"));
  (c.fees || []).forEach((f) => assert(/^https:\/\//.test(f.url || c.fee_source || ""), code + " fee without source"));
}
const p = PL.plan("2027-06-01", 8, 2, t);
assert.strictEqual(p.steps[1].date, "2027-03-23"); assert.strictEqual(p.late, false);
assert.strictEqual(PL.plan("2027-01-01", 8, 2, t).late, true);
assert.strictEqual(PL.plan("2027-02-30", 8, 2, t), null); assert.strictEqual(PL.plan("2027-06-01", 0, 2, t), null);
assert(PL.ics(p.steps, "a;b").includes("SUMMARY:Start collecting your documents (a\\;b)"));
assert(M.check("Hello", "x@gmail.com", "acme.com").signs.length === 1);
assert(M.check("Hello", "hr@acme-careers.com", "acme.com").signs[0].includes("acme-careers.com"));
assert.strictEqual(M.check("Please see our role", "hr@jobs.acme.com", "https://www.acme.com/x").signs.length, 0);
assert(M.check("You are hired without interview. Pay the training fee.", "", "").signs.length >= 2);
console.log("OK new features");
