// "What this ad leaves out": details a job ad must state by law. Ontario only for now. Pure, on this device.
// Source (read 26 Dec 2026): https://www.ontario.ca/document/your-guide-employment-standards-act-0/requirements-related-publicly-advertised-job
// Ads posted from 1 Jan 2026 by employers with 25 or more staff must give the expected pay (not required above $200,000)
// and say whether there is an existing vacancy. The AI-use statement is left out on purpose: silence may mean no AI is used.
(function (root) {
  const URL_ON = "https://www.ontario.ca/document/your-guide-employment-standards-act-0/requirements-related-publicly-advertised-job";
  const FROM = "2026-01-01", MIN_TEXT = 500; // a shorter text is likely only part of the ad
  // A range is read by salary.js. A single figure counts only next to a pay word or "per hour/year", so revenue or bonus money does not.
  const AMT = "(?:\\$|\\bCAD)\\s?\\d[\\d,. ]*k?\\b(?!\\s*(?:million|billion|m\\b|bn\\b))";
  const PAY = new RegExp("(?:\\b(?:salary|wage|compensation|hourly rate|rate of pay|pay(?:s|ing)?(?: rate)?)\\b[^.\\n]{0,60}?" + AMT + ")|(?:" + AMT + "\\s*(?:(?:per|an?|\\/)\\s*(?:hour|hr|year|annum|week|month)\\b|hourly\\b|annually\\b))|\\d[\\d,. ]*\\$\\s*(?:\\/|per |de l)", "i");
  const readRange = (t) => { const S = typeof module !== "undefined" && module.exports ? require("./salary.js") : root.JC_salary; return S.fromText(t); };
  const VACANCY = /\bvacanc|\bvacant\b|\b(?:existing|current|new) (?:position|role|opening|headcount)\b|\b(?:position|role|opening) is (?:currently )?(?:open|available)\b|\btalent (?:pool|pipeline|community)\b|\bfuture (?:opportunit|opening)|\bbackfill/i;
  function inOntario(job) {
    const country = String(job.country || "").trim().toLowerCase();
    if (country && !["ca", "can", "canada"].includes(country)) return false;
    if (/^(on|ontario)$/i.test(String(job.region || "").trim())) return true;
    const place = String(job.city || "");
    return /,\s*ON\b/.test(place) || /,\s*Ontario\b/i.test(place);
  }
  // null when the check does not apply, else { missing: [...], url }.
  function check(job) {
    if (!job || !inOntario(job)) return null;
    const posted = String(job.datePosted || "").slice(0, 10), text = String(job.description || "");
    if ((posted && posted < FROM) || text.length < MIN_TEXT) return null;
    const missing = [];
    if (!job.salary && !job.hasSalary && !PAY.test(text) && !readRange(text)) missing.push("Expected pay or a pay range: not found in the ad text");
    if (!VACANCY.test(text)) missing.push("Whether this is for a vacancy that exists now: not found in the ad text");
    return { missing, url: URL_ON };
  }
  const api = { check, inOntario };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_adgaps = api;
})(typeof self !== "undefined" ? self : this);
