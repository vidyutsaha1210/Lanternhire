// Service worker. Daily saved-job check runs ONLY if the user switched on "check my saved jobs daily" (settings.dailyCheck === true).
importScripts("lib/normalize.js", "lib/tracker.js", "lib/nudges.js", "lib/alerts.js");
const ALARM = "lanternhire-daily";
const BADGE_ALARM = "lanternhire-badge"; // always on: only refreshes the icon badge from saved data, no network
async function ensureBadgeAlarm() { if (!(await chrome.alarms.get(BADGE_ALARM))) chrome.alarms.create(BADGE_ALARM, { delayInMinutes: 1, periodInMinutes: 720 }); }
async function syncAlarm() {
  const { settings } = await chrome.storage.local.get("settings"); const on = !!(settings && settings.dailyCheck === true);
  const cur = await chrome.alarms.get(ALARM);
  if (on && !cur) chrome.alarms.create(ALARM, { delayInMinutes: 5, periodInMinutes: 1440 });
  if (!on && cur) await chrome.alarms.clear(ALARM);
}
async function updateBadge() {
  const { tracker, searches } = await chrome.storage.local.get(["tracker", "searches"]), now = Date.now();
  // Badge = distinct jobs needing attention (due follow-up, looks closed, applied 14+ days quiet) + saved searches not opened for a week.
  const ids = new Set(JC_tracker.dueFollowUps(tracker, now).map((j) => j.id)); JC_tracker.flagged(tracker).forEach((j) => ids.add(j.id)); JC_nudges.due(tracker, now).forEach((j) => ids.add(j.id));
  const n = ids.size + JC_alerts.staleCount(searches, now);
  await chrome.action.setBadgeText({ text: n ? String(Math.min(n, 999)) : "" }); if (n) await chrome.action.setBadgeBackgroundColor({ color: "#c0392b" });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function checkOne(url) {
  try {
    const r = await fetch(url, { credentials: "omit", cache: "no-store", redirect: "follow" });
    if (r.redirected) { try { if (new URL(r.url).pathname.replace(/\/+$/, "") !== new URL(url).pathname.replace(/\/+$/, "")) return "unknown"; } catch (e) { return "unknown"; } }
    const body = r.status === 200 ? (await r.text()).slice(0, 600000) : "";
    return JC_tracker.assess(r.status, body, Date.now());
  } catch (e) { return "unknown"; }
}
async function runDailyCheck(opts) {
  const { settings } = await chrome.storage.local.get("settings"); if (!(settings && settings.dailyCheck === true)) return 0;
  const delay = opts && opts.delayMs != null ? opts.delayMs : 1000;
  const { tracker } = await chrome.storage.local.get("tracker"); const todo = JC_tracker.toCheck(tracker, 30); let n = 0;
  for (const j of todo) {
    if (n++) await sleep(delay);
    const state = /^https?:/i.test(j.url) ? await checkOne(j.url) : "unknown";
    const fresh = (await chrome.storage.local.get("tracker")).tracker; // re-read: the user may have edited meanwhile
    await chrome.storage.local.set({ tracker: JC_tracker.markLive(fresh, j.id, state, Date.now()) });
  }
  await updateBadge(); return todo.length;
}
chrome.runtime.onInstalled.addListener(() => { syncAlarm(); ensureBadgeAlarm(); updateBadge(); });
chrome.runtime.onStartup.addListener(() => { syncAlarm(); ensureBadgeAlarm(); updateBadge(); });
chrome.alarms.onAlarm.addListener((a) => { if (a.name === ALARM) runDailyCheck().finally(updateBadge); else if (a.name === BADGE_ALARM) updateBadge(); });
chrome.storage.onChanged.addListener((ch, area) => { if (area !== "local") return; if (ch.settings) syncAlarm(); if (ch.tracker || ch.searches) updateBadge(); });
