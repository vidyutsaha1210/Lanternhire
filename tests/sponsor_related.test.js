// related-name hint (not a match)
(function () {
  const S = require("../extension/lib/sponsor.js"); const assert = require("assert");
  const lists = { us: { "amazon web services": { n: 5, last_year: 2026 }, "amazon services": { n: 2, last_year: 2026 }, "applebee": { n: 1, last_year: 2026 } }, uk: null, ca: null };
  const r = S.lookup("Amazon", "US", lists).results[0];
  assert.strictEqual(r.status, "not_listed"); assert.deepStrictEqual(r.related.sort(), ["amazon services", "amazon web services"]);
  assert.strictEqual(S.lookup("App", "US", lists).results[0].related.length, 0, "short names give no hints");
  assert.strictEqual(S.lookup("Apple", "US", lists).results[0].related.length, 0, "no prefix without a word boundary");
  console.log("related-name hint ok");
})();
