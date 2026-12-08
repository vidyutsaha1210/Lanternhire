const assert = require("assert"), fs = require("fs"), path = require("path");
const P = require("../extension/lib/permit.js");
const dir = path.join(__dirname, "../extension/packs/countries");
const idx = JSON.parse(fs.readFileSync(path.join(dir, "index.json")));
const opts = P.countryOptions(idx); assert(opts.length >= 5);
assert(opts.every((o, i) => i === 0 || opts[i - 1].name.localeCompare(o.name) <= 0));
let n = 0;
for (const o of opts) {
  const pack = JSON.parse(fs.readFileSync(path.join(dir, o.code + ".json")));
  const r = P.find(pack, "work");
  assert.strictEqual(r.routes.length, pack.routes.length, o.code);
  assert(/not legal advice/i.test(r.disclaimer)); assert(r.lastVerified);
  r.routes.forEach(x => { assert(x.title && x.processing.text && x.lastVerified); n++; });
  // employer routes never ranked after self-sponsored direct-permit routes
  const d = r.routes.filter(x => x.directWorkPermit); let seenSelf = false;
  d.forEach(x => { if (x.type === "self") seenSelf = true; else if (x.type === "employer") assert(!seenSelf, o.code + " order"); });
  r.routes.forEach((x, i) => { if (!x.directWorkPermit) assert(r.routes.slice(i).every(y => !y.directWorkPermit), o.code + " nonpermit last"); });
}
const uk = P.find(JSON.parse(fs.readFileSync(path.join(dir, "uk.json"))), "work");
assert.strictEqual(uk.routes[0].type, "employer");
assert.deepStrictEqual(P.find(JSON.parse(fs.readFileSync(path.join(dir, "uk.json"))), "study").routes, []);
assert.strictEqual(P.find(null).routes.length, 0);
assert.strictEqual(P.safeUrl("javascript:alert(1)"), ""); assert.strictEqual(P.safeUrl("https://x.gov"), "https://x.gov");
console.log("permit: all passed (" + n + " routes checked)");
