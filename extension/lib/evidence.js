// Evidence record and watch for a saved job. Everything stays on this device. Pure functions.
// A record is made when the user saves a job: what the extension saw that day (sponsor-list status per country with the list date,
// the country-information version, the verdict). Later, the same lookup is repeated and differences are shown. Facts only, never advice.
(function (root) {
  const NAMES = { us: "United States", uk: "United Kingdom", ca: "Canada", nl: "Netherlands", fi: "Finland", dk: "Denmark", ie: "Ireland" };
  const clip = (s, n) => String(s == null ? "" : s).slice(0, n);
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  // sponsorResults: JC_sponsor.lookup(...).results. Only lists that are loaded (listed / not_listed) are recorded.
  function sponsorStates(results, dates) {
    const out = {};
    (results || []).forEach((r) => { if (r && (r.status === "listed" || r.status === "not_listed") && NAMES[r.country]) out[r.country] = { s: r.status === "listed" && !r.longer ? "listed" : "not_listed", d: clip((dates && dates[r.country]) || "", 10) }; });
    return out;
  }
  function snapshot(o) {
    const pack = o.pack && o.pack.country ? { country: clip(o.pack.country, 8), updated: clip(o.pack.updated, 10), checked: clip(o.pack.checked, 10), review: !!o.pack.review } : null;
    return { v: 1, at: o.now, day: day(o.now), verdict: clip(o.verdict, 60), posted: clip(o.posted, 40), appVersion: clip(o.appVersion, 12), sponsor: sponsorStates(o.sponsorResults, o.listDates), pack };
  }
  // current: {sponsor: states object from sponsorStates, pack: pack summary or null}. Returns plain-language, factual change lines.
  function changes(ev, current) {
    const out = []; if (!ev || !current) return out;
    Object.keys(current.sponsor || {}).forEach((c) => { const was = ev.sponsor && ev.sponsor[c], now = current.sponsor[c]; if (!was || was.s === now.s) return;
      out.push(now.s === "listed" ? NAMES[c] + ": the company was not on the official list when you saved this job, and is now." : NAMES[c] + ": the company was on the official list when you saved this job, and is not found on the current list."); });
    const p = ev.pack, q = current.pack;
    if (p && q && p.country === q.country) {
      if (q.updated && p.updated && q.updated > p.updated) out.push("Country information was updated on " + q.updated + " (you saved this job on " + ev.day + "). Read the official page again.");
      if (q.review && !p.review) out.push("An official page behind the country information changed or could not be read. Check the official links.");
    }
    return out;
  }
  // Plain-text record the user can keep. States what was seen, with dates, and that it is not proof of anything legal.
  function toText(job, ev) {
    const L = ["Lanternhire record, made on this device", "", "Job: " + clip(job.title, 200), "Company: " + clip(job.company, 120), "Link: " + clip(job.url, 500), "Saved on: " + ev.day, "Posting date shown: " + (ev.posted || "not shown"), "Check result: " + (ev.verdict || "none"), "", "Official sponsor lists on the day you saved it:"];
    const k = Object.keys(ev.sponsor || {}); if (!k.length) L.push("- none of the loaded lists covered this job");
    k.forEach((c) => L.push("- " + NAMES[c] + ": " + (ev.sponsor[c].s === "listed" ? "found" : "not found under this name") + (ev.sponsor[c].d ? " (list dated " + ev.sponsor[c].d + ")" : "")));
    if (ev.pack) L.push("", "Country information used: " + ev.pack.country.toUpperCase() + ", written " + (ev.pack.updated || "?") + (ev.pack.checked ? ", official pages checked " + ev.pack.checked : ""));
    L.push("", "Lanternhire version " + (ev.appVersion || "?") + ". This is a note of what the extension showed on that day. It is general information, not legal advice, and not proof of a company's or government's position.");
    return L.join("\n");
  }
  // Take the current state as the new baseline (the user pressed "Got it").
  function accept(ev, cur) { const n = Object.assign({}, ev, { sponsor: Object.assign({}, ev.sponsor) }); Object.keys(n.sponsor).forEach((c) => { if (cur.sponsor && cur.sponsor[c]) n.sponsor[c] = cur.sponsor[c]; }); if (cur.pack) n.pack = Object.assign({}, n.pack, cur.pack); return n; }
  const api = { accept, snapshot, changes, toText, sponsorStates, NAMES };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_evidence = api;
})(typeof self !== "undefined" ? self : this);
