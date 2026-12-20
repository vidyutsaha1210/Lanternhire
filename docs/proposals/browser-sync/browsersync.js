// Optional "keep my jobs in step through my browser account" (chrome.storage.sync). Off unless the user switches it on.
// Lanternhire has no server: the browser itself (Chrome or Edge sync) carries the data between the user's own devices.
// Pure logic here (pack, unpack, decide); background.js does the reading and writing. Depends on JC_sync.
(function (root) {
  "use strict";
  const S = (typeof module !== "undefined" && module.exports) ? require("../../../extension/lib/sync.js") : root.JC_sync;
  const CHUNK = 7000, MAXSHARDS = 12, META = "lh_meta", SH = (i) => "lh_" + i;
  const fp = (store) => { const t = JSON.stringify(S.clean(store || { jobs: [] })); let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return t.length + ":" + h; };
  // store -> { items: {lh_meta, lh_0, ...} } or { tooBig: true }. Text is compressed so special characters are never escaped and the size stays small.
  async function pack(store, ts) {
    const raw = new TextEncoder().encode(JSON.stringify(S.clean(store || { jobs: [] })));
    const text = S.b64(S.canZip() ? await S.deflate(raw) : raw), n = Math.max(1, Math.ceil(text.length / CHUNK));
    if (n > MAXSHARDS) return { tooBig: true, shards: n };
    const items = { [META]: { v: 1, n, ts, z: S.canZip() ? 1 : 0 } };
    for (let i = 0; i < n; i++) items[SH(i)] = text.slice(i * CHUNK, (i + 1) * CHUNK);
    return { items };
  }
  // items (as read from storage) -> { ts, store } or null when absent or unreadable
  async function unpack(items) {
    const m = items && items[META];
    if (!m || m.v !== 1 || !Number.isInteger(m.n) || m.n < 1 || m.n > MAXSHARDS || typeof m.ts !== "number") return null;
    let text = ""; for (let i = 0; i < m.n; i++) { if (typeof items[SH(i)] !== "string") return null; text += items[SH(i)]; }
    try {
      let raw = S.unb64(text); if (m.z) { if (!S.canZip()) return null; raw = await S.inflate(raw); }
      const o = JSON.parse(new TextDecoder().decode(raw)); if (!o || !Array.isArray(o.jobs)) return null;
      return { ts: m.ts, store: S.clean(o) };
    } catch (e) { return null; }
  }
  // Decide what to do. local: the tracker store; st: what this device last synced ({fp, ts}) or null; remote: {ts, store} or null; now: ms.
  // Returns { action: "none" | "push" | "apply" | "merge", store, ts }.
  function decide(local, st, remote, now) {
    const changed = !st || st.fp !== fp(local), has = (s) => !!s && ((s.jobs && s.jobs.length) || s.goal);
    if (!remote) return has(local) ? { action: "push", store: local, ts: now } : { action: "none" };
    const newer = !st || remote.ts > st.ts;
    if (!changed && !newer) return { action: "none" };
    if (!changed && newer) return { action: "apply", store: S.overlay(local, remote.store), ts: remote.ts };
    if (changed && !newer) return { action: "push", store: local, ts: now };
    return { action: "merge", store: S.merge(local, remote.store), ts: now };
  }
  const api = { pack, unpack, decide, fp, META, SH, MAXSHARDS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_browsersync = api;
})(typeof self !== "undefined" ? self : globalThis);
