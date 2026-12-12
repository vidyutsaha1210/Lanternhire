// A DOCX that unpacks to far more than a resume could be is refused before it is opened; a job page cannot fill storage with one long id.
const assert = require("assert"), fs = require("fs");
global.self = {}; require("../extension/lib/filetext.js"); const F = global.self.JC_filetext;
const H = require("../extension/lib/history.js");
let fail = 0; const t = async (n, f) => { try { await f(); } catch (e) { fail++; console.log("FAIL", n, e.message); } };
const ab = (p) => { const b = fs.readFileSync(__dirname + "/fixtures/" + p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
(async () => {
await t("a normal resume docx is accepted", async () => assert.strictEqual(await F.zipSafe(ab("resume.docx")), true));
await t("a docx written by python-docx is accepted", async () => assert.strictEqual(await F.zipSafe(ab("writer_pythondocx.docx")), true));
await t("a docx written by LibreOffice is accepted", async () => assert.strictEqual(await F.zipSafe(ab("writer_libreoffice.docx")), true));
await t("an 80 MB bomb in 80 KB is refused", async () => assert.strictEqual(await F.zipSafe(ab("bomb.docx")), false));
await t("a bomb that lies about its sizes is refused", async () => assert.strictEqual(await F.zipSafe(ab("bomb_lying.docx")), false));
await t("a bomb that states zero entries is refused", async () => assert.strictEqual(await F.zipSafe(ab("bomb_count0.docx")), false));
await t("bytes after the end record are refused", async () => assert.strictEqual(await F.zipSafe(ab("zip_trailing.docx")), false));
await t("bytes in front of the first entry are refused", async () => assert.strictEqual(await F.zipSafe(ab("zip_prefix.docx")), false));
await t("not a zip is refused", async () => assert.strictEqual(await F.zipSafe(new TextEncoder().encode("hello world, not a zip file at all").buffer), false));
await t("history keeps every record small", () => {
  let st = {}; const big = "x".repeat(5000000);
  st = H.record(st, { company: "Acme Ltd", title: "Engineer", identifier: big }, 1).store;
  assert.ok(JSON.stringify(st).length < 2000);
  for (let i = 0; i < 60; i++) st = H.record(st, { company: "Acme Ltd", title: "Engineer", identifier: "id" + i }, 1 + i * 1000).store;
  assert.ok(Object.values(st)[0].length <= 20);
  const r = H.record({}, { company: "Acme Ltd", title: "y".repeat(100000), identifier: "a" }, 1); assert.ok(JSON.stringify(r.store).length < 2000);
});
console.log(fail ? "FAILED" : "all pass"); process.exit(fail ? 1 : 0);
})();
