// Matches the job's country to a pack in the index (by 2-letter code or by name). Pure; no network.
(function (root) {
  const ALIAS = { GB: "uk", UK: "uk", "UNITED KINGDOM": "uk", "GREAT BRITAIN": "uk", ENGLAND: "uk", SCOTLAND: "uk", WALES: "uk", USA: "us", "UNITED STATES": "us", "UNITED STATES OF AMERICA": "us", "U.S.": "us", "U.S.A.": "us",
    UAE: "ae", "UNITED ARAB EMIRATES": "ae", "SOUTH KOREA": "kr", KOREA: "kr", "REPUBLIC OF KOREA": "kr", CZECHIA: "cz", "CZECH REPUBLIC": "cz", DEUTSCHLAND: "de", NEDERLAND: "nl", "THE NETHERLANDS": "nl", HOLLAND: "nl", SCHWEIZ: "ch", ÖSTERREICH: "at", ESPAÑA: "es", ITALIA: "it", NIPPON: "jp" };
  function guess(country, index) {
    const c = String(country || "").trim().toUpperCase(); if (!c) return null;
    const list = (index && index.countries) || [];
    if (ALIAS[c] && list.some((x) => x.code === ALIAS[c])) return ALIAS[c];
    const lc = c.toLowerCase(); let hit = list.find((x) => x.code === lc || x.name.toUpperCase() === c); return hit ? hit.code : null;
  }
  const api = { guess };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_countries = api;
})(typeof self !== "undefined" ? self : this);
