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
      else if (age <= 30) add("age", "info", "Posted " + age + " day" + (age === 1 ? "" : "s") + " ago. A recent date alone does not show that the job is still open.");
      else add("age", "info", "Posted " + age + " days ago. A posting's age alone does not show that the job is closed, so it is not counted against it.");
      job._age = age;
    } else add("age", "info", "The page does not say when the job was posted.");
    const os = ctx.onSite || { status: "unknown" };
    const v = os.verification || {}; const how = v.text ? " Evidence: " + v.text + "." : "";
    let level; // verified (found, high) | name (found, medium) | board (found, low or no ownership proof) | absent | unknown
    if (os.status === "found" && v.confidence === "high") { level = "verified"; add("onsite", "good", "Found on the company's own hiring page" + (os.where ? " (" + os.where + ")" : "") + "." + how); }
    else if (os.status === "found" && v.confidence === "medium") { level = "name"; add("onsite", "info", "Found on a hiring page" + (os.where ? " (" + os.where + ")" : "") + " that may be the company's, but ownership is not confirmed." + how); }
    else if (os.status === "found") { level = "board"; add("onsite", "info", "The job is listed on a hiring board" + (os.where ? " (" + os.where + ")" : "") + ", but it is not confirmed that the board belongs to the company." + how); }
    else if (os.status === "not_found" && os.certain !== false) { level = "absent"; add("onsite", job._age != null && job._age > 30 ? "bad" : "caution", (v.confidence === "high" ? "The company's own hiring page was checked and does not list this job" : "The hiring board this page is on no longer lists this job") + (os.where ? " (" + os.where + ")" : "") + "." + how); }
    else { level = "unknown"; add("onsite", "info", "Could not confirm on the company's own hiring page" + (os.reason ? " (" + os.reason + ")" : "") + "."); }
    if (ctx.repost && ctx.repost.count >= 2) add("repost", "caution", "You have seen this company post this title " + ctx.repost.count + " times, weeks apart. Re-posting is a common ghost-job sign.");
    const expired = signals.some((x) => x.id === "expired");
    const recent = job._age != null && job._age >= 0 && job._age <= 30;
    const repost = signals.some((x) => x.id === "repost");
    // Verdicts: stale = an official end date has passed, or the job is missing from the company's own page (old, or no date).
    // Positive verdicts need evidence about the hiring page; a recent date alone only gives "recent, verification incomplete".
    let verdict, label;
    if (expired) { verdict = "stale"; label = "Likely closed: its end date has passed"; }
    else if (level === "absent" && !recent) { verdict = "stale"; label = "Likely closed: not on the company's own page"; }
    else if (level === "absent" || repost) { verdict = "look"; label = "Needs a closer look"; }
    else if (level === "verified") { verdict = "active"; label = "Looks active"; }
    else if (level === "name") { verdict = "listed"; label = "Listed on a hiring page matching the company name"; }
    else if (level === "board") { verdict = "listed"; label = "Listed on its hiring board \u2014 company not confirmed"; }
    else if (recent) { verdict = "recent"; label = "Recently posted \u2014 verification incomplete"; }
    else { verdict = "unclear"; label = "Can't verify"; }
    return { verdict, label, signals, level, age: job._age == null ? null : job._age, note: "This is a judgement from public clues, not proof. A job can be real and old, or fake and new." };
  }
  const api = { evaluate };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_score = api;
})(typeof self !== "undefined" ? self : this);
