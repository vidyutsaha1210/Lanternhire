// Page reading in the daily check must stay fast on hostile pages and still read real ones.
const assert = require("assert"); const T = require("../extension/lib/tracker.js");
let fail = 0; const t = (n, f) => { try { f(); } catch (e) { fail++; console.log("FAIL", n, "-", e.message); } };
const NOW = Date.parse("2026-12-12");
t("live job with schema data", () => assert.strictEqual(T.assess(200, '<html><script type="application/ld+json">{"@type":"JobPosting","title":"x"}</script></html>', NOW), "live"));
t("expired validThrough is gone", () => assert.strictEqual(T.assess(200, '<script type="application/ld+json">{"@type":"JobPosting","validThrough":"2020-01-01"}</script>', NOW), "gone"));
t("filled text is gone", () => assert.strictEqual(T.assess(200, "<html><body><script>var a=1</script><p>This position has been filled.</p></body></html>", NOW), "gone"));
t("plain page is unknown", () => assert.strictEqual(T.assess(200, "<html><body>hello</body></html>", NOW), "unknown"));
const big = (s) => s.repeat(Math.ceil(600000 / s.length)).slice(0, 600000);
["<script ", "<script>", "<style ", "<", "<script type='application/ld+json'>", "<!-- <script", "<a "].forEach((frag) => t("hostile page fast: " + frag, () => { const t0 = Date.now(); T.assess(200, big(frag), NOW); const ms = Date.now() - t0; assert.ok(ms < 500, "took " + ms + " ms"); }));
console.log(fail ? "FAILED" : "all pass"); process.exit(fail ? 1 : 0);
