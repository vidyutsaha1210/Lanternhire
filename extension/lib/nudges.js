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
  // Replies, from the person's own statuses: interview, offer and rejected count as a reply; applied is still waiting.
  function replyCount(store) {
    const list = jobs(store), replied = list.filter((j) => ["interview", "offer", "rejected"].includes(j.status)).length;
    return { replied, total: replied + list.filter((j) => j.status === "applied" || (j.status === "closed" && j.noReply)).length };
  }
  // How long an application has waited, counted from the day it was marked applied (editing a note does not reset it).
  const LONG_DAYS = 30;
  function waiting(j, now) {
    const days = Math.max(0, Math.floor((now - (Number(j.appliedAt) || lastActivity(j))) / DAY));
    return { days, stage: days >= LONG_DAYS ? "long" : days >= NUDGE_DAYS ? "follow" : "early" };
  }
  // A plain follow-up draft. The person edits and sends it; nothing is sent from here.
  function followUpDraft(job) {
    const title = String((job && job.title) || "the role"), at = job && job.company ? " at " + job.company : "";
    return "Subject: Following up on my application for " + title + "\n\nHello,\n\nI applied for the " + title + " role" + at + " and wanted to ask if there is any news. I am still interested and happy to share anything else you need.\n\nThank you,\n";
  }
  const api = { waiting, LONG_DAYS, replyCount, followUpDraft, NUDGE_DAYS, due, count, daysSince, lastActivity, snooze };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_nudges = api;
})(typeof self !== "undefined" ? self : this);
