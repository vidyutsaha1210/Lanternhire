// Service worker. Daily saved-job check runs ONLY if the user switched on "check my saved jobs daily" (settings.dailyCheck === true).
importScripts("lib/normalize.js", "lib/tracker.js", "lib/nudges.js", "lib/alerts.js", "lib/quickcopy.js", "lib/answers.js", "lib/autofill.js", "lib/evidence.js", "lib/sponsor.js", "lib/watchrun.js", "lib/checklist.js", "lib/data.js");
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
  const { tracker, searches, watchCount, checklists } = await chrome.storage.local.get(["tracker", "searches", "watchCount", "checklists"]), now = Date.now();
  // Badge = distinct jobs needing attention (due follow-up, looks closed, applied 14+ days quiet) + saved searches not opened for a week.
  const ids = new Set(JC_tracker.dueFollowUps(tracker, now).map((j) => j.id)); JC_tracker.flagged(tracker).forEach((j) => ids.add(j.id)); JC_nudges.due(tracker, now).forEach((j) => ids.add(j.id));
  const n = ids.size + JC_alerts.staleCount(searches, now) + (Number.isInteger(watchCount) ? watchCount : 0) + JC_checklist.dueCount(checklists, (() => { const d = new Date(), p = (x) => String(x).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); })(), 3);
  await chrome.action.setBadgeText({ text: n ? String(Math.min(n, 999)) : "" }); if (n) await chrome.action.setBadgeBackgroundColor({ color: "#c0392b" });
}
// Saved-job watch: repeats the checks on files shipped inside the extension (no network), keeps only a count for the badge.
async function refreshWatch() {
  try { const { tracker } = await chrome.storage.local.get("tracker"); const getJson = JC_data.getJson;
    const res = await JC_watchrun.run(tracker, getJson); await chrome.storage.local.set({ watchCount: Object.keys(res).length }); } catch (e) {}
}
// Live data: downloads newer sponsor lists and country information (static JSON from the Lanternhire website) unless the user turned it off.
async function refreshData() {
  const { settings } = await chrome.storage.local.get("settings"); if (settings && settings.autoData === false) return;
  const r = await JC_data.update(); await chrome.storage.local.set({ dataStatus: { checkedAt: r.checked, ok: !!r.ok, updated: r.updated || 0 } });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Reads at most `max` bytes of a response, then stops downloading (a hostile page cannot fill memory).
async function readCapped(r, max) {
  if (!r.body || !r.body.getReader) return (await r.text()).slice(0, max);
  const rd = r.body.getReader(), dec = new TextDecoder(); let out = "", n = 0;
  for (;;) { const c = await rd.read(); if (c.done) break; n += c.value.length; out += dec.decode(c.value, { stream: true }); if (n >= max) { try { await rd.cancel(); } catch (e) {} break; } }
  return out.slice(0, max);
}
// Only public web addresses are fetched, and a redirect is never followed (the answer is then "unknown"), so a saved page cannot steer the extension to another host.
function publicHttps(url) {
  let u; try { u = new URL(url); } catch (e) { return false; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return false;
  const h = u.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, ""); // a trailing dot ("localhost.") names the same host
  if (!h.includes(".") && !h.includes(":")) return false; if (/(^|\.)(localhost|local|localdomain|internal|intranet|private|lan|home|corp|arpa|test|invalid|example|nip\.io|sslip\.io|xip\.io|localtest\.me|lvh\.me)$/.test(h)) return false;
  if (h.includes(":")) return !/^(::1?$|f[cd]|fe[89ab]|::ffff:)/.test(h);
  const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(h); if (!m) return true;
  const a = +m[1], b = +m[2]; return !(a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a >= 224 || (a === 100 && b >= 64 && b <= 127));
}
async function checkOne(url) {
  if (!publicHttps(url)) return "unknown";
  try {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000); // one slow or endless page must not block the rest
    try {
      const r = await fetch(url, { credentials: "omit", cache: "no-store", redirect: "manual", signal: ctl.signal });
      if (r.type === "opaqueredirect" || r.redirected || (r.status >= 300 && r.status < 400)) return "unknown";
      const body = r.status === 200 ? await readCapped(r, 600000) : "";
      return JC_tracker.assess(r.status, body, Date.now());
    } finally { clearTimeout(timer); }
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
chrome.runtime.onInstalled.addListener(async (d) => { if (d && d.reason === "update") await JC_data.clearSaved(); syncAlarm(); ensureBadgeAlarm(); refreshData().finally(() => refreshWatch().finally(updateBadge)); }); // a new version ships newer data than any saved copy
chrome.runtime.onStartup.addListener(() => { syncAlarm(); ensureBadgeAlarm(); refreshData().finally(() => refreshWatch().finally(updateBadge)); });
chrome.alarms.onAlarm.addListener((a) => { if (a.name === ALARM) runDailyCheck().finally(updateBadge); else if (a.name === BADGE_ALARM) refreshData().finally(() => refreshWatch().finally(updateBadge)); });
chrome.storage.onChanged.addListener((ch, area) => { if (area !== "local") return; if (ch.settings) syncAlarm(); if (ch.tracker || ch.searches || ch.watchCount || ch.checklists) updateBadge(); });

// "Keep filling on the next pages": the user ticks the box in the popup and grants access to that one site. While the tab stays on that
// site (max 30 minutes) each finished page load fills EMPTY fields again with the same details and saved answers. Nothing is submitted.
// Sessions live in chrome.storage.session (memory only, gone when the browser closes). Access to the site is removed when the session ends.
const FILL_TTL = 30 * 60 * 1000;
async function fillSessions() { const o = await chrome.storage.session.get("fillSessions"); return o.fillSessions || {}; }
async function endFillSession(tabId) {
  const all = await fillSessions(), x = all[String(tabId)]; if (!x) return;
  delete all[String(tabId)]; await chrome.storage.session.set({ fillSessions: all });
  if (!Object.values(all).some((v) => v.origin === x.origin)) { try { await chrome.permissions.remove({ origins: [x.origin + "/*"] }); } catch (e) {} }
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (!m || sender.id !== chrome.runtime.id) return;
  if (m.type === "checkOne" && typeof m.url === "string") { checkOne(m.url).then((state) => reply({ state })).catch(() => reply({ state: "unknown" })); return true; }
  if (m.type === "fillSession") {
    (async () => {
      if (!Number.isInteger(m.tabId) || typeof m.origin !== "string" || !/^https:\/\/[^\/]+$/.test(m.origin)) return reply({ ok: false });
      const all = await fillSessions(); all[String(m.tabId)] = { origin: m.origin, until: Date.now() + FILL_TTL }; // no copy of the saved details is kept: they are read fresh at each fill, so edits and deletions apply at once
      await chrome.storage.session.set({ fillSessions: all }); reply({ ok: true });
    })().catch(() => reply({ ok: false }));
    return true;
  }
  if (m.type === "fillSessionEnd" && Number.isInteger(m.tabId)) { endFillSession(m.tabId).then(() => reply({ ok: true })); return true; }
});
chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  if (info.status !== "complete") return;
  const x = (await fillSessions())[String(tabId)]; if (!x) return;
  let origin = ""; try { origin = new URL(tab.url).origin; } catch (e) {}
  if (Date.now() > x.until || origin !== x.origin) return endFillSession(tabId);
  try {
    const [profile, answers] = await Promise.all([JC_quickcopy.createStore(JC_quickcopy.chromeStorage()).load(), JC_answers.createStore(JC_quickcopy.chromeStorage()).load()]);
    // The tab may have moved on while the details were loading: look again, and the page itself refuses to fill unless it is still on the approved site.
    let now = ""; try { now = new URL((await chrome.tabs.get(tabId)).url).origin; } catch (e) {}
    if (now !== x.origin) return endFillSession(tabId);
    await chrome.scripting.executeScript({ target: { tabId }, func: JC_autofill.fill, args: [profile, answers, x.origin] });
  } catch (e) {}
});
chrome.tabs.onRemoved.addListener((tabId) => { endFillSession(tabId); });
