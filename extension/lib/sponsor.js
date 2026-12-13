// Looks the company up in bundled official sponsor lists. A match means the same normalised name, or a
// documented safe variant (subsidiary/region suffix such as "Acme India Pvt Ltd" -> "acme"). Never partial/fuzzy.
//
// EXPORTED API (window.JC_sponsor / module.exports):
//   lookup(company, country, lists) -> { key, variants:[...], results:[{country, status, ...entry, matchType?, matchedKey?}], countryKnown }
//       lists: {us, uk, ca, nl?, fi?, dk?, ie?}: object keyed by normalised name, null = no data. nl/fi/dk/ie are skipped when undefined.
//       status: "listed" | "not_listed" | "no_data". matchType: "exact" | "variant" (variant = looser, show a caution).
//       not_listed results also carry related:[up to 5 listed names that start with the searched name] (a hint only, never counted as a match).
//   countryKey(c) -> "us"|"uk"|"ca"|"nl"|"fi"|"dk"|"ie"|null
//   nameVariants(company) -> [normalised key, then safe fallbacks...]
//   reportWrongMatchUrl(info) -> GitHub "new issue" URL string (no network call). info: {company, country?, lists?:[..]|results?:[..]}
//   buildReport(info) -> {title, body} used by the URL builder. Only the company name and the matched lists are included.
//   REPORT_REPO -> the single config constant ("vidyutsaha1210/lanternhire"); change it here only.
(function (root) {
  const N = (typeof module !== "undefined" && module.exports) ? require("./normalize.js") : root.JC_normalize;
  const REPORT_EMAIL = "vidyut.saha12@gmail.com"; // the contact already shown on the site
  const REPORT_REPO = "vidyutsaha1210/lanternhire";
  const COUNTRY = { US: "us", USA: "us", "UNITED STATES": "us", GB: "uk", UK: "uk", "UNITED KINGDOM": "uk", CA: "ca", CAN: "ca", CANADA: "ca",
    NL: "nl", NLD: "nl", NETHERLANDS: "nl", "THE NETHERLANDS": "nl", HOLLAND: "nl",
    FI: "fi", FIN: "fi", FINLAND: "fi", DK: "dk", DNK: "dk", DENMARK: "dk", IE: "ie", IRL: "ie", IRELAND: "ie" };
  const ORDER = ["us", "uk", "ca", "nl", "fi", "dk", "ie"];
  const OPTIONAL = new Set(["nl", "fi", "dk", "ie"]); // older bundles lack these files: skipped when the list is undefined
  // Trailing words that only say which regional arm / division a subsidiary is.
  const GEO = new Set(["india", "uk", "usa", "us", "canada", "netherlands", "nederland", "finland", "denmark", "ireland", "europe", "emea", "apac", "global", "international", "worldwide", "americas"]);
  const MIN_LEN = 3; // never fall back to a key shorter than this
  function countryKey(c) { return COUNTRY[String(c || "").trim().toUpperCase()] || null; }
  // Which sponsor lists the popup needs to read for a job. A known country with a list: only that list. A known country without one: none. Country unknown: all, to be read together.
  function listsToLoad(country) {
    const k = countryKey(country);
    if (k) return [k];
    return String(country || "").trim() ? [] : ORDER.slice();
  }
  function nameVariants(company) {
    const key = N.normalizeCompany(company); if (!key) return [];
    const out = [key]; let w = key.split(" ");
    while (w.length > 1 && GEO.has(w[w.length - 1])) { w = w.slice(0, -1); const k = w.join(" "); if (k.length >= MIN_LEN && out.indexOf(k) < 0) out.push(k); }
    return out;
  }
  // Not a match: only names that START with the searched name plus a space (e.g. "amazon" -> "amazon web services"), shown so the
  // user can judge whether the listed entity is the same company. Needs a name of 4+ characters; at most 5 are returned.
  function relatedNames(list, key) {
    if (!key || key.length < 4) return [];
    const p = key + " "; const out = [];
    for (const k in list) { if (Object.prototype.hasOwnProperty.call(list, k) && k.startsWith(p)) { out.push(k); if (out.length >= 5) break; } }
    return out;
  }
  function lookup(company, country, lists) {
    const variants = nameVariants(company); const key = variants[0] || ""; const out = [];
    const want = countryKey(country);
    if (!want && String(country || "").trim()) return { key, variants, results: [], countryKnown: false }; // a job in a country with no list: a listing in another country says nothing about it
    ORDER.forEach((c) => {
      if (want && c !== want) return;
      const list = lists[c];
      if (list === undefined && OPTIONAL.has(c)) return;
      if (!list) { out.push({ country: c, status: "no_data" }); return; }
      let hit = null, used = null;
      for (let i = 0; i < variants.length && !hit; i++) { const h = Object.prototype.hasOwnProperty.call(list, variants[i]) ? list[variants[i]] : null; if (h) { hit = h; used = variants[i]; } }
      out.push(hit ? Object.assign({ country: c, status: "listed", matchType: used === key ? "exact" : "variant", matchedKey: used }, hit) : { country: c, status: "not_listed", related: relatedNames(list, key) });
    });
    return { key, variants, results: out, countryKnown: !!want };
  }
  function buildReport(info) {
    info = info || {}; const company = String(info.company || "").replace(/\s+/g, " ").trim().slice(0, 200);
    let lists = info.lists;
    if (!lists && Array.isArray(info.results)) lists = info.results.filter((r) => r && r.status === "listed").map((r) => r.country + (r.matchType === "variant" ? " (variant: " + r.matchedKey + ")" : ""));
    lists = (lists || []).map((x) => String(x).slice(0, 60));
    const title = "Wrong sponsor match: " + (company || "(unknown company)");
    const body = ["**Company name shown on the job page:** " + (company || "(unknown)"),
      "**Sponsor list(s) matched:** " + (lists.length ? lists.join(", ") : "(none)"),
      "", "**What is wrong?** (e.g. different company with a similar name / company is listed but was not matched)", "", "_No other data is sent by the extension._"].join("\n");
    return { title, body };
  }
  function reportWrongMatchUrl(info) {
    const r = buildReport(info);
    return "https://github.com/" + REPORT_REPO + "/issues/new?labels=" + encodeURIComponent("wrong-match") + "&title=" + encodeURIComponent(r.title) + "&body=" + encodeURIComponent(r.body);
  }
  function reportWrongMatchMailto(info) {
    const r = buildReport(info);
    return "mailto:" + REPORT_EMAIL + "?subject=" + encodeURIComponent(r.title) + "&body=" + encodeURIComponent(r.body.replace(/\*\*/g, "").replace(/_No other data is sent by the extension\._/, "Only what is written above is in this email."));
  }
  const api = { reportWrongMatchMailto, REPORT_EMAIL, lookup, countryKey, listsToLoad, nameVariants, buildReport, reportWrongMatchUrl, REPORT_REPO };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_sponsor = api;
})(typeof self !== "undefined" ? self : this);
