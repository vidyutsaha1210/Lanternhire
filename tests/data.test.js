const assert = require("assert"); const D = require("../extension/lib/data.js");
let pass = 0, fail = 0; const t = (n, f) => { try { f(); pass++; } catch (e) { fail++; console.log("FAIL", n, "-", e.message); } };
const f = (sha, bytes) => ({ sha, bytes: bytes || 100 });
t("only listed file names are allowed", () => { ["data/sponsors_uk.json", "data/list-dates.json", "packs/countries/pl.json", "packs/countries/index.json"].forEach((k) => assert.ok(D.allowed(k), k)); ["background.js", "../manifest.json", "data/sponsors_uk.json/../../x", "packs/countries/../../x.json", "data/other.json", "lib/data.js", ""].forEach((k) => assert.ok(!D.allowed(k), k)); });
t("plan: only differing files, only allowed names, sane sha and size", () => {
  const remote = { "data/sponsors_uk.json": f("aaaaaaaaaaaaaaaa"), "data/sponsors_us.json": f("bbbbbbbbbbbbbbbb"), "manifest.json": f("cccccccccccccccc"), "data/sponsors_ie.json": f("zz"), "data/sponsors_ca.json": f("dddddddddddddddd", 99999999999) };
  assert.deepStrictEqual(D.plan(remote, { "data/sponsors_uk.json": "aaaaaaaaaaaaaaaa", "data/sponsors_us.json": "0000000000000000" }), ["data/sponsors_us.json"]); });
t("plan: nothing to do for bad input", () => { assert.deepStrictEqual(D.plan(null, {}), []); assert.deepStrictEqual(D.plan("x", {}), []); });
t("valid: sponsor list shape", () => { assert.ok(D.valid("data/sponsors_uk.json", { acme: { n: 1 } })); assert.ok(!D.valid("data/sponsors_uk.json", {})); assert.ok(!D.valid("data/sponsors_uk.json", [1, 2])); assert.ok(!D.valid("data/sponsors_uk.json", { acme: "x" })); assert.ok(!D.valid("data/sponsors_uk.json", null)); });
t("valid: country pack and index", () => { assert.ok(D.valid("packs/countries/pl.json", { country: "PL", name: "Poland", routes: [] })); assert.ok(!D.valid("packs/countries/pl.json", { country: "PL" })); assert.ok(D.valid("packs/countries/index.json", { countries: [{ code: "pl", name: "Poland" }] })); assert.ok(!D.valid("packs/countries/index.json", { countries: [{ code: "../x", name: "y" }] })); });
t("valid: list dates", () => { assert.ok(D.valid("data/list-dates.json", { "sponsors_uk.json": { date: "2026-12-11" } })); assert.ok(!D.valid("data/list-dates.json", { a: "x" })); });
console.log("data tests: pass=" + pass + " fail=" + fail); process.exit(fail ? 1 : 0);
