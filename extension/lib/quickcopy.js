// Quick-copy payload for application forms, plus a small profile store. On the device only.
//
// API (global JC_quickcopy, or require):
//   cleanProfile(p) -> {name, email, phone, linkedin, github, portfolio, summary}   trimmed, clipped, bad email/links dropped
//   build(profile, job) -> [{id, label, text}]   ordered; items with no text are left out. job: {title, company, url}
//        order: name, email, phone, linkedin, github, portfolio, summary line 1..3, job title, company, job url
//        summary is split into at most 3 lines (by line break, else by sentence)
//   summaryLines(summary) -> [string] (max 3)
//   createStore(storage, key?) -> {load(), save(profile), clear()}  all return Promises
//        storage: {get(key)->Promise<{[key]:value}>, set(obj)->Promise, remove(key)->Promise}
//        (chrome.storage.local satisfies this in MV3)
//   chromeStorage() -> chrome.storage.local, or null when unavailable
//   memoryStorage() -> in-memory storage with the same interface, for tests
//   KEY: default storage key ("jc_profile")
(function (root) {
  const KEY = "jc_profile";
  const clip = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);
  const url = (s) => { s = clip(s, 300); if (!s) return ""; if (!/^https?:\/\//i.test(s)) s = /^[\w-]+(\.[\w-]+)+(\/|$)/.test(s) ? "https://" + s : ""; try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : ""; } catch (e) { return ""; } };
  function cleanProfile(p) {
    p = p || {}; const email = clip(p.email, 200);
    return { name: clip(p.name, 120), email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "", phone: clip(p.phone, 40),
      linkedin: url(p.linkedin), github: url(p.github), portfolio: url(p.portfolio), summary: clip(p.summary, 1200) };
  }
  function summaryLines(s) {
    s = String(s || "").trim(); if (!s) return [];
    let parts = s.split(/\r?\n+/).map((x) => x.trim()).filter(Boolean);
    if (parts.length < 2) parts = (s.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [s]).map((x) => x.trim()).filter(Boolean);
    if (parts.length > 3) parts = parts.slice(0, 2).concat([parts.slice(2).join(" ")]);
    return parts;
  }
  function build(profile, job) {
    const p = cleanProfile(profile), j = job || {}, items = [];
    const add = (id, label, text) => { text = clip(text, 1200); if (text) items.push({ id, label, text }); };
    add("name", "Full name", p.name); add("email", "Email", p.email); add("phone", "Phone", p.phone);
    add("linkedin", "LinkedIn", p.linkedin); add("github", "GitHub", p.github); add("portfolio", "Portfolio", p.portfolio);
    summaryLines(p.summary).forEach((l, i) => add("summary" + (i + 1), "Summary line " + (i + 1), l));
    add("jobTitle", "Job title", j.title); add("company", "Company", j.company); add("jobUrl", "Job link", url(j.url));
    return items;
  }
  function createStore(storage, key) {
    key = key || KEY;
    return {
      load: () => Promise.resolve(storage.get(key)).then((r) => cleanProfile(r && r[key])),
      save: (p) => { const c = cleanProfile(p); return Promise.resolve(storage.set({ [key]: c })).then(() => c); },
      clear: () => Promise.resolve(storage.remove(key)).then(() => undefined)
    };
  }
  function chromeStorage() { return typeof chrome !== "undefined" && chrome.storage && chrome.storage.local ? chrome.storage.local : null; }
  function memoryStorage() {
    const d = {};
    return { get: async (k) => (k in d ? { [k]: JSON.parse(JSON.stringify(d[k])) } : {}), set: async (o) => { Object.keys(o).forEach((k) => { d[k] = JSON.parse(JSON.stringify(o[k])); }); }, remove: async (k) => { delete d[k]; } };
  }
  const api = { KEY, cleanProfile, build, summaryLines, createStore, chromeStorage, memoryStorage };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_quickcopy = api;
})(typeof self !== "undefined" ? self : this);
