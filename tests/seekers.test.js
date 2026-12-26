const test = require("node:test"), assert = require("assert");
const A = require("../extension/lib/alerts.js"), N = require("../extension/lib/nosponsor.js"), S = require("../extension/lib/msgcheck.js"), R = require("../extension/lib/roles.js");
const host = (l) => new URL(A.links({ keywords: "a", location: l }).find((b) => b.id === "indeed").url).host;
test("a city on its own opens that country's job site", () => { [["Leeds", "uk"], ["Kuala Lumpur", "malaysia"], ["Riyadh", "sa"], ["Auckland", "nz"], ["Lyon", "fr"], ["Nagpur", "in"]].forEach(([c, h]) => assert.strictEqual(host(c), h + ".indeed.com", c)); assert.strictEqual(host("Birmingham, AL"), "www.indeed.com"); });
test("citizens-only and no-transfer wording", () => {
  ["No H1B transfers.", "No H-1B candidates.", "US citizens and green card holders only.", "Must be a U.S. Citizen or Permanent Resident.", "Only Saudi nationals may apply.", "Singaporeans and PRs only."].forEach((d) => assert.strictEqual(N.check({ description: d }).status, "no", d));
  assert.strictEqual(N.check({ description: "You must have full working rights in Australia." }).status, "auth");
  ["We sponsor H-1B transfers.", "We are an equal opportunity employer regardless of citizenship.", "Our US office is open on weekdays only."].forEach((d) => assert.notStrictEqual(N.check({ description: d }).status, "no", d));
});
test("money and code requests in messages", () => {
  ["A refundable security deposit of ₹4,999 is needed for your laptop.", "Send your Aadhaar, PAN and OTP to complete verification.", "Earn $300-800 per day, part time. Reply YES.", "Text INTERESTED on WhatsApp.", "Pay the service charge and we arrange your B2 certificate.", "Send Rs 1,50,000 for your certificate of sponsorship."].forEach((m) => assert(S.check(m).signs.length, m));
  ["Please reply yes to confirm your interview on Tuesday.", "You will collect security deposits from tenants.", "The company pays your visa fee."].forEach((m) => assert.deepStrictEqual(S.check(m).signs, [], m));
});
test("job titles from the trial seekers", () => {
  const t = (x) => R.suggest(x, { now: 2026 }).map((r) => r.title);
  assert(!t("Accounts Intern\nAcme 2025 - 2026\nAccounting").includes("Graduate Accounts"));
  assert(!t("Operations lead. Wrote test cases for a reconciliation system.").includes("QA Lead"));
});
