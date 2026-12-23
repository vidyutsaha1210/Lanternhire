// "Does this pay meet the visa minimum?" Pure, on-device. Figures come only from packs/pay.json (official page and read date for each).
// A figure past its end date, or not re-read for MAX_AGE_DAYS, is never used: the answer is then "check the official page".
(function (root) {
  const MAX_AGE_DAYS = 120, DAY = 86400000;
  const COUNTRY = {"uk": "uk", "de": "de", "nl": "nl", "dk": "dk", "ie": "ie", "sg": "sg", "se": "se", "au": "au", "us": "us", "ca": "ca", "ae": "ae", "sa": "sa", "qa": "qa", "nz": "nz", "pl": "pl", "jp": "jp", "kr": "kr", "hk": "hk", "my": "my", "at": "at", "be": "be", "ch": "ch", "cz": "cz", "ee": "ee", "es": "es", "fi": "fi", "fr": "fr", "it": "it", "lu": "lu", "mt": "mt", "no": "no", "pt": "pt", "united kingdom": "uk", "germany": "de", "netherlands": "nl", "denmark": "dk", "ireland": "ie", "singapore": "sg", "sweden": "se", "australia": "au", "united states": "us", "canada": "ca", "united arab emirates": "ae", "saudi arabia": "sa", "qatar": "qa", "new zealand": "nz", "poland": "pl", "japan": "jp", "south korea": "kr", "hong kong": "hk", "malaysia": "my", "austria": "at", "belgium": "be", "switzerland": "ch", "czech republic": "cz", "estonia": "ee", "spain": "es", "finland": "fi", "france": "fr", "italy": "it", "luxembourg": "lu", "malta": "mt", "norway": "no", "portugal": "pt", "gb": "uk", "usa": "us", "uae": "ae", "czechia": "cz", "holland": "nl"};
  const codeFor = (name) => COUNTRY[String(name || "").trim().toLowerCase()] || "";
  const fmt = (n, cur) => cur + " " + Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const stale = (data, today) => !data || !(Date.parse(today) - Date.parse(data.read) <= MAX_AGE_DAYS * DAY);
  // amount: gross pay per `period` ("year" or "month") in the country's own currency; age optional.
  function check(data, code, amount, period, today, age) {
    const c = data && data.countries && data.countries[code];
    if (!c) return { state: "unknown", lines: ["We have no confirmed salary figure for this country yet."] };
    const out = { state: "unknown", country: c.name, visa: c.visa, source: c.source, read: data.read, note: c.note, lines: [] };
    const expired = (s) => s && today > s;
    let set = null;
    if (c.sets) set = c.sets.find((s) => (!s.from || today >= s.from) && !expired(s.to));
    if (stale(data, today) || (c.sets ? !set : expired(c.to))) {
      out.state = "stale"; out.lines.push("Our figure for " + c.name + " is out of date. Please read the official page."); return out;
    }
    const a = Number(amount);
    if (!(a > 0) || (period !== "year" && period !== "month")) { out.lines.push("Enter the gross pay and whether it is per month or per year."); return out; }
    const value = period === c.period ? a : c.period === "year" ? a * 12 : a / 12;
    const per = " a " + c.period;
    if (set) {
      out.lines.push("Minimum now: " + fmt(set.floor, c.currency) + per + " at age 23 or below, rising to " + fmt(set.ceiling, c.currency) + " at 45 or above.");
      // Ages between the two ends have their own figures, which are not copied here, so only the floor gives a firm "below".
      out.state = value < set.floor ? "below" : "depends";
      if (Number(age) >= 45) out.state = value >= set.ceiling ? "meets" : "below";
      out.lines.push("Financial services has higher figures.");
      return out;
    }
    if (!c.sets && !c.levels.length) { out.lines.push(c.none || "We have no confirmed salary figure for this country yet."); return out; }
    const current = c.levels.filter((l) => (!l.from || today >= l.from) && !expired(l.to));
    if (!set && !current.length) { out.state = "stale"; out.lines.push("Our figure for " + c.name + " is out of date. Please read the official page."); return out; }
    const levels = current.filter((l) => { const n = Number(age); if (!(n > 0)) return true; return !(l.min_age && n < l.min_age) && !(l.max_age && n > l.max_age); });
    levels.forEach((l) => out.lines.push(l.label + ": " + fmt(l.amount, c.currency) + per + " — " + (value >= l.amount ? "this pay reaches it" : "this pay is below it")));
    const met = levels.filter((l) => value >= l.amount).length;
    out.state = met === levels.length ? "meets" : met === 0 ? "below" : "depends";
    return out;
  }
  const HEAD = { meets: "Reaches the salary figure", below: "Below the salary figure", depends: "Depends on your case", stale: "Figure needs re-checking", unknown: "Cannot tell" };
  const api = { check, codeFor, HEAD, MAX_AGE_DAYS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_paycheck = api;
})(typeof self !== "undefined" ? self : this);
