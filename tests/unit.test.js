const assert = require("assert"); const fs = require("fs");
const N = require("../extension/lib/normalize.js"), S = require("../extension/lib/score.js"), A = require("../extension/lib/ats.js"), SP = require("../extension/lib/sponsor.js"), H = require("../extension/lib/history.js");
let pass = 0, fail = 0; const t = (n, f) => Promise.resolve().then(f).then(() => { pass++; }, (e) => { fail++; console.log("FAIL", n, "-", e.message); });
const now = Date.parse("2026-12-04T12:00:00Z"); const ago = (d) => new Date(now - d * 86400000).toISOString();
(async () => {
  // normalize parity with the shared cases once the data agent has written them
  const cf = __dirname + "/normalize_cases.json";
  if (fs.existsSync(cf)) { const cases = JSON.parse(fs.readFileSync(cf)); const list = Array.isArray(cases) ? cases : cases.cases;
    for (const c of list) { const i = c.in, o = c.out; await t("normalize " + i, () => assert.strictEqual(N.normalizeCompany(i), o)); } }
  await t("normalize basics", () => { assert.strictEqual(N.normalizeCompany("The Acme Robotics, Inc."), "acme robotics"); assert.strictEqual(N.normalizeCompany("Nestlé S.A."), "nestle"); assert.strictEqual(N.normalizeCompany("Inc"), ""); });
  await t("fresh + on site = active", () => assert.strictEqual(S.evaluate({ datePosted: ago(5) }, { now, onSite: { status: "found" } }).verdict, "active"));
  await t("expired = stale", () => assert.strictEqual(S.evaluate({ datePosted: ago(10), validThrough: ago(2) }, { now, onSite: { status: "unknown" } }).verdict, "stale"));
  await t("old + not on site = stale", () => assert.strictEqual(S.evaluate({ datePosted: ago(70) }, { now, onSite: { status: "not_found" } }).verdict, "stale"));
  await t("fresh + not on site = look closer", () => assert.strictEqual(S.evaluate({ datePosted: ago(5) }, { now, onSite: { status: "not_found" } }).verdict, "look"));
  await t("61-90 days = look closer", () => assert.strictEqual(S.evaluate({ datePosted: ago(75) }, { now, onSite: { status: "unknown" } }).verdict, "look"));
  await t("nothing known = can't verify", () => assert.strictEqual(S.evaluate({}, { now, onSite: { status: "unknown" } }).verdict, "unclear"));
  await t("future date ignored", () => assert.strictEqual(S.evaluate({ datePosted: ago(-5) }, { now, onSite: { status: "unknown" } }).verdict, "unclear"));
  await t("repost adds caution", () => assert.strictEqual(S.evaluate({ datePosted: ago(5) }, { now, onSite: { status: "found" }, repost: { count: 3 } }).verdict, "look"));
  await t("every verdict has a plain reason", () => { const r = S.evaluate({ datePosted: ago(5) }, { now, onSite: { status: "found" } }); assert(r.signals.length >= 2 && r.note.includes("not proof")); });
  await t("title similarity", () => { assert(A.titleSimilarity("Senior Software Engineer", "Software Engineer, Senior") >= 0.99); assert(A.titleSimilarity("Software Engineer", "Account Executive") < 0.2); });
  await t("board from url", () => { assert.deepStrictEqual(A.boardFromUrl("https://boards.greenhouse.io/stripe/jobs/1"), { kind: "greenhouse", slug: "stripe" }); assert.strictEqual(A.boardFromUrl("https://example.com/careers/1"), null); });
  const mk = (map) => async (u) => { for (const k of Object.keys(map)) if (u.includes(k)) return { ok: true, json: async () => map[k] }; return { ok: false }; };
  await t("ats found via guessed slug", async () => { const r = await A.checkOnSite({ url: "https://x.com/j", company: "Acme Robotics, Inc.", title: "Data Engineer" }, mk({ "boards/acmerobotics/": { jobs: [{ title: "Data Engineer" }] } })); assert.strictEqual(r.status, "found"); });
  await t("ats not found when board exists without the job", async () => { const r = await A.checkOnSite({ url: "https://x.com/j", company: "Acme", title: "Data Engineer" }, mk({ "boards/acme/": { jobs: [{ title: "Sales Lead" }] } })); assert.strictEqual(r.status, "not_found"); assert.strictEqual(r.certain, false); });
  await t("ats unknown when no board", async () => { const r = await A.checkOnSite({ url: "https://x.com/j", company: "Zed Co", title: "T" }, mk({})); assert.strictEqual(r.status, "unknown"); });
  await t("ats network failure is unknown, not not_found", async () => { const r = await A.checkOnSite({ url: "https://x.com/j", company: "Zed", title: "T" }, async () => { throw new Error("net"); }); assert.strictEqual(r.status, "unknown"); });
  await t("ats on-board url is certain", async () => { const r = await A.checkOnSite({ url: "https://jobs.lever.co/acme/123", company: "Acme", title: "Data Engineer" }, mk({ "postings/acme": [{ text: "Sales Lead" }] })); assert.strictEqual(r.status, "not_found"); assert.strictEqual(r.certain, true); });
  await t("sponsor listed / not listed / no data", () => { const l = { us: { "acme robotics": { n: 4 } }, uk: null, ca: {} }; const r = SP.lookup("Acme Robotics Inc", "US", l); assert.strictEqual(r.results.length, 1); assert.strictEqual(r.results[0].status, "listed"); const all = SP.lookup("Acme Robotics Inc", "", l); assert.deepStrictEqual(all.results.map((x) => x.status), ["listed", "no_data", "not_listed"]); });
  await t("sponsor never partial-matches", () => assert.strictEqual(SP.lookup("Acme", "US", { us: { "acme robotics": { n: 1 } } }).results[0].status, "not_listed"));
  await t("history repost counting", () => { let s = {}; const job = { company: "Acme", title: "Data Engineer" }; let r = H.record(s, Object.assign({ identifier: "1" }, job), now); assert.strictEqual(r.repost.count, 0); r = H.record(s, Object.assign({ identifier: "2" }, job), now + 20 * 86400000); assert.strictEqual(r.repost.count, 2); r = H.record(s, Object.assign({ identifier: "2" }, job), now + 21 * 86400000); assert.strictEqual(r.repost.count, 2); });
  await t("history same id twice is not a repost", () => { const s = {}; const j = { company: "A", title: "T", identifier: "9" }; H.record(s, j, now); assert.strictEqual(H.record(s, j, now + 40 * 86400000).repost.count, 0); });
  console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
