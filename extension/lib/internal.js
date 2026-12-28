// Clues that a job may already be earmarked for someone inside. Clues only: nobody outside the company can know.
(function (root) {
  const DAY = 86400000;
  function clues(job, ctx) {
    const out = []; const d = String(job.description || "");
    if (/\binternal (candidates?|applicants?|only|posting|transfer)\b|\b(?:open to|only for|limited to) (?:current|existing) (?:employees?|staff)\b|\b(?:current|existing) (?:employees?|staff) (?:only\b|(?:are )?(?:encouraged|invited) to apply|may apply)|\bopen to internal\b/i.test(d)) out.push("The text mentions internal or current-employee candidates.");
    const p = Date.parse(job.datePosted), v = Date.parse(job.validThrough);
    if (!isNaN(p) && !isNaN(v) && v - p >= 0 && v - p <= 7 * DAY) out.push("The application window is very short (" + Math.max(1, Math.round((v - p) / DAY)) + " days), which can mean a formality.");
    if (ctx && ctx.repost && ctx.repost.count >= 2) out.push("This company has posted the same title " + ctx.repost.count + " times in what you have seen.");
    if (/\b(perm|labor certification|prevailing wage)\b/i.test(d)) out.push("The text mentions a labour-certification process, where an ad is a legal step for a person already chosen.");
    return { level: out.length >= 2 ? "several" : out.length === 1 ? "some" : "none", clues: out, note: "These are clues, not proof. Only the company knows who it has in mind." };
  }
  const api = { clues };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_internal = api;
})(typeof self !== "undefined" ? self : this);
