const assert = require("assert"); const SP = require("../extension/lib/sponsor.js");
let f = 0; const t = (n, fn) => { try { fn(); console.log("ok  ", n); } catch (e) { f++; console.log("FAIL", n, e.message); } };
const L = { us: { acme: { n: 2 }, "marks spencer": { n: 1 } }, uk: { "acme india": { n: 1 } }, ca: null };
t("exact", () => { const r = SP.lookup("Acme Inc", "US", L).results[0]; assert.strictEqual(r.status, "listed"); assert.strictEqual(r.matchType, "exact"); });
t("subsidiary variant", () => { const r = SP.lookup("Acme India Pvt Ltd", "US", L).results[0]; assert.strictEqual(r.status, "listed"); assert.strictEqual(r.matchType, "variant"); assert.strictEqual(r.matchedKey, "acme"); });
t("exact preferred over variant", () => { const r = SP.lookup("Acme India Pvt Ltd", "UK", L).results[0]; assert.strictEqual(r.matchType, "exact"); });
t("and/&/The", () => { assert.strictEqual(SP.lookup("The Marks and Spencer plc", "US", L).results[0].status, "listed"); });
t("no partial", () => { assert.strictEqual(SP.lookup("Acme Robotics", "US", L).results[0].status, "not_listed"); });
t("geo-only name not emptied", () => { assert.deepStrictEqual(SP.nameVariants("India"), ["india"]); });
t("nl optional/skipped, null = no_data", () => { assert.strictEqual(SP.lookup("x", "", L).results.length, 3); assert.strictEqual(SP.lookup("x", "NL", Object.assign({ nl: null }, L)).results[0].status, "no_data"); assert.strictEqual(SP.countryKey("The Netherlands"), "nl"); });
t("nl listed", () => assert.strictEqual(SP.lookup("Philips N.V.", "Netherlands", { nl: { philips: { n: 1 } } }).results[0].status, "listed"));
t("proto key safe", () => assert.strictEqual(SP.lookup("constructor", "US", { us: {} }).results[0].status, "not_listed"));
t("report mail", () => { const u = SP.reportWrongMatchMailto({ company: "Acme & Co", results: SP.lookup("Acme India", "US", L).results }); assert.ok(u.startsWith("mailto:" + SP.REPORT_EMAIL + "?")); const q = new URL(u).searchParams; assert.ok(q.get("subject").includes("Acme & Co")); assert.ok(q.get("body").includes("us (variant: acme)")); assert.ok(!u.includes("github.com")); assert.strictEqual(SP.reportWrongMatchUrl, undefined); });

t("fi dk ie keys and optional skip", () => { assert.strictEqual(SP.countryKey("Finland"), "fi"); assert.strictEqual(SP.countryKey("DK"), "dk"); assert.strictEqual(SP.countryKey("Ireland"), "ie"); assert.strictEqual(SP.lookup("x", "", L).results.length, 3);
  assert.strictEqual(SP.lookup("Nokia Oyj", "Finland", { fi: { nokia: { n: 2, routes: ["Certified employer"] } } }).results[0].status, "listed");
  assert.strictEqual(SP.lookup("3Shape A/S", "Denmark", { dk: { "3shape": { n: 1 } } }).results[0].status, "listed");
  assert.strictEqual(SP.lookup("Google Ireland Ltd", "Ireland", { ie: { google: { n: 1 } } }).results[0].status, "listed"); });
console.log(f ? f + " failed" : "all passed"); process.exit(f ? 1 : 0);
