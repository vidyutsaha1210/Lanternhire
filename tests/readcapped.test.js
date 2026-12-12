// readCapped (background.js) stops reading a huge response; extracted from the source text so no browser is needed.
const assert = require("assert"), fs = require("fs");
const src = fs.readFileSync(__dirname + "/../extension/background.js", "utf8"); const m = /async function readCapped[\s\S]*?\n}\n/.exec(src); assert.ok(m, "readCapped not found");
const readCapped = new Function("TextDecoder", m[0] + "; return readCapped;")(TextDecoder);
let fail = 0; const t = async (n, f) => { try { await f(); } catch (e) { fail++; console.log("FAIL", n, "-", e.message); } };
(async () => {
  await t("endless stream is cut off and cancelled", async () => { let sent = 0, cancelled = false; const r = { body: { getReader: () => ({ read: async () => { sent += 100000; return { done: false, value: new Uint8Array(100000).fill(97) }; }, cancel: async () => { cancelled = true; } }) } }; const out = await readCapped(r, 600000); assert.strictEqual(out.length, 600000); assert.ok(cancelled); assert.ok(sent <= 700000, "read too much: " + sent); });
  await t("short response is returned whole", async () => { const chunks = [new TextEncoder().encode("hello "), new TextEncoder().encode("world")]; let i = 0; const r = { body: { getReader: () => ({ read: async () => (i < 2 ? { done: false, value: chunks[i++] } : { done: true }), cancel: async () => {} }) } }; assert.strictEqual(await readCapped(r, 600000), "hello world"); });
  await t("falls back to text() without a stream", async () => { assert.strictEqual(await readCapped({ text: async () => "abcdef" }, 3), "abc"); });
  console.log(fail ? "FAILED" : "all pass"); process.exit(fail ? 1 : 0);
})();
