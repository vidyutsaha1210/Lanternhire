const test = require("node:test"); const assert = require("node:assert");
const c = require("../extension/lib/countries.js");
const cases = [["Foster City, CA", "US"], ["Houston, TX", "US"], ["Warsaw, Mazowieckie, Poland", "PL"], ["Toronto, ON", "CA"], ["Berlin, Germany", "DE"], ["Chicago, IL 60601", "US"], ["Remote - United Kingdom", "GB"], ["Dublin, Ireland", "IE"],
  ["London, UK; Ontario, CAN", null], ["Remote - EMEA", null], ["", null], ["San Francisco Bay Area or Remote", null], ["Indiana", null]];
for (const [t, w] of cases) test("fromLocation " + JSON.stringify(t), () => assert.strictEqual(c.fromLocation(t), w));
test("fromLocation is bounded", () => { const t0 = Date.now(); c.fromLocation("a, ".repeat(100000)); assert.ok(Date.now() - t0 < 200); });
