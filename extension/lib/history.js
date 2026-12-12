// Remembers, on this device only, which jobs you have seen, so re-posted jobs can be spotted. Nothing leaves the browser.
(function (root) {
  const N = (typeof module !== "undefined" && module.exports) ? require("./normalize.js") : root.JC_normalize;
  const DAY = 86400000, MAX = 500;
  function keyOf(job) { return N.normalizeCompany(job.company) + "|" + String(job.title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  // store: object {key:[{id,t}]}; returns {store, repost:{count}}
  function record(store, job, now) {
    const k = keyOf(job); if (!N.normalizeCompany(job.company) || !job.title) return { store, repost: { count: 0 } };
    const id = String(job.identifier || job.url || "").slice(0, 200); const arr = (store[k] || []).slice(); // a page can send any text: keep each record small
    if (k.length > 200) return { store, repost: { count: 0 } };
    if (!arr.some((e) => e.id === id)) arr.push({ id, t: now });
    while (arr.length > 20) arr.shift();
    store[k] = arr;
    const keys = Object.keys(store); if (keys.length > MAX) keys.sort((a, b) => Math.max(...store[a].map((e) => e.t)) - Math.max(...store[b].map((e) => e.t))).slice(0, keys.length - MAX).forEach((x) => delete store[x]);
    // a re-post = different posting ids for the same company and title first seen more than 14 days apart
    let count = 1; arr.sort((a, b) => a.t - b.t); let last = arr[0].t;
    for (let i = 1; i < arr.length; i++) if (arr[i].t - last > 14 * DAY) { count++; last = arr[i].t; }
    return { store, repost: { count: arr.length >= 2 ? count : 0 } };
  }
  const api = { record, keyOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_history = api;
})(typeof self !== "undefined" ? self : this);
