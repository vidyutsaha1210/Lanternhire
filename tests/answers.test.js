const assert = require("assert"); const A = require("../extension/lib/answers.js"); const Q = require("../extension/lib/quickcopy.js");
let f = 0; const t = async (n, fn) => { try { await fn(); console.log("ok  ", n); } catch (e) { f++; console.log("FAIL", n, e.message); } };
(async () => {
  await t("keywords parsed, lowercased, short ones dropped", () => assert.deepStrictEqual(A.parseKeywords("Notice Period, ab, salary ;notice period"), ["notice period", "salary"]));
  await t("answer needs a title and text", () => { assert.deepStrictEqual(A.clean([{ title: "x" }, { text: "y" }, null, "z"]), []); assert.strictEqual(A.clean([{ title: "Notice", text: "Two weeks", match: "notice" }]).length, 1); });
  await t("limits", () => { const big = Array.from({ length: 60 }, (_, i) => ({ id: "i" + i, title: "t" + i, text: "x".repeat(5000), match: "alpha,beta,gamma,delta,epsilon,zeta,eta,theta,iota,kappa" })); const c = A.clean(big); assert.strictEqual(c.length, A.MAX); assert.strictEqual(c[0].text.length, 2000); assert.strictEqual(c[0].match.length, 8); });
  await t("control characters dropped", () => assert.strictEqual(A.clean([{ title: "a\u0000b", text: "hi\u0007 there" }])[0].text, "hi there"));
  await t("upsert adds, edits by id, remove deletes", () => { let l = A.upsert([], { title: "Notice", text: "2 weeks", match: "notice" }); assert.strictEqual(l.length, 1); const id = l[0].id; l = A.upsert(l, { id, title: "Notice", text: "1 month", match: "notice" }); assert.strictEqual(l.length, 1); assert.strictEqual(l[0].text, "1 month"); assert.strictEqual(A.remove(l, id).length, 0); });
  await t("store round trip", async () => { const s = A.createStore(Q.memoryStorage()); assert.deepStrictEqual(await s.load(), []); await s.save([{ id: "a", title: "T", text: "X", match: "why us" }]); assert.strictEqual((await s.load())[0].text, "X"); });
  console.log(f ? f + " failed" : "all passed"); process.exit(f ? 1 : 0);
})();
