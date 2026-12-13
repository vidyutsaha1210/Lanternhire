// Turns the signals into an honest verdict. It is a judgement from public clues, never proof, and it says why.
(function (root) {
  const DAY = 86400000;
  function parseDate(s) { const t = Date.parse(s); return isNaN(t) ? null : t; }
  // job: from extract; ctx: {now, onSite:{status:'found'|'not_found'|'unknown', where?}, repost:{count}}
  function evaluate(job, ctx) {
    const now = ctx.now || Date.now(); const signals = [];
    const add = (id, kind, text) => signals.push({ id, kind, text }); // kind: good | caution | bad | info
    const posted = parseDate(job.datePosted), until = parseDate(job.validThrough);
    if (until != null && until < now) add("expired", "bad", "The posting's own end date has passed (" + job.validThrough.slice(0, 10) + ").");
    if (posted != null) {
      const age = Math.floor((now - posted) / DAY);
      if (age < 0) add("age", "info", "The posted date is in the future, so it was not used.");
      else if (age <= 30) add("age", "good", "Posted " + age + " day" + (age === 1 ? "" : "s") + " ago.");
      else if (age <= 60) add("age", "info", "Posted " + age + " days ago.");
      else if (age <= 90) add("age", "caution", "Posted " + age + " days ago. Jobs this old are often already filled or on hold.");
      else add("age", "bad", "Posted " + age + " days ago. Jobs this old are rarely still open.");
      job._age = age;
    } else add("age", "info", "The page does not say when the job was posted.");
    const os = ctx.onSite || { status: "unknown" };
    if (os.status === "found") add("onsite", "good", "Found on the company's own hiring page" + (os.where ? " (" + os.where + ")" : "") + ".");
    else if (os.status === "not_found" && os.certain !== false) add("onsite", job._age != null && job._age > 30 ? "bad" : "caution", "The company's own hiring page was checked and does not list this job" + (os.where ? " (" + os.where + ")" : "") + ".");
    else add("onsite", "info", "Could not confirm on the company's own hiring page" + (os.reason ? " (" + os.reason + ")" : "") + ".");
    if (ctx.repost && ctx.repost.count >= 2) add("repost", "caution", "You have seen this company post this title " + ctx.repost.count + " times, weeks apart. Re-posting is a common ghost-job sign.");
    const bad = signals.filter((s) => s.kind === "bad").length, caution = signals.filter((s) => s.kind === "caution").length;
    const good = signals.filter((s) => s.kind === "good").length;
    const checked = signals.some((s) => (s.id === "onsite" && s.kind !== "info") || (s.id === "age" && s.kind !== "info") || s.id === "expired");
    let verdict, label;
    if (!checked) { verdict = "unclear"; label = "Can't verify"; }
    else if (bad >= 1) { verdict = "stale"; label = "Likely stale"; }
    else if (caution >= 1) { verdict = "look"; label = "Needs a closer look"; }
    else if (good >= 1) { verdict = "active"; label = "Looks active"; }
    else { verdict = "unclear"; label = "Can't verify"; }
    return { verdict, label, signals, note: "This is a judgement from public clues, not proof. A job can be real and old, or fake and new." };
  }
  const api = { evaluate };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_score = api;
})(typeof self !== "undefined" ? self : this);
