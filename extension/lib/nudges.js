// Follow-up nudges: jobs marked "applied" with no update for NUDGE_DAYS. Pure functions, on-device only.
(function (root) {
  const NUDGE_DAYS = 14; // the one place to change the follow-up window
  const DAY = 86400000;
  const jobs = (s) => (s && Array.isArray(s.jobs) ? s.jobs : []);
  const lastActivity = (j) => Math.max(Number(j.updatedAt) || 0, Number(j.savedAt) || 0);
  const daysSince = (j, now) => Math.max(0, Math.floor((now - lastActivity(j)) / DAY));
  function due(store, now, days) {
    const d = days == null ? NUDGE_DAYS : days;
    return jobs(store).filter((j) => j.status === "applied" && now - lastActivity(j) >= d * DAY).sort((a, b) => lastActivity(a) - lastActivity(b));
  }
  const count = (store, now, days) => due(store, now, days).length;
  // "Still waiting": restart the clock without changing anything else.
  function snooze(store, id, now) { if (!store || !Array.isArray(store.jobs)) return store || { jobs: [] }; return Object.assign({}, store, { jobs: store.jobs.map((j) => (j.id === id ? Object.assign({}, j, { updatedAt: now }) : j)) }); }
  const api = { NUDGE_DAYS, due, count, daysSince, lastActivity, snooze };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_nudges = api;
})(typeof self !== "undefined" ? self : this);
