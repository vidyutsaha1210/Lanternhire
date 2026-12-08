// Saved searches ("job alerts") without a server: we store the search and build one-click links to public job-board search pages.
// Nothing is fetched. A "last checked" reminder shows when a search has not been opened for STALE_DAYS.
(function (root) {
  const STALE_DAYS = 7; // the one place to change the reminder window
  const MAX = 30, DAY = 86400000;
  const clip = (s, n) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n);
  const e = encodeURIComponent;
  const BOARDS = [
    { id: "linkedin", name: "LinkedIn", url: (q, l) => "https://www.linkedin.com/jobs/search/?keywords=" + e(q) + (l ? "&location=" + e(l) : "") + "&f_TPR=r604800" },
    { id: "indeed", name: "Indeed", url: (q, l) => "https://www.indeed.com/jobs?q=" + e(q) + (l ? "&l=" + e(l) : "") + "&fromage=7" },
    { id: "google", name: "Google Jobs", url: (q, l) => "https://www.google.com/search?q=" + e(q + " jobs" + (l ? " " + l : "")) + "&ibp=htl;jobs" },
    { id: "glassdoor", name: "Glassdoor", url: (q, l) => "https://www.glassdoor.com/Job/jobs.htm?sc.keyword=" + e(q) + (l ? "&locKeyword=" + e(l) : "") },
    { id: "ziprecruiter", name: "ZipRecruiter", url: (q, l) => "https://www.ziprecruiter.com/jobs-search?search=" + e(q) + (l ? "&location=" + e(l) : "") },
    { id: "jooble", name: "Jooble", url: (q, l) => "https://jooble.org/SearchResult?ukw=" + e(q) + (l ? "&rgns=" + e(l) : "") },
  ];
  const searches = (s) => (s && Array.isArray(s.searches) ? s.searches : []);
  const empty = () => ({ searches: [] });
  const keyOf = (x) => [x.keywords, x.location, x.company].map((v) => String(v || "").toLowerCase()).join("|");
  function idOf(key) { let h = 5381; for (let i = 0; i < key.length; i++) h = (Math.imul(h, 33) ^ key.charCodeAt(i)) >>> 0; return "s" + h.toString(36); }
  // Search words: keywords plus the company (quoted) when given.
  const query = (x) => [clip(x.keywords, 120), x.company ? '"' + clip(x.company, 80) + '"' : ""].filter(Boolean).join(" ");
  const links = (x) => BOARDS.map((b) => ({ id: b.id, name: b.name, url: b.url(query(x), clip(x.location, 80)) }));
  function add(store, input, now) {
    const x = { keywords: clip(input && input.keywords, 120), location: clip(input && input.location, 80), company: clip(input && input.company, 80) };
    if (!x.keywords && !x.company) return store || empty();
    const id = idOf(keyOf(x)), arr = searches(store);
    if (arr.some((s) => s.id === id)) return Object.assign({}, store, { searches: arr.slice() });
    let next = arr.concat([Object.assign({ id, createdAt: now, lastOpened: null }, x)]);
    while (next.length > MAX) next = next.slice(1);
    return Object.assign({}, store || {}, { searches: next });
  }
  const remove = (store, id) => Object.assign({}, store || {}, { searches: searches(store).filter((s) => s.id !== id) });
  const markOpened = (store, id, now) => Object.assign({}, store || {}, { searches: searches(store).map((s) => (s.id === id ? Object.assign({}, s, { lastOpened: now }) : s)) });
  const lastSeen = (s) => s.lastOpened || s.createdAt || 0;
  function stale(store, now, days) { const d = days == null ? STALE_DAYS : days; return searches(store).filter((s) => now - lastSeen(s) >= d * DAY); }
  const staleCount = (store, now, days) => stale(store, now, days).length;
  const list = (store) => searches(store).slice().sort((a, b) => b.createdAt - a.createdAt);
  const api = { STALE_DAYS, MAX, BOARDS, empty, add, remove, markOpened, stale, staleCount, list, links, query, lastSeen };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_alerts = api;
})(typeof self !== "undefined" ? self : this);
