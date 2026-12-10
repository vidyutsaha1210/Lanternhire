/* Lanternhire permit finder. Pure functions over country packs (UMD, no DOM, no network). */
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(); else root.LanternhirePermit = factory(); })(typeof self !== "undefined" ? self : this, function () {
  var DISCLAIMER = "Free guidance, not legal advice. Lanternhire summarises official pages and may be out of date or incomplete. Always confirm on the official source and, if needed, ask a licensed immigration adviser.";
  var PURPOSES = ["work", "study", "visit"]; // only 'work' has data today; others return [] until packs add a purpose field
  var SELF = /(without a job offer|no job offer|job[- ]?seeker|self[- ]?sponsor|self[- ]?petition|points|own initiative|do not need (a|an) (employer|job)|not need an employer|opportunity card|golden|exceptional|talent|startup|start-up|founder|investor|graduate|residen)/i;
  var EMP = /(employer|sponsor|job offer|offer of employment|sponsoring|hired|petition|transfer)/i;

  function s(x) { return typeof x === "string" ? x : ""; }
  function routeType(r) {
    var t = (s(r.title) + " " + s(r.applies_when) + " " + s(r.summary));
    var self = SELF.test(t), emp = EMP.test(t);
    if (/employer[- ]?(hired|sponsored)/i.test(r.title || "")) return "employer";
    if (self && !emp) return "self";
    if (emp && !self) return "employer";
    if (self && emp) return /without a job offer|no job offer|job[- ]?seeker|opportunity card|self/i.test(t) ? "self" : "employer";
    return "unknown";
  }
  function rank(r, type) {
    var n = type === "employer" ? 0 : type === "unknown" ? 10 : 20;
    if (r.work_permit === false) n += 50; // not a direct work permit (e.g. job-seeker, residency)
    return n;
  }
  function norm(r, pack) {
    var p = r.processing || {}, type = routeType(r);
    return {
      id: r.id, title: s(r.title), summary: s(r.summary), appliesWhen: s(r.applies_when),
      type: type, typeLabel: type === "employer" ? "Employer-sponsored" : type === "self" ? "Self-sponsored / no employer needed" : "Route",
      directWorkPermit: r.work_permit !== false,
      steps: (r.steps || []).map(function (x) { return { text: s(x.text), source_url: s(x.source_url) }; }),
      documents: (r.documents || []).map(function (x) { return { text: s(x.text), source_url: s(x.source_url) }; }),
      processing: { text: s(p.text) || "Not published on the pages read.", kind: p.kind || "not_published", source_url: s(p.source_url), as_of: p.as_of || null },
      fees: (r.fees || []).map(function (x) { return { text: s(x.text), source_url: s(x.source_url) }; }),
      costNote: s(r.typical_cost_note),
      officialUrl: s(r.official_url),
      lastVerified: p.as_of || pack.checked || pack.updated || null,
      _rank: rank(r, type)
    };
  }
  // pack: parsed country pack. purpose: 'work' (default). Returns {country,name,purpose,disclaimer,lastVerified,caveats,generalDocuments,routes[]}
  function find(pack, purpose) {
    purpose = purpose || "work";
    var out = { country: pack && pack.country || "", name: pack && pack.name || "", purpose: purpose, disclaimer: DISCLAIMER, lastVerified: null, caveats: [], generalDocuments: [], sponsorship: null, routes: [], supported: PURPOSES.indexOf(purpose) === 0 };
    if (!pack || !Array.isArray(pack.routes)) return out;
    out.lastVerified = pack.checked || pack.updated || null;
    out.caveats = (pack.caveats || []).slice();
    out.generalDocuments = (pack.general_documents || []).map(function (x) { return { text: s(x.text), source_url: s(x.source_url) }; });
    out.sponsorship = pack.sponsorship || null;
    if (!out.supported) { out.caveats.unshift("Only work routes are covered for now."); return out; }
    var list = pack.routes.filter(function (r) { return !r.purpose || r.purpose === purpose; }).map(function (r) { return norm(r, pack); });
    list.forEach(function (r, i) { r._i = i; });
    list.sort(function (a, b) { return a._rank - b._rank || a._i - b._i; });
    out.routes = list.map(function (r) { delete r._rank; delete r._i; return r; });
    return out;
  }
  // index: parsed index.json ({countries:[{code,name}]}); returns sorted [{code,name}]
  function countryOptions(index) {
    return ((index && index.countries) || []).map(function (c) { return { code: c.code, name: c.name }; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  // Only allow https links in the UI.
  function safeUrl(u) { return /^https:\/\//i.test(u || "") ? u : ""; }
  return { find: find, countryOptions: countryOptions, routeType: routeType, safeUrl: safeUrl, DISCLAIMER: DISCLAIMER, PURPOSES: PURPOSES };
});
