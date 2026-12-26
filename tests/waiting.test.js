const assert = require("assert"), N = require("../extension/lib/nudges.js"), T = require("../extension/lib/tracker.js"), S = require("../extension/lib/sync.js");
const DAY = 86400000, now = Date.UTC(2026, 11, 26); let pass = 0, fail = 0;
const t = async (n, f) => { try { await f(); pass++; console.log("PASS " + n); } catch (e) { fail++; console.log("FAIL " + n + " " + e.message); } };
const j = (d, o) => Object.assign({ id: "a", url: "https://example.com/a", title: "x", status: "applied", savedAt: now - d * DAY, appliedAt: now - d * DAY }, o);
(async () => {
  await t("stages at 14 and 30 days", () => assert.deepStrictEqual([0, 13, 14, 29, 30].map((d) => N.waiting(j(d), now).stage), ["early", "early", "follow", "follow", "long"]));
  await t("editing a note does not reset the wait", () => assert.strictEqual(N.waiting(j(20, { updatedAt: now }), now).days, 20));
  await t("close as no reply still counts as unanswered; reopening clears it", () => {
    let s = T.closeNoReply({ jobs: [j(40)] }, "a", now); assert.strictEqual(s.jobs[0].status, "closed"); assert.deepStrictEqual(N.replyCount(s), { replied: 0, total: 1 });
    s = T.setStatus(s, "a", "interview", now); assert.ok(!s.jobs[0].noReply); assert.deepStrictEqual(N.replyCount(s), { replied: 1, total: 1 });
  });
  await t("only an applied job can be closed this way", () => assert.strictEqual(T.closeNoReply({ jobs: [j(40, { status: "saved" })] }, "a", now).jobs[0].status, "saved"));
  await t("the mark survives a sync code", async () => { const s = T.closeNoReply({ jobs: [j(40)] }, "a", now), r = await S.readCode(await S.makeCode(s, "a long passphrase"), "a long passphrase"); assert.strictEqual(r.jobs[0].noReply, true); });
  console.log(`${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0);
})();
