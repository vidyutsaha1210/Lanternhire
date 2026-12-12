const assert = require("assert"); const E = require("../extension/lib/evidence.js"), T = require("../extension/lib/tracker.js"), W = require("../extension/lib/watchrun.js");
let pass = 0, fail = 0; const t = (n, f) => Promise.resolve().then(f).then(() => pass++, (e) => { fail++; console.log("FAIL", n, "-", e.message); });
const NOW = Date.UTC(2026, 11, 11);
const listed = { country: "uk", status: "listed" }, notl = { country: "dk", status: "not_listed" }, nod = { country: "us", status: "no_data" };
const ev = () => E.snapshot({ now: NOW, verdict: "Looks active", posted: "2026-12-01", appVersion: "1.3.0", sponsorResults: [listed, notl, nod], listDates: { uk: "2026-12-11", dk: "2026-12-11" }, pack: { country: "pl", updated: "2026-12-04", checked: null, review: false } });
(async () => {
await t("snapshot keeps only loaded lists", () => { const e = ev(); assert.deepStrictEqual(Object.keys(e.sponsor).sort(), ["dk", "uk"]); assert.strictEqual(e.sponsor.uk.s, "listed"); assert.strictEqual(e.day, "2026-12-11"); });
await t("no change gives no lines", () => assert.deepStrictEqual(E.changes(ev(), { sponsor: E.sponsorStates([listed, notl], {}), pack: { country: "pl", updated: "2026-12-04", review: false } }), []));
await t("company removed from list is reported plainly", () => { const c = E.changes(ev(), { sponsor: E.sponsorStates([{ country: "uk", status: "not_listed" }], {}) }); assert.strictEqual(c.length, 1); assert.ok(/United Kingdom/.test(c[0]) && /not found on the current list/.test(c[0])); });
await t("company added is reported", () => { const c = E.changes(ev(), { sponsor: E.sponsorStates([{ country: "dk", status: "listed" }], {}) }); assert.ok(/Denmark/.test(c[0]) && /is now/.test(c[0])); });
await t("pack update and review flag reported", () => { const c = E.changes(ev(), { sponsor: {}, pack: { country: "pl", updated: "2026-12-20", review: true } }); assert.strictEqual(c.length, 2); });
await t("older pack date is not a change", () => assert.deepStrictEqual(E.changes(ev(), { sponsor: {}, pack: { country: "pl", updated: "2026-11-01" } }), []));
await t("accept makes the new state the baseline", () => { const cur = { sponsor: E.sponsorStates([{ country: "uk", status: "not_listed" }], {}), pack: { country: "pl", updated: "2026-12-20", review: false } }; const e2 = E.accept(ev(), cur); assert.deepStrictEqual(E.changes(e2, cur), []); });
await t("record text states date and is not proof", () => { const x = E.toText({ title: "Dev", company: "Acme", url: "https://a.b/c" }, ev()); assert.ok(/Saved on: 2026-12-11/.test(x) && /not proof/.test(x) && /United Kingdom: found/.test(x)); });
await t("setEvidence stores and clears; save keeps its fixed keys", () => { let s = T.save(T.empty(), { title: "Dev", company: "Acme Ltd", url: "https://a.b/1" }, "ok", NOW); const id = s.jobs[0].id; s = T.setEvidence(s, id, ev()); assert.ok(s.jobs[0].evidence); assert.ok(!/evidence/.test(T.toCsv(s))); s = T.setEvidence(s, id, null); assert.ok(!("evidence" in s.jobs[0])); });
await t("watch run finds a company that left the list", async () => {
  let s = T.save(T.empty(), { title: "Dev", company: "Acme Ltd", url: "https://a.b/1" }, "ok", NOW); const id = s.jobs[0].id; s = T.setEvidence(s, id, E.snapshot({ now: NOW, sponsorResults: [{ country: "uk", status: "listed" }], listDates: {} }));
  const files = { "data/sponsors_uk.json": { zzz: { n: 1 } }, "packs/countries/index.json": { countries: [] } };
  const r = await W.run(s, async (p) => files[p] || null); assert.strictEqual(Object.keys(r).length, 1); assert.ok(/no longer|not found on the current list/.test(r[id].lines[0]));
  files["data/sponsors_uk.json"] = { acme: { n: 1 } }; assert.deepStrictEqual(await W.run(s, async (p) => files[p] || null), {}); });
await t("watch run ignores closed jobs and jobs without a record", async () => { let s = T.save(T.empty(), { title: "Dev", company: "Acme", url: "https://a.b/1" }, "ok", NOW); assert.deepStrictEqual(await W.run(s, async () => null), {}); });
console.log("evidence tests: pass=" + pass + " fail=" + fail); process.exit(fail ? 1 : 0);
})();
