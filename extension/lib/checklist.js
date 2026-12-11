// Document checklist state (on this device only, chrome.storage.local "checklists"). Pure functions: each returns a new state.
// The checklist only repeats what an official page lists. Items are matched by a short hash of their text, so if the official text changes the tick resets.
(function (root) {
  const MAX_ROUTES = 200;
  const validDate = (d) => { if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false; const t = new Date(d + "T00:00:00Z"); return !isNaN(t) && t.toISOString().slice(0, 10) === d; };
  function hashText(s) { s = String(s || "").toLowerCase().replace(/\s+/g, " ").trim(); let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return "d" + h.toString(36); }
  const keyFor = (country, routeId) => String(country || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 8) + "|" + String(routeId || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 80);
  const empty = () => ({ routes: {} });
  const routes = (s) => (s && s.routes && typeof s.routes === "object" ? s.routes : {});
  function touch(state, key, fn) {
    const all = Object.assign({}, routes(state)); const cur = all[key] || { items: {}, target: "" };
    const next = fn({ items: Object.assign({}, cur.items), target: cur.target || "" });
    all[key] = next; const keys = Object.keys(all); if (keys.length > MAX_ROUTES) delete all[keys.find((k) => k !== key)];
    return Object.assign({}, state || {}, { routes: all });
  }
  const get = (state, key) => routes(state)[key] || { items: {}, target: "" };
  const toggle = (state, key, h, done) => touch(state, key, (r) => { r.items[h] = Object.assign({}, r.items[h], { done: !!done }); return r; });
  const setDue = (state, key, h, date) => touch(state, key, (r) => { const it = Object.assign({}, r.items[h]); if (validDate(date)) it.due = date; else delete it.due; r.items[h] = it; return r; });
  const setTarget = (state, key, date) => touch(state, key, (r) => { r.target = validDate(date) ? date : ""; return r; });
  function progress(state, key, hashes) { const r = get(state, key); const done = hashes.filter((h) => r.items[h] && r.items[h].done).length; return { done, total: hashes.length }; }
  const addDays = (iso, n) => new Date(Date.parse(iso + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);
  // How many things need attention: items not ticked whose own date is today/past/within `window` days, plus routes whose target date is that close.
  function dueCount(state, today, window) {
    const lim = addDays(today, window == null ? 3 : window); let n = 0;
    Object.values(routes(state)).forEach((r) => { Object.values(r.items || {}).forEach((it) => { if (!it.done && it.due && it.due <= lim) n++; }); if (r.target && r.target <= lim) n++; });
    return n;
  }
  const api = { hashText, keyFor, empty, get, toggle, setDue, setTarget, progress, dueCount, validDate };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_checklist = api;
})(typeof self !== "undefined" ? self : this);
