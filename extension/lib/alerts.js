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
  // Searches in India open the Indian sites.
  const INDIA = /\b(india|bangalore|bengaluru|chennai|mumbai|pune|hyderabad|delhi|noida|gurgaon|gurugram|kolkata|nagpur|jaipur|kochi|indore|ahmedabad|coimbatore|lucknow|chandigarh)\b/i;
  const NAUKRI = { id: "naukri", name: "Naukri", url: (q) => { const words = q.replace(/"/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); return "https://www.naukri.com/" + (words || "jobs") + "-jobs-in-india"; } };
  // LinkedIn can drop a typed country when you are signed in; its own country number keeps it.
  const GEO = new Map([["india", "102713980"], ["united states", "103644278"]]);
  // Country sites, as listed by Indeed (indeed.com/worldwide) and Jooble (jooble.org footer), read 2026-12-26.
  const set = (s) => new Set(s.split(" "));
  const INDEED = set("AE AR AT AU BE BH BR CA CH CL CN CO CR CZ DE DK EC EG ES FI FR GB GR HK HU ID IE IL IN IT JP KR KW LU MA MX MY NG NL NO NZ OM PA PE PH PK PL PT QA RO SA SE SG TH TR TW UA US UY VE VN ZA");
  const JOOBLE = set("AE AR AT AU AZ BA BE BG BH BR CA CH CL CO CR CZ DE DK DO EC EG ES FI FR GB GR HK HR HU ID IE IN IT JP KR KW KZ MA MX MY NG NL NO NZ PE PH PK PL PR PT QA RO RS SA SE SG SK SV TH TR TW UA US UY UZ ZA");
  const sub = (code, names) => (code === "US" ? "" : code === "GB" ? "uk" : names[code] || code.toLowerCase());
  // A country site already covers its whole country, so a bare country name is left out of the search.
  const WHOLE = /^(the )?(australia|austria|belgium|canada|czechia|czech republic|denmark|finland|france|germany|india|ireland|italy|japan|luxembourg|malaysia|netherlands|new zealand|norway|poland|portugal|qatar|saudi arabia|singapore|spain|sweden|switzerland|united arab emirates|uae|united kingdom|uk|united states|usa)$/i;
  function countryOf(l) {
    if (!l) return null;
    if (INDIA.test(l)) return "IN";
    const C = typeof require === "function" && typeof module !== "undefined" ? require("./countries.js") : root.JC_countries;
    return C ? C.fromLocation(l) : null;
  }
  // The link on one board for one search, or null when the board has no site for that country.
  function linkFor(b, q, l, code) {
    if (b.id === "linkedin") {
      if (GEO.has(l.toLowerCase())) return b.url(q, l) + "&geoId=" + GEO.get(l.toLowerCase());
      // Signed in, LinkedIn showed India for "Germany" sent as a location; the place typed into the search words is honoured.
      // Signed in, "in Czechia" returned jobs in the Dominican Republic; "Czech Republic" returns Czech jobs (both seen 2026-12-26).
      return code ? b.url(q + " in " + l.replace(/\bczechia\b/i, "Czech Republic"), "") : b.url(q, l);
    }
    if (b.id === "ziprecruiter" && code && code !== "US" && code !== "CA") return null;
    if (!code || (b.id !== "indeed" && b.id !== "jooble")) return b.url(q, l);
    if (!(b.id === "indeed" ? INDEED : JOOBLE).has(code)) return null;
    const s = sub(code, b.id === "indeed" ? { MY: "malaysia" } : { JP: "ja" });
    const url = b.url(q, WHOLE.test(l) ? "" : l);
    return b.id === "indeed" ? url.replace("//www.indeed.com/", "//" + (s || "www") + ".indeed.com/") : url.replace("//jooble.org/", "//" + (s ? s + "." : "") + "jooble.org/");
  }
  const links = (x) => { const q = query(x), l = clip(x.location, 80), code = countryOf(l);
    const out = BOARDS.map((b) => ({ id: b.id, name: b.name, url: linkFor(b, q, l, code) })).filter((b) => b.url);
    return code === "IN" ? out.concat([{ id: NAUKRI.id, name: NAUKRI.name, url: NAUKRI.url(q) }]) : out; };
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
