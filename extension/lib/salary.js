// Pay range helpers. Reads job.salary = {min,max,currency,period} (from schema.org baseSalary). Pure, on-device.
(function (root) {
  const PER = { HOUR: "an hour", DAY: "a day", WEEK: "a week", MONTH: "a month", YEAR: "a year" };
  const MULT = { HOUR: 2080, DAY: 260, WEEK: 52, MONTH: 12, YEAR: 1 }; // 40h week, 5-day week, 52 weeks: a rough guide only
  function money(n, cur) {
    try { return new Intl.NumberFormat("en-US", cur ? { style: "currency", currency: cur, maximumFractionDigits: n % 1 ? 2 : 0 } : { maximumFractionDigits: 2 }).format(n); }
    catch (e) { return (cur ? cur + " " : "") + n.toLocaleString("en-US"); }
  }
  function valid(s) { return !!s && typeof s === "object" && isFinite(s.min) && s.min > 0 && isFinite(s.max) && s.max >= s.min; }
  function format(s) {
    if (!valid(s)) return "";
    const a = money(s.min, s.currency), b = money(s.max, s.currency);
    const body = s.min === s.max ? a : a + " to " + b;
    return body + (PER[s.period] ? " " + PER[s.period] : "");
  }
  // Yearly equivalent when the period is known; assumes 40 hours a week and 52 weeks. Returns null if unknown.
  function annualise(s) {
    if (!valid(s) || !MULT[s.period]) return null;
    const m = MULT[s.period];
    return { min: Math.round(s.min * m), max: Math.round(s.max * m), currency: s.currency || "", period: "YEAR", assumption: s.period === "YEAR" ? "" : "Assumes a 40-hour week and 52 weeks a year." };
  }
  function note(job) {
    const s = job && job.salary;
    if (!valid(s)) return "No pay range is shown in this posting.";
    return "The posting shows pay of " + format(s) + ".";
  }
  // A very wide range (top more than twice the bottom) says little about what the job really pays. A plain heads-up, never a verdict.
  function rangeFlag(job) {
    const s = job && job.salary;
    if (!valid(s) || s.min === s.max || s.max < 2 * s.min) return "";
    return "The pay range is very wide (" + format(s) + "), so it says little about what this job really pays. Ask what the role pays before you spend time on it.";
  }
  // A pay range written in the ad's own words. Only a range with a currency, next to a pay word, is read: funding rounds,
  // budgets and revenue figures are left alone.
  const CUR = { "£": "GBP", "€": "EUR", "$": "USD", GBP: "GBP", EUR: "EUR", USD: "USD", CHF: "CHF", CAD: "CAD", PLN: "PLN" };
  const RANGE = /(£|€|\$|\b(?:GBP|EUR|USD|CHF|CAD|PLN)\s?)(\d{1,3}(?:[,.]\d{3})+|\d{1,6})(\s?k\b)?\s*(-|–|—|\bto\b|\band\b)\s*(£|€|\$|(?:GBP|EUR|USD|CHF|CAD|PLN)\s?)?\s*(\d{1,3}(?:[,.]\d{3})+|\d{1,6})(\s?k\b)?/gi;
  // The pay word has to sit in the same sentence before the range, or the words straight after it have to say per what.
  const PAYBEFORE = /(?:\bsalary\b|\bcompensation\b|\bpay (?:range|band|scale|of)\b|\bpay\s*[:–-]|\bbase\b|\bOTE\b|\b(?:hourly|day|daily) rate\b)[^]{0,60}$/i;
  const OTHERMONEY = /\b(?:referral|budgets?|revenue|stipend|sav(?:e|es|ing|ings)|suppliers?|allowance|bonus (?:pay|of))\b/i;
  const AFTER = /^\s*(?:(?:gross|base|OTE)\s+)?(?:(?:per|an?|each|\/)\s*(hour|day|month|year|annum)\b|(hourly|daily|monthly|annually)\b)/i;
  // "£85,000 - £110,000 base salary": the pay word straight after the range counts too.
  const NAMED = /^\s*(?:(?:gross|annual|basic|base)\s+)*(?:salary|compensation|base|OTE)\b/i;
  function fromText(text) {
    const t = String(text || "").slice(0, 20000); RANGE.lastIndex = 0; let m;
    while ((m = RANGE.exec(t))) {
      const num = (d, k) => parseFloat(d.replace(/[,.](?=\d{3}(\D|$))/g, "")) * (k ? 1000 : 1);
      const max = num(m[6], m[7]), min = num(m[2], m[3] || (m[7] && m[2].length <= 3 ? m[7] : ""));
      const before = t.slice(Math.max(0, m.index - 120), m.index).split(/[.!?;]\s+|\n/).pop(), after = t.slice(m.index + m[0].length, m.index + m[0].length + 60);
      // "salary $120,000 and 401k" is not a range: "and" needs "between" or a currency on the second figure.
      if (/^and$/i.test(m[4]) && !m[5] && !/\bbetween\b[^]{0,10}$/i.test(before)) continue;
      if (/^\s*(?:m|bn|b|million|billion)\b/i.test(after) || !(min > 0 && max >= min && max <= 5000000 && max <= min * 6)) continue;
      const tail = AFTER.exec(after);
      if (OTHERMONEY.test(before) || !(PAYBEFORE.test(before) || tail || NAMED.test(after))) continue;
      const word = tail ? (tail[1] || tail[2]).toLowerCase() : /\bhourly (?:rate|pay)\b/i.test(before) ? "hour" : /\b(?:day|daily) rate\b/i.test(before) ? "day" : "";
      const period = /^hour/.test(word) ? "HOUR" : /^(?:day|daily)/.test(word) ? "DAY" : /^month/.test(word) ? "MONTH" : /^(?:year|annum|annually)/.test(word) || min >= 15000 ? "YEAR" : "";
      if (((period === "HOUR" || period === "DAY") && min >= 15000) || (!period && max < 1000)) continue;
      return { min, max, currency: CUR[(m[1]).trim().toUpperCase()] || "", period };
    }
    return null;
  }
  const api = { format, annualise, note, rangeFlag, fromText };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_salary = api;
})(typeof self !== "undefined" ? self : this);
