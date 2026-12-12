// Signature checks for live data updates: only a manifest signed by the built-in key is trusted.
const assert = require("assert"), crypto = require("crypto"), D = require("../extension/lib/data.js");
const { subtle } = crypto.webcrypto;
let pass = 0, fail = 0; const t = async (n, f) => { try { await f(); pass++; } catch (e) { fail++; console.log("FAIL", n, "-", e.message); } };
const enc = (s) => new TextEncoder().encode(s);
(async () => {
  const kp = await subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await subtle.exportKey("jwk", kp.publicKey); const other = await subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const sign = async (bytes, key) => Buffer.from(await subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key || kp.privateKey, bytes)).toString("base64");
  const man = enc(JSON.stringify({ v: 1, t: 1, files: {} }));
  const sig = await sign(man);
  await t("a correct signature verifies", async () => assert.strictEqual(await D.verifySig(man, sig, jwk), true));
  await t("a changed manifest is rejected", async () => assert.strictEqual(await D.verifySig(enc(JSON.stringify({ v: 1, t: 2, files: {} })), sig, jwk), false));
  await t("a signature from another key is rejected", async () => assert.strictEqual(await D.verifySig(man, await sign(man, other.privateKey), jwk), false));
  await t("garbage, empty and wrong-length signatures are rejected", async () => { for (const s of ["", "not base64 !!", "AAAA", Buffer.alloc(63).toString("base64"), Buffer.alloc(65).toString("base64"), null, undefined]) assert.strictEqual(await D.verifySig(man, s, jwk), false, String(s)); });
  await t("the built-in key is a valid P-256 key", async () => { assert.strictEqual(D.PUBKEY.kty, "EC"); assert.strictEqual(D.PUBKEY.crv, "P-256"); assert.strictEqual(await D.verifySig(man, sig), false); });
  await t("sha256hex matches a known value", async () => assert.strictEqual(await D.sha256hex(enc("abc")), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"));
  console.log("data signature tests: pass=" + pass + " fail=" + fail); process.exit(fail ? 1 : 0);
})();
