// Company-name normaliser. Must behave exactly like tools/normalize.py (tests/normalize_cases.json is the shared contract).
(function (root) {
  const SUFFIX = new Set(["inc","llc","ltd","limited","plc","corp","corporation","co","company","gmbh","ag","sa","bv","pty","lp","llp","incorporated","pvt","private","pte","srl","spa","nv","sas","sarl","oy","kk","kg","ohg","ulc","se","ab","oyj","abp","as","aps","asa","dac"]);
  function normalizeCompany(name) {
    let s = String(name || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
    s = s.replace(/\ba\/s\b/g, "as");
    s = s.replace(/[.&'\u2019]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
    let w = s.split(" ").filter((x) => x && x !== "and");
    while (w.length && SUFFIX.has(w[w.length - 1])) w.pop();
    if (w.length && w[0] === "the") w.shift();
    return w.join(" ");
  }
  const api = { normalizeCompany };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_normalize = api;
})(typeof self !== "undefined" ? self : this);
