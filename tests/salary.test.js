const assert = require("assert"); const S = require("../extension/lib/salary.js");
let pass = 0, fail = 0; const t = (n, f) => { try { f(); pass++; } catch (e) { fail++; console.log("FAIL", n, "-", e.message); } };
t("usd year range", () => assert.strictEqual(S.format({ min: 90000, max: 120000, currency: "USD", period: "YEAR" }), "$90,000 to $120,000 a year"));
t("usd hour", () => assert.strictEqual(S.format({ min: 25, max: 32.5, currency: "USD", period: "HOUR" }), "$25 to $32.50 an hour"));
t("single value", () => assert.strictEqual(S.format({ min: 5000, max: 5000, currency: "USD", period: "MONTH" }), "$5,000 a month"));
t("gbp", () => assert(S.format({ min: 40000, max: 50000, currency: "GBP", period: "YEAR" }).startsWith("£40,000 to £50,000")));
t("eur", () => assert(/€/.test(S.format({ min: 3000, max: 3500, currency: "EUR", period: "MONTH" }))));
t("jpy no decimals", () => assert(/¥/.test(S.format({ min: 400000, max: 500000, currency: "JPY", period: "MONTH" }))));
t("inr", () => assert(/₹/.test(S.format({ min: 800000, max: 1200000, currency: "INR", period: "YEAR" }))));
t("unknown currency code falls back, no throw", () => assert(S.format({ min: 10, max: 20, currency: "ZZZZ", period: "DAY" }).includes("a day")));
t("no currency", () => assert.strictEqual(S.format({ min: 100, max: 200, currency: "", period: "WEEK" }), "100 to 200 a week"));
t("no period omitted", () => assert.strictEqual(S.format({ min: 100, max: 200, currency: "USD", period: "" }), "$100 to $200"));
t("format of bad input is empty", () => { assert.strictEqual(S.format(null), ""); assert.strictEqual(S.format({ min: 0, max: 0 }), ""); assert.strictEqual(S.format({ min: 5, max: 2 }), ""); });
t("annualise hour", () => { const a = S.annualise({ min: 20, max: 30, currency: "USD", period: "HOUR" }); assert.strictEqual(a.min, 41600); assert.strictEqual(a.max, 62400); assert.strictEqual(a.period, "YEAR"); assert(a.assumption.includes("40-hour")); });
t("annualise month", () => assert.strictEqual(S.annualise({ min: 3000, max: 4000, currency: "EUR", period: "MONTH" }).max, 48000));
t("annualise week and day", () => { assert.strictEqual(S.annualise({ min: 1000, max: 1000, currency: "USD", period: "WEEK" }).min, 52000); assert.strictEqual(S.annualise({ min: 200, max: 200, currency: "USD", period: "DAY" }).min, 52000); });
t("annualise year unchanged, no assumption", () => { const a = S.annualise({ min: 70000, max: 80000, currency: "USD", period: "YEAR" }); assert.strictEqual(a.min, 70000); assert.strictEqual(a.assumption, ""); });
t("annualise unknown period is null", () => { assert.strictEqual(S.annualise({ min: 70000, max: 80000, currency: "USD", period: "" }), null); assert.strictEqual(S.annualise(undefined), null); });
t("note when none", () => { const n = S.note({}); assert.strictEqual(n, "No pay range is shown in this posting."); assert(!/law|illegal|required/i.test(n)); });
t("note when present", () => assert(S.note({ salary: { min: 90000, max: 120000, currency: "USD", period: "YEAR" } }).includes("$90,000 to $120,000 a year")));
// extract.js salary parsing with a minimal fake DOM
const vm = require("vm"), fs = require("fs");
function extract(baseSalary) {
  const ld = JSON.stringify({ "@type": "JobPosting", title: "X", description: "d", baseSalary });
  const ctx = { location: { href: "https://x.com/j", hostname: "x.com" }, DOMParser: class { parseFromString(s) { return { body: { textContent: s } }; } }, document: { querySelectorAll: () => [{ textContent: ld }], querySelector: () => null, title: "" }, module: { exports: {} } };
  vm.runInNewContext(fs.readFileSync(__dirname + "/../extension/lib/extract.js", "utf8"), ctx); return ctx.module.exports.__jcExtract();
}
t("extract min/max", () => assert.strictEqual(JSON.stringify(extract({ "@type": "MonetaryAmount", currency: "USD", value: { "@type": "QuantitativeValue", minValue: 90000, maxValue: 120000, unitText: "YEAR" } }).salary), JSON.stringify({ min: 90000, max: 120000, currency: "USD", period: "YEAR" })));
t("extract single value hour gbp", () => assert.strictEqual(JSON.stringify(extract({ currency: "gbp", value: { value: "25.50", unitText: "hour" } }).salary), JSON.stringify({ min: 25.5, max: 25.5, currency: "GBP", period: "HOUR" })));
t("extract plain number value", () => assert.strictEqual(extract({ currency: "EUR", value: 50000 }).salary.min, 50000));
t("extract absent", () => assert.strictEqual(extract(undefined).salary, undefined));
t("range flag: very wide range", () => { const f = S.rangeFlag({ salary: { min: 30000, max: 90000, currency: "GBP", period: "YEAR" } }); assert(f.includes("very wide") && f.includes("£30,000 to £90,000")); assert(!/law|illegal|required|scam|fake/i.test(f)); });
t("range flag: exactly double is flagged", () => assert(S.rangeFlag({ salary: { min: 50000, max: 100000, currency: "USD", period: "YEAR" } })));
t("range flag: normal range is quiet", () => assert.strictEqual(S.rangeFlag({ salary: { min: 90000, max: 120000, currency: "USD", period: "YEAR" } }), ""));
t("range flag: single value, none, bad input are quiet", () => { assert.strictEqual(S.rangeFlag({ salary: { min: 5000, max: 5000, currency: "USD", period: "MONTH" } }), ""); assert.strictEqual(S.rangeFlag({}), ""); assert.strictEqual(S.rangeFlag(null), ""); assert.strictEqual(S.rangeFlag({ salary: { min: 0, max: 100 } }), ""); });
console.log("salary:", pass, "passed,", fail, "failed"); process.exit(fail ? 1 : 0);
