const A = require("../extension/lib/advice.js"); const assert = require("assert");
const base = { job: { verdict: "active" }, hasResume: true };
assert.strictEqual(A.decide({ ...base, fit: { level: "weak", notes: [] } }).action, "think");
assert.strictEqual(A.decide({ ...base, fit: { level: "possible", notes: [] } }).action, "tailor");
assert.strictEqual(A.decide({ ...base, fit: { level: "strong", notes: [] } }).action, "apply");
assert.strictEqual(A.decide({ job: { verdict: "active" }, hasResume: false, fit: { level: "unknown" } }).action, "tailor");
console.log("advice weak-fit test passed");
