// "Apply first": saved jobs sorted by deal-breakers. Pure functions, on this device only.
(function (root) {
  const node = typeof module !== "undefined" && module.exports;
  const N = node ? require("./nosponsor.js") : root.JC_nosponsor;
  const L = node ? require("./language.js") : root.JC_language;
  const SC = node ? require("./scam.js") : root.JC_scam;
  const P = node ? require("./salary.js") : root.JC_salary;
  const NG = node ? require("./nudges.js") : root.JC_nudges;
  const DAY = 86400000, OLD_DAYS = 180;
  // Pay written in a form the reader cannot turn into figures yet. Saying "no salary" about such an ad would be wrong.
  const PAYHINT = /₹|\bINR\b|\bLPA\b|\blakhs?\b|\bCTC\b|\bRs\.?\s?\d|[£€$]\s?\d{2,3}[,.]?\d{3}|\b\d{1,3}(?:[ ,.]\d{3})+\s?(?:PLN|zł|EUR|CHF)\b|\b(?:PLN|CHF)\s?\d/i;

  // What was seen on the job page. job: the read job (salary already filled from the text where possible).
  function facts(job, x) {
    x = x || {};
    const nosp = N.check(job), lang = L.required(job), scam = SC.flags(job);
    return { pay: P.format(job.salary), payHint: !job.salary && PAYHINT.test(String(job.description || "")), visa: nosp.status, language: lang.language || "", scam: scam.level || "none",
      posted: String(job.datePosted || "").slice(0, 10), stale: x.verdict === "stale", look: x.verdict === "look", onPage: x.verdict === "active",
      listed: x.listed === true ? true : x.listed === false ? false : null, payLow: x.payLow === true, weakFit: x.fit === "weak",
      match: typeof x.match === "number" ? x.match : null, missing: (x.missing || []).slice(0, 3).map((m) => String(m).slice(0, 40)) };
  }
  // Jobs saved before this existed: only the saved ad text is available.
  function fromText(job, text) {
    if (!text) return null;
    const j = { title: job.title, company: job.company, description: text, salary: P.fromText(text) };
    return facts(j, {});
  }
  function judge(j, f, opts) {
    const now = opts.now, needs = !!opts.needsSponsorship, skip = [], check = [], good = [];
    let payNote = ""; // most ads show no pay, so it is told, never a reason to move a job down
    if (j.liveState === "gone") skip.push("The posting looks closed.");
    if (!f) {
      if (!skip.length) check.push("Not checked yet. Open the job and click Lanternhire.");
    } else {
      if (f.stale && j.liveState !== "gone") skip.push("It may be closed. Check the company's own hiring page.");
      if (f.scam === "several") skip.push("Several scam warning signs. Do not pay or share ID or bank details.");
      else if (f.scam !== "none") check.push("One scam warning sign. Read it before you do anything.");
      if (needs && f.visa === "no") skip.push("The ad says it does not sponsor visas, and you said you need it.");
      if (needs && f.payLow) skip.push("The pay shown is under the published figure for the work visa.");
      if (needs && f.visa !== "no" && f.visa !== "yes" && f.listed === false) check.push("Company not found on the official sponsor list under this name.");
      if (!f.pay) payNote = f.payHint ? "Pay is mentioned, but in a form Lanternhire cannot read yet." : "No salary listed. Ask early.";
      if (f.language) check.push("It may need " + f.language + ".");
      if (f.look) check.push("The job needs a closer look.");
      if (f.weakFit) check.push("Your resume covers little of what it asks for.");
      const age = f.posted ? Math.floor((now - Date.parse(f.posted)) / DAY) : NaN;
      if (age > OLD_DAYS) check.push("Open for " + age + " days. Ask whether it is still being filled.");
      if (f.onPage) good.push("on the company's hiring page");
      if (age >= 0 && age <= OLD_DAYS) good.push("posted " + age + (age === 1 ? " day ago" : " days ago"));
      if (needs && f.visa === "yes") good.push("ad mentions visa sponsorship"); else if (needs && f.listed) good.push("company on a sponsor list");
      if (f.pay) good.push("pay shown: " + f.pay);
    }
    const group = skip.length ? "skip" : check.length ? "check" : "apply";
    if (group === "skip") return { group, reasons: skip };
    // The resume match comes first: it is what tells one card from another.
    const pct = f && typeof f.match === "number" ? f.match : j.match, miss = (f && f.missing) || [];
    const match = typeof pct === "number" ? [pct + "% word match with your resume." + (miss.length ? " Not mentioned: " + miss.join(", ") + "." : "")] : [];
    const rest = check.length ? check : good.length ? [good.join(" · ").replace(/^./, (c) => c.toUpperCase()) + "."] : [];
    const reasons = match.concat(rest, payNote || []);
    return { group, reasons: reasons.length ? reasons : ["No deal-breakers found."] };
  }
  // Groups: apply, check, skip. Saved jobs, plus applied ones that are due a follow-up.
  function sort(store, adtext, opts) {
    const out = { apply: [], check: [], skip: [] };
    const due = new Set(NG.due(store, opts.now).map((j) => j.id));
    ((store && store.jobs) || []).forEach((j) => {
      if (j.status === "applied") { if (due.has(j.id)) out.check.push({ job: j, reasons: ["Applied, no update for " + NG.daysSince(j, opts.now) + " days. Follow up, or move on."], followUp: true }); return; }
      if (j.status !== "saved") return;
      const r = judge(j, j.facts || fromText(j, adtext && adtext[j.id]), opts);
      out[r.group].push({ job: j, reasons: r.reasons });
    });
    Object.values(out).forEach((a) => a.sort((x, y) => (y.job.match || 0) - (x.job.match || 0) || y.job.savedAt - x.job.savedAt));
    return out;
  }
  const api = { facts, fromText, judge, sort };
  if (node) module.exports = api; else root.JC_applyfirst = api;
})(typeof self !== "undefined" ? self : this);
