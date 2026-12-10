// Saved answers: short texts the user writes once (why this company, notice period, work authorisation, ...) and reuses.
// Stored on this device only (chrome.storage.local key "jc_answers"). Each answer has a title, "match" keywords the user chooses
// (a form question that contains one of them gets this answer when the user clicks Fill), and the text itself.
// Nothing is written by the extension: the text is exactly what the user typed.
//   clean(list) -> cleaned list (max MAX answers, text max 2000 chars, max 8 keywords of max 40 chars; control characters dropped)
//   parseKeywords("a, b") -> ["a","b"]
//   upsert(list, {id?, title, match, text}) -> new list;  remove(list, id) -> new list
//   createStore(storage, key?) -> {load(), save(list)}  (storage = {get, set} returning Promises, same shape as quickcopy)
(function (root) {
  const MAX = 40, MAX_TEXT = 2000, MAX_KW = 8, MAX_KW_LEN = 40, KEY = "jc_answers";
  const strip = (s) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  function parseKeywords(v) {
    const arr = Array.isArray(v) ? v : String(v || "").split(/[,\n;]+/);
    const out = [];
    arr.forEach((k) => { const t = strip(k).replace(/\s+/g, " ").toLowerCase().slice(0, MAX_KW_LEN); if (t.length >= 3 && out.indexOf(t) < 0) out.push(t); });
    return out.slice(0, MAX_KW);
  }
  function one(a, i) {
    if (!a || typeof a !== "object") return null;
    const text = strip(a.text).slice(0, MAX_TEXT), title = strip(a.title).replace(/\s+/g, " ").slice(0, 80);
    if (!text || !title) return null;
    return { id: strip(a.id).slice(0, 40) || "a" + Date.now().toString(36) + i, title, match: parseKeywords(a.match), text };
  }
  function clean(list) { return (Array.isArray(list) ? list : []).map(one).filter(Boolean).slice(0, MAX); }
  function upsert(list, a) {
    const cur = clean(list), n = one(a, cur.length); if (!n) return cur;
    const i = a && a.id ? cur.findIndex((x) => x.id === n.id) : -1;
    if (i >= 0) cur[i] = n; else if (cur.length < MAX) cur.push(n);
    return cur;
  }
  function remove(list, id) { return clean(list).filter((x) => x.id !== id); }
  function createStore(storage, key) {
    const k = key || KEY;
    return { async load() { const o = await storage.get(k); return clean(o && o[k] !== undefined ? o[k] : o); }, async save(list) { await storage.set({ [k]: clean(list) }); } };
  }
  const api = { clean, parseKeywords, upsert, remove, createStore, MAX, MAX_TEXT, KEY };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_answers = api;
})(typeof self !== "undefined" ? self : this);
