// Runs the saved-job watch: repeats the sponsor-list lookup and the country-information check for jobs that have an evidence record.
// Works on files shipped inside the extension. No network. getJson(path) -> parsed JSON or null.
(function (root) {
  const E = (typeof module !== "undefined" && module.exports) ? require("./evidence.js") : root.JC_evidence;
  const S = (typeof module !== "undefined" && module.exports) ? require("./sponsor.js") : root.JC_sponsor;
  const CODES = ["us", "uk", "ca", "nl", "fi", "dk", "ie"];
  async function loadLists(getJson, only) { const lists = {}; for (const c of CODES) { if (only && !only.has(c)) continue; lists[c] = await getJson("data/sponsors_" + c + ".json"); } return lists; }
  async function run(tracker, getJson) {
    const jobs = ((tracker && tracker.jobs) || []).filter((j) => j.evidence && j.status !== "closed" && j.status !== "rejected"); const out = {};
    if (!jobs.length) return out;
    const need = new Set(); jobs.forEach((j) => Object.keys(j.evidence.sponsor || {}).forEach((c) => need.add(c)));
    const lists = await loadLists(getJson, need); const idx = (await getJson("packs/countries/index.json")) || { countries: [] };
    jobs.forEach((j) => {
      const sp = S.lookup(j.company, "", lists); const cur = { sponsor: E.sponsorStates(sp.results, {}), pack: null };
      const pc = j.evidence.pack && idx.countries.find((c) => c.code === j.evidence.pack.country);
      if (pc) cur.pack = { country: pc.code, updated: pc.updated, checked: pc.checked, review: !!pc.review };
      const ch = E.changes(j.evidence, cur); if (ch.length) out[j.id] = { lines: ch, cur };
    });
    return out;
  }
  const api = { run };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_watchrun = api;
})(typeof self !== "undefined" ? self : this);
