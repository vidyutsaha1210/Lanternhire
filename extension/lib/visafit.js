// "How does this job fit the visa conditions?" Pure, on-device. It reports published conditions met or missed; it is never a chance of approval.
// Salary comes from packs/pay.json, other conditions from packs/eligibility.json (official page and read date for each).
(function (root) {
  const Pay = (typeof module !== "undefined" && module.exports) ? require("./paycheck.js") : null;
  const CLOSE = 0.9; // within 10% under the lowest figure: worth asking about pay
  const LABEL = { meets: "Salary condition met", depends: "Depends on which rule applies to you", close: "Salary a little short", below: "Salary too low as advertised", unknown: "Cannot tell from this posting" };
  const BARS = { meets: 3, depends: 2, close: 1, below: 1, unknown: 0 };

  // job: {code, salary:{min,max,currency,period}, sponsorListed: true|false|null}; me: {degree:"none"|"bachelor"|"master"|"phd"|"", studiedThere, recentGraduate, age}
  function assess(pay, rules, job, me, today) {
    const P = Pay || root.JC_paycheck, c = pay && pay.countries && pay.countries[job.code], r = (rules && rules.countries && rules.countries[job.code]) || {};
    if (!c) return null;
    me = me || {};
    const out = { state: "unknown", country: c.name, visa: c.visa, lines: [], notes: [], links: [] };
    const s = job.salary, per = s && (s.period === "YEAR" || s.period === "MONTH") ? s.period.toLowerCase() : "";
    if (!s || !(s.min > 0)) out.lines.push("The posting shows no pay. Ask for the salary before you spend time on it.");
    else if (s.currency !== c.currency || !per) out.lines.push("The pay shown is not in " + c.currency + " a month or a year, so it cannot be compared.");
    else {
      // The top of the advertised range is the most this job can pay.
      const top = P.check(pay, job.code, s.max >= s.min ? s.max : s.min, per, today, me.age), low = P.check(pay, job.code, s.min, per, today, me.age);
      if (top.state === "meets" || top.state === "depends") {
        out.state = low.state === "meets" ? "meets" : "depends";
        out.lines.push(out.state === "meets" ? "The whole pay range reaches the published figure." : "Part of the pay range, or a lower rule only, reaches the published figure.");
      } else if (top.state === "below") {
        const floors = (c.levels || []).filter((l) => (!l.from || today >= l.from) && (!l.to || today <= l.to)).map((l) => l.amount);
        const floor = floors.length ? Math.min(...floors) : 0, value = (s.max || s.min) * (per === c.period ? 1 : c.period === "year" ? 12 : 1 / 12);
        out.state = floor && value >= floor * CLOSE ? "close" : "below";
        out.lines.push("Even the top of the pay shown is under the published figure for this visa.");
      } else out.lines.push(top.lines[0] || "No confirmed figure to compare with.");
    }
    if (job.sponsorListed === true) out.lines.push("The company appears on the official sponsor list. That is past sponsorship, not a promise for this job.");
    else if (job.sponsorListed === false) out.lines.push("The company was not found on the official sponsor list under this name.");
    if (r.degree && r.degree.text) {
      const short = r.degree.required && me.degree === "none";
      out.notes.push({ kind: short ? "gap" : "info", text: (short ? "You may not meet this: " : "") + r.degree.text, url: r.degree.url });
    }
    if (me.studiedThere && r.local_degree) out.notes.push({ kind: "plus", text: r.local_degree.text, url: r.local_degree.url });
    if (me.recentGraduate && r.recent_graduate) out.notes.push({ kind: "plus", text: r.recent_graduate.text, url: r.recent_graduate.url });
    if (r.age) out.notes.push({ kind: "info", text: r.age.text, url: r.age.url });
    if (r.indian) out.notes.push({ kind: "info", text: r.indian.text, url: r.indian.url });
    out.label = LABEL[out.state]; out.bars = BARS[out.state]; out.read = pay.read;
    return out;
  }
  const api = { assess, LABEL, CLOSE };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_visafit = api;
})(typeof self !== "undefined" ? self : this);
