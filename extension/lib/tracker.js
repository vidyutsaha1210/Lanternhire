// Job tracker data (on this device only, in chrome.storage.local under "tracker"). Pure functions: each returns a new store.
(function (root) {
  const N = (typeof module !== "undefined" && module.exports) ? require("./normalize.js") : root.JC_normalize;
  const MAX = 1000;
  const STATUSES = ["saved", "applied", "interview", "offer", "rejected", "closed"];
  const STATES = ["live", "gone", "unknown"];
  const clip = (s, n) => String(s == null ? "" : s).slice(0, n);
  function normUrl(u) {
    try { const x = new URL(String(u)); x.hash = ""; [...x.searchParams.keys()].forEach((k) => { if (/^(utm_|gh_src|gh_jid_src|source$|src$|ref$)/i.test(k)) x.searchParams.delete(k); });
      return (x.origin + x.pathname.replace(/\/+$/, "") + x.search).toLowerCase(); } catch (e) { return String(u || "").trim().toLowerCase(); }
  }
  function keyOf(job) { return N.normalizeCompany(job.company) + "|" + String(job.title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + "|" + normUrl(job.url); }
  function idOf(key) { // 53-bit string hash, short and stable
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < key.length; i++) { const c = key.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return "j" + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const jobs = (s) => (s && Array.isArray(s.jobs) ? s.jobs : []);
  const empty = () => ({ jobs: [] });
  const withJobs = (s, arr) => Object.assign({}, s || {}, { jobs: arr });
  function update(store, id, fn) { let hit = false; const arr = jobs(store).map((j) => { if (j.id !== id) return j; hit = true; return fn(Object.assign({}, j)); }); return hit ? withJobs(store, arr) : store; }
  function validDate(d) { if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false; const t = new Date(d + "T00:00:00Z"); return !isNaN(t) && t.toISOString().slice(0, 10) === d; }
  function localDay(now) { const d = new Date(now); const p = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }

  // match (optional): the key-word match percent shown on the job page when a resume was added (a real count, never a guess), else null.
  const cleanMatch = (m) => (typeof m === "number" && isFinite(m) ? Math.max(0, Math.min(100, Math.round(m))) : null);
  function save(store, job, verdictLabel, now, match) {
    if (!job || !job.title || !job.url) return store || empty();
    const id = idOf(keyOf(job)), arr = jobs(store);
    if (arr.some((j) => j.id === id)) return withJobs(store, arr.slice());
    const rec = { id, url: clip(job.url, 500), title: clip(job.title, 200), company: clip(job.company, 120), savedAt: now, status: "saved", verdict: clip(verdictLabel, 60), match: cleanMatch(match), note: "", followUp: null, lastChecked: null, liveState: "unknown" };
    let next = arr.concat([rec]);
    while (next.length > MAX) { // drop the oldest finished job first, else the oldest of all
      const pool = next.filter((j) => j.id !== id), fin = pool.filter((j) => j.status === "closed" || j.status === "rejected"); const from = fin.length ? fin : pool;
      const victim = from.reduce((a, b) => (b.savedAt < a.savedAt ? b : a)); next = next.filter((j) => j !== victim);
    }
    return withJobs(store, next);
  }
  const isSaved = (store, job) => !!job && jobs(store).some((j) => j.id === idOf(keyOf(job)));
  // Optional last argument "now" stamps updatedAt (the user's last edit), used by follow-up nudges.
  const stamp = (j, now) => { if (now != null) j.updatedAt = now; return j; };
  // appliedAt is set the first time a job moves to Applied (or later), so the weekly goal counts each application once.
  const setStatus = (store, id, status, now) => STATUSES.includes(status) ? update(store, id, (j) => { j.status = status; if (now != null && !j.appliedAt && (status === "applied" || status === "interview" || status === "offer")) j.appliedAt = now; return stamp(j, now); }) : store || empty();
  const addNote = (store, id, note, now) => update(store, id, (j) => { j.note = clip(note, 2000); return stamp(j, now); });
  function setFollowUp(store, id, iso, now) { const v = iso ? String(iso).slice(0, 10) : null; if (v && !validDate(v)) return store || empty(); return update(store, id, (j) => { j.followUp = v; return stamp(j, now); }); }
  // Weekly goal: how many applications the user wants to send per week (1-100). Weeks start on Monday, local time.
  function setGoal(store, perWeek) { const n = Math.round(Number(perWeek)); const s = Object.assign({}, store || empty()); if (n >= 1 && n <= 100) s.goal = { perWeek: n }; else delete s.goal; return s; }
  function weekStart(now) { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
  function weekProgress(store, now) {
    const from = weekStart(now), applied = jobs(store).filter((j) => j.appliedAt && j.appliedAt >= from && j.appliedAt <= now).length;
    const goal = store && store.goal && store.goal.perWeek ? store.goal.perWeek : 0;
    return { goal, applied, remaining: goal ? Math.max(0, goal - applied) : 0, from };
  }
  const remove = (store, id) => withJobs(store, jobs(store).filter((j) => j.id !== id));
  const markLive = (store, id, state, now) => update(store, id, (j) => { j.liveState = STATES.includes(state) ? state : "unknown"; j.lastChecked = now; return j; });
  const open = (j) => j.status !== "closed" && j.status !== "rejected";
  function dueFollowUps(store, now) { const day = localDay(now); return jobs(store).filter((j) => j.followUp && open(j) && j.followUp <= day).sort((a, b) => (a.followUp < b.followUp ? -1 : 1)); }
  const flagged = (store) => jobs(store).filter((j) => j.liveState === "gone" && j.status !== "closed");
  const badgeCount = (store, now) => { const ids = new Set(dueFollowUps(store, now).map((j) => j.id)); flagged(store).forEach((j) => ids.add(j.id)); return ids.size; };
  function list(store, opts) { const st = opts && opts.status; return jobs(store).filter((j) => !st || j.status === st).sort((a, b) => b.savedAt - a.savedAt); }
  function counts(store) { const c = { total: 0 }; STATUSES.forEach((s) => (c[s] = 0)); jobs(store).forEach((j) => { c.total++; if (c[j.status] != null) c[j.status]++; }); return c; }
  // Daily check: only toCheck is re-fetched (not closed, not rejected), least recently checked first, at most max.
  function toCheck(store, max) { return jobs(store).filter(open).sort((a, b) => (a.lastChecked || 0) - (b.lastChecked || 0)).slice(0, max || 30); }

  // Decide from an HTTP status and page text. Conservative: "unknown" unless sure.
  function assess(httpStatus, html, now) {
    if (httpStatus === 404 || httpStatus === 410) return "gone";
    if (httpStatus !== 200) return "unknown";
    const src = String(html || ""); let posting = false, valid = null;
    const re = /<script[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi; let m;
    const walk = (o) => { if (!o || typeof o !== "object") return; if (Array.isArray(o)) return o.forEach(walk); const t = o["@type"]; if (t === "JobPosting" || (Array.isArray(t) && t.includes("JobPosting"))) { posting = true; if (o.validThrough && valid == null) { const d = Date.parse(o.validThrough); if (!isNaN(d)) valid = d; } } walk(o["@graph"]); };
    while ((m = re.exec(src))) { try { walk(JSON.parse(m[1])); } catch (e) { /* ignore */ } }
    if (valid != null && valid < now) return "gone";
    const text = src.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    if (/no longer accepting|position has been filled|this job is no longer available|job (posting )?has expired/i.test(text)) return "gone";
    return posting ? "live" : "unknown";
  }

  function csvCell(v) { let s = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function toCsv(store) {
    const cols = ["title", "company", "status", "verdict", "match", "savedAt", "appliedAt", "followUp", "liveState", "lastChecked", "url", "note"];
    const rows = list(store).map((j) => cols.map((c) => csvCell((c === "savedAt" || c === "lastChecked" || c === "appliedAt") && j[c] ? new Date(j[c]).toISOString().slice(0, 10) : j[c])).join(","));
    return [cols.join(",")].concat(rows).join("\r\n") + "\r\n";
  }

  const api = { MAX, STATUSES, empty, save, isSaved, setStatus, addNote, setFollowUp, setGoal, weekProgress, weekStart, remove, markLive, dueFollowUps, flagged, badgeCount, list, counts, toCheck, assess, toCsv, keyOf, idOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_tracker = api;
})(typeof self !== "undefined" ? self : this);
