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
assert.strictEqual(P.check(data, "dk", 700000, "year", "2027-01-01").state, "stale", "an ended figure is never used");
assert.strictEqual(P.check(data, "de", 52000, "year", t).state, "meets");
assert.strictEqual(P.check(data, "de", 52000, "year", "2027-01-01").state, "depends", "the 2027 figures apply in 2027");
assert.strictEqual(P.check(data, "at", 56000, "year", "2027-01-01").state, "below", "the 2027 figure applies in 2027");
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
assert.match(M.check("Hello", "hr@acme-careers.com", "acme.com").signs[0], /acme-careers\.com/);
assert.strictEqual(M.check("Please see our role", "hr@jobs.acme.com", "https://www.acme.com/x").signs.length, 0);
assert(M.check("You are hired without interview. Pay the training fee.", "", "").signs.length >= 2);
console.log("OK new features");

{ // visa fit: salary first, never a probability
  const F = require("../extension/lib/visafit.js"), pay = require("../extension/packs/pay.json"), a = require("assert");
  const rules = { countries: { uk: { degree: { required: true, text: "Degree rule", url: "https://www.gov.uk/x" }, local_degree: { text: "Local", url: "https://www.gov.uk/y" } } } };
  const job = (min, max) => ({ code: "uk", salary: { min, max, currency: "GBP", period: "YEAR" }, sponsorListed: true });
  const f = (min, max, me) => F.assess(pay, rules, job(min, max), me, "2026-12-23");
  a.strictEqual(f(45000, 50000).state, "meets");
  a.strictEqual(f(30000, 45000).state, "depends");
  a.strictEqual(f(31000, 32000).state, "close");
  a.strictEqual(f(20000, 25000).state, "below");
  a.strictEqual(F.assess(pay, rules, { code: "uk", salary: null }, {}, "2026-12-23").state, "unknown");
  a.strictEqual(f(45000, 50000, { degree: "none" }).notes[0].kind, "gap");
  a.strictEqual(f(45000, 50000, { studiedThere: true }).notes[1].text, "Local");
  a.strictEqual(F.assess(pay, rules, { code: "zz" }, {}, "2026-12-23"), null);
}

import("../worker/index.js").then(({ payNote }) => { const a = require("assert"), F = [{ names: ["Germany"], visa: "EU Blue Card", currency: "EUR", period: "year", floor: 45000 }];
  a.match(payNote({ place: "Berlin, Germany", pay: { currency: "EUR", per: "year", max: 40000 } }, F), /below/);
  a.match(payNote({ place: "Germany", pay: { currency: "EUR", per: "month", max: 5000 } }, F), /reaches/);
  a.strictEqual(payNote({ place: "Germany", pay: null }, F), "");
  a.strictEqual(payNote({ place: "Paris", pay: { currency: "EUR", per: "year", max: 1 } }, F), "");
  console.log("OK alert pay note"); }).catch((e) => { console.error(e); process.exit(1); });
