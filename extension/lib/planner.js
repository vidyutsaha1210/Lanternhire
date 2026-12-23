// Start-date planner: works backwards from the day you want to start. The processing time is typed in by the person after reading the official text,
// so nothing is guessed here. Pure; builds an .ics calendar file on the device.
(function (root) {
  const DAY = 86400000;
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const valid = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "") && iso(Date.parse(d + "T00:00:00Z") || 0) === d;
  function plan(startDate, weeks, spareWeeks, today) {
    const w = Number(weeks), s = Number(spareWeeks);
    if (!valid(startDate) || !valid(today) || !(w > 0 && w <= 104) || !(s >= 0 && s <= 52)) return null;
    const start = Date.parse(startDate + "T00:00:00Z"), apply = start - Math.ceil((w + s) * 7) * DAY;
    const steps = [{ date: iso(apply - 21 * DAY), title: "Start collecting your documents" }, { date: iso(apply), title: "Send your visa application by this day" }, { date: startDate, title: "Start date you want" }];
    return { steps, late: iso(apply) < today };
  }
  const esc = (s) => String(s).replace(/[\\;,]/g, (m) => "\\" + m).replace(/\r?\n/g, " ");
  function ics(steps, label) {
    const d = (x) => x.replace(/-/g, "");
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Lanternhire//Planner//EN"].concat(...steps.map((s, i) => [
      "BEGIN:VEVENT", "UID:" + d(s.date) + "-" + i + "@getlanternhire.com", "DTSTAMP:" + d(s.date) + "T000000Z",
      "DTSTART;VALUE=DATE:" + d(s.date), "DTEND;VALUE=DATE:" + d(iso(Date.parse(s.date + "T00:00:00Z") + DAY)),
      "SUMMARY:" + esc(s.title + (label ? " (" + label + ")" : "")), "END:VEVENT"])).concat("END:VCALENDAR").join("\r\n") + "\r\n";
  }
  const api = { plan, ics };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_planner = api;
})(typeof self !== "undefined" ? self : this);
