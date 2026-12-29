// Reference data (sponsor lists, country information) with live updates.
// Reads a newer copy saved on this device when there is one, otherwise the copy shipped inside the extension.
// Updates are plain static JSON files downloaded from the Lanternhire website. Nothing about you is sent. The files are only ever parsed as data.
(function (root) {
  const BASE = "https://getlanternhire.com/d/";
  const ALLOWED = [/^data\/sponsors_[a-z]{2}\.json$/, /^data\/list-dates\.json$/, /^packs\/countries\/(index|[a-z]{2})\.json$/, /^packs\/pay\.json$/];
  const MAX_BYTES = 25 * 1024 * 1024, MAX_FILES = 80, MAX_AGE_S = 90 * 86400;
  // Public half of the key that signs every update. The private half never leaves the site's build.
  // Downloaded data is used only when manifest.json carries a valid signature from this key.
  const PUBKEY = {"kty":"EC","crv":"P-256","x":"m4Cod1ZtSqViP8Gj6PhHr_HEk49UtAdcxqQR2ZicFBQ","y":"X5EIapOvxT7n4YAsnd2J4HfBfkkZxickZuVXuwyiqEM"};
  const subtle = () => (root.crypto && root.crypto.subtle) || (typeof require !== "undefined" ? require("crypto").webcrypto.subtle : null);
  function b64bytes(s) { const t = String(s || "").trim().replace(/-/g, "+").replace(/_/g, "/"); if (!/^[A-Za-z0-9+/]+={0,2}$/.test(t)) return null; const bin = typeof atob === "function" ? atob(t) : Buffer.from(t, "base64").toString("binary"); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  // True only for a correct ECDSA P-256 / SHA-256 signature (raw 64-byte r||s, base64) over exactly these bytes.
  async function verifySig(bytes, sigB64, jwk) {
    try {
      const sig = b64bytes(sigB64); if (!sig || sig.length !== 64) return false;
      const key = await subtle().importKey("jwk", jwk || PUBKEY, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      return await subtle().verify({ name: "ECDSA", hash: "SHA-256" }, key, sig, bytes);
    } catch (e) { return false; }
  }
  async function sha256hex(bytes) { const d = new Uint8Array(await subtle().digest("SHA-256", bytes)); return Array.prototype.map.call(d, (b) => b.toString(16).padStart(2, "0")).join(""); }
  const allowed = (k) => typeof k === "string" && ALLOWED.some((r) => r.test(k));
  // Is a downloaded file the right shape for its name? Anything else is thrown away.
  function valid(key, json) {
    if (!json || typeof json !== "object" || Array.isArray(json) && !/index/.test(key)) return false;
    if (/^data\/sponsors_/.test(key)) { const ks = Object.keys(json); if (!ks.length || ks.length > 3000000) return false; const v = json[ks[0]]; return !!v && typeof v === "object"; }
    if (key === "data/list-dates.json") return Object.values(json).every((v) => v && typeof v === "object");
    if (/index\.json$/.test(key)) return Array.isArray(json.countries) && json.countries.every((c) => c && typeof c.code === "string" && /^[a-z]{2}$/.test(c.code) && typeof c.name === "string");
    if (key === "packs/pay.json") return /^\d{4}-\d{2}-\d{2}$/.test(json.read) && !!json.countries && typeof json.countries === "object" && Object.values(json.countries).length > 0 && Object.values(json.countries).every((c) => c && typeof c.name === "string" && /^https:\/\//.test(c.source) && Array.isArray(c.levels) && c.levels.every((l) => l && l.amount > 0 && typeof l.label === "string"));
    return typeof json.country === "string" && typeof json.name === "string" && Array.isArray(json.routes);
  }
  // remote: manifest.files, local: {key: sha} of what this device currently has. Returns the keys worth downloading.
  function plan(remote, local) {
    const out = []; if (!remote || typeof remote !== "object") return out;
    Object.keys(remote).slice(0, MAX_FILES).forEach((k) => { const f = remote[k]; if (!allowed(k) || !f || typeof f.sha !== "string" || !/^[0-9a-f]{16}$/.test(f.sha) || !(f.bytes > 0 && f.bytes <= MAX_BYTES)) return; if ((local || {})[k] !== f.sha) out.push(k); });
    return out;
  }
  // ---- small IndexedDB store: key -> {sha, json} ----
  function db() { return new Promise((res, rej) => { const r = indexedDB.open("lanternhire-data", 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function idb(mode, fn) { const d = await db(); return new Promise((res, rej) => { const t = d.transaction("files", mode), s = t.objectStore("files"), q = fn(s); t.oncomplete = () => { d.close(); res(q && q.result); }; t.onerror = t.onabort = () => { d.close(); rej(t.error); }; }); }
  const getSaved = (k) => idb("readonly", (s) => s.get(k)).catch(() => null);
  const putSaved = (k, v) => idb("readwrite", (s) => s.put(v, k));
  const clearSaved = () => idb("readwrite", (s) => s.clear()).catch(() => {});
  const allSaved = async () => { const d = await db(); return new Promise((res) => { const o = {}, r = d.transaction("files").objectStore("files").openCursor(); r.onsuccess = () => { const c = r.result; if (c) { o[c.key] = c.value.sha; c.continue(); } else { d.close(); res(o); } }; r.onerror = () => { d.close(); res({}); }; }); };
  async function getJson(path) {
    try { const s = await getSaved(path); if (s && s.json) return s.json; } catch (e) {}
    try { const r = await fetch(chrome.runtime.getURL(path)); return r.ok ? await r.json() : null; } catch (e) { return null; }
  }
  const NOSEND = { credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer", redirect: "error" };
  const SEQ_KEY = "dataSeq";
  // The oldest manifest we accept is the newer of: the last one accepted, and the build time of the data inside this extension (stops an old signed copy being replayed on a fresh install).
  async function bundledT() { try { const r = await fetch(chrome.runtime.getURL("data/data-shas.json")); const t = r.ok ? (await r.json()).t : 0; return Number.isInteger(t) ? t : 0; } catch (e) { return 0; } }
  async function getSeq() { let s = 0; try { s = ((await chrome.storage.local.get(SEQ_KEY))[SEQ_KEY]) || 0; } catch (e) {} return Math.max(s, await bundledT()); }
  async function setSeq(n) { try { await chrome.storage.local.set({ [SEQ_KEY]: n }); } catch (e) {} }
  // Downloads at most `max` bytes with a time limit; returns null if the file is bigger, slow or not OK. Nothing is kept in memory beyond the limit.
  async function getBytes(url, max, ms) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms || 20000);
    try {
      const r = await fetch(url, { ...NOSEND, signal: ctl.signal }); if (!r.ok) return { status: r.status, bytes: null };
      const cl = Number(r.headers.get("content-length")); if (cl > max) return { status: 200, bytes: null };
      if (!r.body || !r.body.getReader) { const b = new Uint8Array(await r.arrayBuffer()); return { status: 200, bytes: b.length > max ? null : b }; }
      const rd = r.body.getReader(), parts = []; let n = 0;
      for (;;) { const c = await rd.read(); if (c.done) break; n += c.value.length; if (n > max) { try { await rd.cancel(); } catch (e) {} return { status: 200, bytes: null }; } parts.push(c.value); }
      const out = new Uint8Array(n); let o = 0; parts.forEach((x) => { out.set(x, o); o += x.length; }); return { status: 200, bytes: out };
    } finally { clearTimeout(timer); }
  }
  // Downloads newer files. Never throws. Returns {ok, updated, checked}.
  // Safety checks, in order: the manifest must carry a valid signature, must not be older than the last one accepted,
  // and every file must match the full SHA-256 listed in the signed manifest. Anything else is ignored and the data already on the device stays.
  async function updateInner(opts) {
    const base = (opts && opts.base) || BASE, now = (opts && opts.now) || Date.now(), key = opts && opts.key;
    try {
      const shipped = await (async () => { try { const r = await fetch(chrome.runtime.getURL("data/data-shas.json")); return r.ok ? (await r.json()).files || {} : {}; } catch (e) { return {}; } })();
      const saved = await allSaved(); const local = {}; Object.keys(shipped).forEach((k) => (local[k] = shipped[k].sha)); Object.keys(saved).forEach((k) => (local[k] = saved[k]));
      const mr = await getBytes(base + "manifest.json", 262144); if (!mr.bytes) return { ok: false, checked: now, why: mr.status === 200 ? "manifest size" : "manifest " + mr.status };
      const mbytes = mr.bytes;
      const sr = await getBytes(base + "manifest.sig", 1024); if (!sr.bytes) return { ok: false, checked: now, why: "no signature" };
      if (!(await verifySig(mbytes, new TextDecoder().decode(sr.bytes), key))) return { ok: false, checked: now, why: "bad signature" };
      const man = JSON.parse(new TextDecoder().decode(mbytes));
      const seq = await getSeq(); if (!Number.isInteger(man.t) || man.t < seq) return { ok: false, checked: now, why: "older than the last update" };
      if (now / 1000 - man.t > MAX_AGE_S) return { ok: false, checked: now, why: "too old" }; // the site republishes weekly, so a signed copy more than 90 days old is a replay
      const todo = plan(man && man.files, local); let n = 0;
      for (const k of todo) {
        const want = man.files[k].h; if (typeof want !== "string" || !/^[0-9a-f]{64}$/.test(want)) continue;
        const g = await getBytes(base + k, MAX_BYTES, 60000); const buf = g.bytes; if (!buf) continue;
        if ((await sha256hex(buf)) !== want) continue;
        let json; try { json = JSON.parse(new TextDecoder().decode(buf)); } catch (e) { continue; } if (!valid(k, json)) continue;
        if ((await getSeq()) > man.t) return { ok: false, checked: now, why: "a newer update arrived first" }; // another run finished while this one was downloading
        await putSaved(k, { sha: man.files[k].sha, json }); n++;
      }
      if ((await getSeq()) > man.t) return { ok: false, checked: now, why: "a newer update arrived first" };
      await setSeq(man.t);
      return { ok: true, updated: n, checked: now };
    } catch (e) { return { ok: false, checked: now, why: String((e && e.message) || e).slice(0, 80) }; }
  }
  // One update at a time, across the popup, the background worker and every other extension page.
  let chain = Promise.resolve();
  function update(opts) {
    const run = () => updateInner(opts);
    try { if (typeof navigator !== "undefined" && navigator.locks && navigator.locks.request) return navigator.locks.request("lanternhire-data-update", run); } catch (e) {}
    const p = chain.then(run); chain = p.catch(() => {}); return p;
  }
  const api = { BASE, PUBKEY, allowed, valid, plan, verifySig, sha256hex, getJson, update, clearSaved };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_data = api;
})(typeof self !== "undefined" ? self : this);
