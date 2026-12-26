// Move the job tracker between devices with an encrypted "sync code". No server, no account: the code is made on this device
// from a passphrase the user picks (PBKDF2 + AES-GCM) and is read on the other device with the same passphrase.
// Shared by the extension and the website, so both always agree. Pure apart from the Web Crypto calls.
(function (root) {
  "use strict";
  const PREFIX = "LH1.", PREFIX2 = "LH2.", MAXPLAIN = 4000000, ITER = 250000, MAXCODE = 2000000, MINPASS = 8, MAXJOBS = 1000;
  const subtle = () => (root.crypto && root.crypto.subtle) || (typeof require === "function" ? require("crypto").webcrypto.subtle : null);
  const rand = (n) => { const a = new Uint8Array(n); (root.crypto || require("crypto").webcrypto).getRandomValues(a); return a; };
  const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64 = (t) => { const s = atob(String(t).replace(/-/g, "+").replace(/_/g, "/")); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const canZip = () => typeof CompressionStream === "function" && typeof DecompressionStream === "function";
  async function pipe(u8, stream, cap) {
    const w = stream.writable.getWriter(); w.write(u8).catch(() => {}); w.close().catch(() => {});
    const r = stream.readable.getReader(), parts = []; let n = 0;
    for (;;) { const x = await r.read(); if (x.done) break; n += x.value.length; if (cap && n > cap) { try { r.cancel(); } catch (e) {} throw new Error("That code is too large."); } parts.push(x.value); }
    const out = new Uint8Array(n); let o = 0; for (const c of parts) { out.set(c, o); o += c.length; } return out;
  }
  const deflate = (u8) => pipe(u8, new CompressionStream("deflate-raw"));
  const inflate = (u8) => pipe(u8, new DecompressionStream("deflate-raw"), MAXPLAIN);
  async function keyFor(pass, salt, usage) {
    const S = subtle(), base = await S.importKey("raw", new TextEncoder().encode(String(pass)), "PBKDF2", false, ["deriveKey"]);
    return S.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, [usage]);
  }
  // data: the tracker store ({jobs, goal}). Returns "LH1.<text>".
  async function makeCode(data, pass) {
    if (typeof pass !== "string" || pass.length < MINPASS) throw new Error("Use a passphrase of at least " + MINPASS + " characters.");
    const salt = rand(16), iv = rand(12), key = await keyFor(pass, salt, "encrypt");
    let plain = new TextEncoder().encode(JSON.stringify({ v: 1, t: data || { jobs: [] } })), pre = PREFIX;
    if (canZip()) { plain = await deflate(plain); pre = PREFIX2; }
    const ct = new Uint8Array(await subtle().encrypt({ name: "AES-GCM", iv }, key, plain));
    const out = new Uint8Array(28 + ct.length); out.set(salt, 0); out.set(iv, 16); out.set(ct, 28);
    return pre + b64(out);
  }
  // Returns the store, or throws an Error with a plain-English message.
  async function readCode(code, pass) {
    const c = String(code || "").replace(/\s+/g, "");
    if (c.length > MAXCODE) throw new Error("That code is too large.");
    const zipped = c.slice(0, 4) === PREFIX2;
    if (c.slice(0, 4) !== PREFIX && !zipped) throw new Error("That is not a Lanternhire sync code. It starts with LH1 or LH2.");
    if (zipped && !canZip()) throw new Error("This browser is too old to read that code. Update it, or make the code on a device with a newer browser.");
    let raw; try { raw = unb64(c.slice(4)); } catch (e) { throw new Error("That code is damaged. Copy it again in full."); }
    if (raw.length < 45) throw new Error("That code is damaged. Copy it again in full.");
    let plain;
    try { plain = await subtle().decrypt({ name: "AES-GCM", iv: raw.subarray(16, 28) }, await keyFor(String(pass || ""), raw.subarray(0, 16), "decrypt"), raw.subarray(28)); }
    catch (e) { throw new Error("The passphrase is wrong, or the code was changed."); }
    let obj; try { if (zipped) plain = await inflate(new Uint8Array(plain)); obj = JSON.parse(new TextDecoder().decode(plain)); } catch (e) { throw new Error("That code could not be read."); }
    if (!obj || obj.v !== 1 || !obj.t || !Array.isArray(obj.t.jobs)) throw new Error("That code is from a newer or different version.");
    return clean(obj.t);
  }
  const STAT = ["saved", "applied", "interview", "offer", "rejected", "closed"];
  const str = (x, n) => String(x == null ? "" : x).slice(0, n);
  const num = (x) => (typeof x === "number" && isFinite(x) ? x : null);
  // Keep only the known fields, so a code can never add anything else to the store.
  function clean(store) {
    const jobs = [];
    for (const j of store.jobs || []) {
      if (!j || typeof j.id !== "string" || !/^[a-z0-9]{1,30}$/.test(j.id) || !j.title || !/^https?:\/\//i.test(String(j.url))) continue;
      const r = { id: j.id, url: str(j.url, 500), title: str(j.title, 200), company: str(j.company, 120), savedAt: num(j.savedAt) || 0, status: STAT.includes(j.status) ? j.status : "saved",
        verdict: str(j.verdict, 60), match: num(j.match), note: str(j.note, 2000), followUp: /^\d{4}-\d{2}-\d{2}$/.test(j.followUp || "") ? j.followUp : null, lastChecked: num(j.lastChecked), liveState: ["live", "gone", "unknown"].includes(j.liveState) ? j.liveState : "unknown" };
      if (j.imported) r.imported = true; // an address from a file is never fetched automatically, on any device
      if (j.noReply === true) r.noReply = true;
      if (num(j.appliedAt)) r.appliedAt = j.appliedAt; if (num(j.updatedAt)) r.updatedAt = j.updatedAt;
      jobs.push(r);
    }
    const out = { jobs: jobs.slice(0, MAXJOBS) };
    if (store.goal && Number.isInteger(store.goal.perWeek) && store.goal.perWeek >= 1 && store.goal.perWeek <= 100) out.goal = { perWeek: store.goal.perWeek };
    return out;
  }
  const stamp = (j) => Math.max(j.updatedAt || 0, j.savedAt || 0);
  // Join two stores: every job from both, and when the same job is in both the more recently edited copy wins.
  // A job removed on one device comes back from the other, so nothing is lost by accident.
  function merge(local, remote) {
    const by = new Map();
    for (const j of ((local && local.jobs) || []).concat((remote && remote.jobs) || [])) { const o = by.get(j.id); if (!o) by.set(j.id, j); else if (stamp(j) > stamp(o)) by.set(j.id, Object.assign({}, o, j)); } // the newer copy wins but keeps fields only this device holds (for example a saved record)
    const jobs = [...by.values()].sort((a, b) => b.savedAt - a.savedAt).slice(0, MAXJOBS);
    const out = { jobs }, goal = (local && local.goal) || (remote && remote.goal);
    if (goal) out.goal = goal;
    return out;
  }
  // Take the other device's list but keep, for jobs both have, the fields only this device holds.
  function overlay(local, remote) { const m = new Map(((local && local.jobs) || []).map((j) => [j.id, j])); return Object.assign({}, local || {}, remote, { jobs: remote.jobs.map((j) => (m.has(j.id) ? Object.assign({}, m.get(j.id), j) : j)) }); }
  const api = { makeCode, readCode, merge, overlay, clean, deflate, inflate, canZip, b64, unb64, MINPASS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_sync = api;
})(typeof self !== "undefined" ? self : globalThis);
