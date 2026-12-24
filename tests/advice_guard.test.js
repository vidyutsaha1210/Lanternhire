// The advice must never read better than the job checks allow.
const A = require("../extension/lib/advice.js"), N = require("../extension/lib/nosponsor.js"), assert = require("assert");
const RANK = { skip: 0, think: 1, tailor: 2, apply: 3 };
const fit = { level: "strong", notes: [] };
const hit = (extra) => ({ countryKnown: true, results: [Object.assign({ status: "listed" }, extra)] });
const act = (o) => A.decide(Object.assign({ job: { verdict: "active" }, fit, hasResume: true }, o)).action;
const CAP = { active: 3, listed: 2, recent: 2, unclear: 2, look: 1, stale: 0 };
for (const [verdict, top] of Object.entries(CAP)) for (const sponsor of [null, hit()]) assert(RANK[act({ job: { verdict }, needsSponsorship: !!sponsor, sponsor })] <= top, verdict);
assert.strictEqual(act({ scam: { level: "several" } }), "skip");
assert.strictEqual(act({ scam: { level: "some" } }), "think");
assert.strictEqual(act({ scam: { level: "none" } }), "apply");
const partial = { level: "possible", notes: [] };
const withSponsor = (sponsor) => act({ job: { verdict: "listed" }, fit: partial, needsSponsorship: true, sponsor });
const bare = withSponsor(null);
assert.strictEqual(withSponsor(Object.assign(hit(), { countryKnown: false })), bare, "unknown country");
assert.strictEqual(withSponsor(hit({ matchType: "variant" })), bare, "similar name");
const status = (d) => N.check({ description: d }).status;
["We are not able to sponsor visas for this role.", "We do not currently sponsor visas.", "We are not in a position to offer visa sponsorship.", "Visa sponsorship: No", "We cannot support relocation and visa costs.",
  "This role is not eligible for visa sponsorship.", "We will not be able to provide sponsorship.", "Sponsorship is not currently available.", "Applicants must not require sponsorship now or in the future.", "We can\u2019t sponsor visas."].forEach((t) => assert.strictEqual(status(t), "no", t));
assert.strictEqual(status("Is visa sponsorship available? Unfortunately it is not."), "unclear");
["Visa sponsorship is available.", "We can sponsor work visas for the right person.", "Relocation and visa support is provided."].forEach((t) => assert.strictEqual(status(t), "yes", t));
["We do not discriminate based on visa status.", "You don't need to worry about visas, we handle that.", "We are not only a sponsor of local events."].forEach((t) => assert.notStrictEqual(status(t), "no", t));
console.log("advice guard tests passed");
