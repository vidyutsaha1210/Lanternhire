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
  const api = { format, annualise, note, rangeFlag };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_salary = api;
})(typeof self !== "undefined" ? self : this);
