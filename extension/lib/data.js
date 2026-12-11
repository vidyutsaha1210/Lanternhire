// Reference data (sponsor lists, country information) with live updates.
// Reads a newer copy saved on this device when there is one, otherwise the copy shipped inside the extension.
// Updates are plain static JSON files downloaded from the Lanternhire website. Nothing about you is sent. The files are only ever parsed as data.
(function (root) {
  const BASE = "https://getlanternhire.com/d/";
  const ALLOWED = [/^data\/sponsors_[a-z]{2}\.json$/, /^data\/list-dates\.json$/, /^packs\/countries\/(index|[a-z]{2})\.json$/];
  const MAX_BYTES = 25 * 1024 * 1024, MAX_FILES = 80;
  const allowed = (k) => typeof k === "string" && ALLOWED.some((r) => r.test(k));
  // Is a downloaded file the right shape for its name? Anything else is thrown away.
  function valid(key, json) {
    if (!json || typeof json !== "object" || Array.isArray(json) && !/index/.test(key)) return false;
    if (/^data\/sponsors_/.test(key)) { const ks = Object.keys(json); if (!ks.length || ks.length > 3000000) return false; const v = json[ks[0]]; return !!v && typeof v === "object"; }
    if (key === "data/list-dates.json") return Object.values(json).every((v) => v && typeof v === "object");
    if (/index\.json$/.test(key)) return Array.isArray(json.countries) && json.countries.every((c) => c && typeof c.code === "string" && /^[a-z]{2}$/.test(c.code) && typeof c.name === "string");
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
  // Downloads newer files. Never throws. Returns {ok, updated, checked}.
  async function update(opts) {
    const base = (opts && opts.base) || BASE, now = (opts && opts.now) || Date.now();
    try {
      const shipped = await (async () => { try { const r = await fetch(chrome.runtime.getURL("data/data-shas.json")); return r.ok ? (await r.json()).files || {} : {}; } catch (e) { return {}; } })();
      const saved = await allSaved(); const local = {}; Object.keys(shipped).forEach((k) => (local[k] = shipped[k].sha)); Object.keys(saved).forEach((k) => (local[k] = saved[k]));
      const mr = await fetch(base + "manifest.json", NOSEND); if (!mr.ok) return { ok: false, checked: now, why: "manifest " + mr.status };
      const man = await mr.json(); const todo = plan(man && man.files, local); let n = 0;
      for (const k of todo) {
        const r = await fetch(base + k, NOSEND); if (!r.ok) continue; const text = await r.text(); if (text.length > MAX_BYTES) continue;
        let json; try { json = JSON.parse(text); } catch (e) { continue; } if (!valid(k, json)) continue;
        await putSaved(k, { sha: man.files[k].sha, json }); n++;
      }
      return { ok: true, updated: n, checked: now };
    } catch (e) { return { ok: false, checked: now, why: String((e && e.message) || e).slice(0, 80) }; }
  }
  const api = { BASE, allowed, valid, plan, getJson, update, clearSaved };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_data = api;
})(typeof self !== "undefined" ? self : this);
