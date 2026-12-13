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
  // The country a place text points to, when the page itself gives none (Lever, Greenhouse, LinkedIn and Indeed publish only a city or region). Returns a 2-letter code, or null if the text names no country or more than one.
  const NAMES = { "UNITED STATES": "US", USA: "US", "U.S.": "US", "U.S.A.": "US", "UNITED KINGDOM": "GB", UK: "GB", ENGLAND: "GB", SCOTLAND: "GB", WALES: "GB", "NORTHERN IRELAND": "GB", CANADA: "CA", CAN: "CA", NETHERLANDS: "NL", "THE NETHERLANDS": "NL", FINLAND: "FI", DENMARK: "DK", IRELAND: "IE", GERMANY: "DE", DEUTSCHLAND: "DE", FRANCE: "FR", POLAND: "PL", POLSKA: "PL", SPAIN: "ES", ITALY: "IT", PORTUGAL: "PT", SWEDEN: "SE", NORWAY: "NO", AUSTRIA: "AT", SWITZERLAND: "CH", BELGIUM: "BE", AUSTRALIA: "AU", "NEW ZEALAND": "NZ", INDIA: "IN", SINGAPORE: "SG", JAPAN: "JP", "UNITED ARAB EMIRATES": "AE", UAE: "AE", ISRAEL: "IL", BRAZIL: "BR", MEXICO: "MX", ROMANIA: "RO", CZECHIA: "CZ", "CZECH REPUBLIC": "CZ", HUNGARY: "HU", LITHUANIA: "LT", LATVIA: "LV", ESTONIA: "EE", UKRAINE: "UA", TURKEY: "TR", "SOUTH AFRICA": "ZA", "SOUTH KOREA": "KR", IRELAND_: "IE" };
  const US_ST = new Set("AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split(" "));
  const CA_PR = new Set("ON BC QC AB NS NB MB SK PE NL".split(" "));
  function fromLocation(text) {
    const t = String(text || "").slice(0, 400); if (!t.trim()) return null;
    const found = new Set(); const up = t.toUpperCase();
    for (const k of Object.keys(NAMES)) { if (k.endsWith("_")) continue; const i = up.indexOf(k); if (i < 0) continue; const before = i === 0 ? " " : up[i - 1], after = i + k.length >= up.length ? " " : up[i + k.length]; if (!/[A-Z0-9\u00C0-\u024F]/.test(before) && !/[A-Z0-9\u00C0-\u024F]/.test(after)) found.add(NAMES[k]); }
    // "City, ST" at the end of a place: a US state or Canadian province code
    const re = /,\s*([A-Z]{2})(?=\s*(?:$|[;|\/(]|\d))/g; let m;
    while ((m = re.exec(t)) !== null) { if (US_ST.has(m[1])) found.add("US"); else if (CA_PR.has(m[1])) found.add("CA"); }
    return found.size === 1 ? [...found][0] : null;
  }
  const api = { guess, fromLocation };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_countries = api;
})(typeof self !== "undefined" ? self : this);
