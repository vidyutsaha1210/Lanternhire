// Builds search links for finding real people at the employer (recruiters, hiring managers). Links only:
// the extension never scrapes, collects contacts or messages anyone. Opened in the user's own browser tab.
//   links(job) -> [{id, label, url}]   empty when the company name is unknown
(function (root) {
  const clean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f"<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n || 100);
  const li = (q) => "https://www.linkedin.com/search/results/people/?keywords=" + encodeURIComponent(q);
  const web = (q) => "https://www.google.com/search?q=" + encodeURIComponent(q);
  const roleWords = (t) => clean(t, 120).replace(/\([^)]*\)/g, " ").replace(/\b(senior|junior|lead|principal|staff|sr|jr|ii|iii|iv)\b\.?/gi, " ").replace(/\s+/g, " ").trim().split(" ").slice(0, 4).join(" ");
  function links(job) {
    const c = clean(job && job.company), t = roleWords(job && job.title); if (!c) return [];
    const out = [{ id: "recruiter", label: "Recruiters at " + c, url: li(c + " recruiter") }];
    if (t) out.push({ id: "manager", label: "Hiring managers for this kind of role", url: li(c + " " + t + " manager") });
    out.push({ id: "people", label: "People who work at " + c, url: li(c) });
    out.push({ id: "web", label: "Search the web for the team", url: web('"' + c + '" ' + (t ? t + " " : "") + "team site:linkedin.com/in") });
    return out;
  }
  const note = "These open a search in a new tab. Lanternhire does not collect contacts or message anyone. Be polite and honest when you reach out.";
  const api = { links, note };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_contacts = api;
})(typeof self !== "undefined" ? self : this);
