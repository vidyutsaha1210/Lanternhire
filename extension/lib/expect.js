// "What to expect": lines this ad shares with the same employer's similar openings. Job ads only, on this device.
(function (root) {
  const STOP = new Set("a an the and or of for to in at with on your you our we as is are be will ability experience strong including such".split(" "));
  const words = (s) => new Set(String(s).toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").split(" ").filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.slice(0, 6)));
  const share = (a, b) => { let i = 0; a.forEach((w) => b.has(w) && i++); return a.size ? i / a.size : 0; };
  // Bullet lines only. Ads often arrive entity-encoded, so decode first. Parsed inertly: nothing in an ad runs or loads.
  function bullets(html) {
    let s = String(html || "");
    if (s.indexOf("<") < 0) s = new DOMParser().parseFromString(s, "text/html").body.textContent;
    return [...new DOMParser().parseFromString(s, "text/html").querySelectorAll("li")].map((li) => li.textContent.replace(/\s+/g, " ").trim()).filter((t) => t.length > 25 && t.length < 260);
  }
  const PERK = /\b(benefits?|401|pension|salary|compensation package|paid time|time off|holidays|insurance|dental|parental|equal opportunity|accommodations?|equity|stock|discounts?|perks?|commuter|complimentary|wellness|reimbursement|stipend|bonus)\b|[$€£]\s?\d/i;
  const same = (a, b) => share(a, b) >= 0.9 && share(b, a) >= 0.9;
  // boilerplate = a line carried by over 60% of the employer's ads for other roles (benefits, values): it says nothing about this role.
  function repeated(thisAd, similar, all, min) {
    const A = all.map((ad) => ad.map(words));
    return thisAd.filter((line) => !PERK.test(line)).map((line) => {
      const w = words(line), everywhere = A.length >= 5 && A.filter((ad) => ad.some((x) => same(w, x))).length / A.length > 0.6;
      const n = everywhere ? 0 : similar.filter((ad) => ad.some((l) => share(w, words(l)) >= (min || 0.4))).length;
      return { line, n, of: similar.length };
    }).filter((r) => r.of >= 2 && r.n >= 2).sort((a, b) => b.n - a.n).filter((r, i, all) => !all.slice(0, i).some((o) => share(words(r.line), words(o.line)) >= 0.8)).slice(0, 6).map((r) => ({ ...r, line: r.line.replace(/[\s,;]+or$/i, " (or another option, see the ad)").replace(/[\s,;]+and$/i, "") }));
  }
  const URLS = { greenhouse: (s) => "https://boards-api.greenhouse.io/v1/boards/" + s + "/jobs?content=true", lever: (s) => "https://api.lever.co/v0/postings/" + s + "?mode=json", ashby: (s) => "https://api.ashbyhq.com/posting-api/job-board/" + s };
  function ads(kind, data) {
    const list = (kind === "lever" ? data : data && data.jobs) || [];
    return list.map((j) => ({ title: kind === "lever" ? j.text : j.title, lines: bullets(kind === "greenhouse" ? j.content : kind === "ashby" ? j.descriptionHtml : (j.lists || []).map((l) => l.content).join("")) }));
  }
  async function look(where, job, fetchFn) {
    const [kind, slug] = String(where || "").split("/");
    if (!URLS[kind] || !/^[A-Za-z0-9_-]+$/.test(slug || "")) return { why: "This works when the employer's openings are on Greenhouse, Lever or Ashby." };
    let all; try { const r = await fetchFn(URLS[kind](slug)); if (!r.ok) throw 0; all = ads(kind, await r.json()); } catch (e) { return { why: "The openings could not be read just now." }; }
    // The page text arrives flattened, so this ad's lines come from the employer's own listing with the same title whose wording is on the page.
    const page = words(job.description || ""), sim = (a) => root.JC_ats.titleSimilarity(job.title, a.title);
    const own = all.filter((a) => sim(a) >= 0.8 && a.lines.length).map((a) => ({ a, c: share(words(a.lines.join(" ")), page) })).sort((x, y) => y.c - x.c)[0];
    const self = own && own.c >= 0.7 ? own.a : null, mine = self ? self.lines : [], key = mine.join("|");
    const similar = all.map((a) => ({ a, s: sim(a) })).filter((x) => x.a !== self && x.s >= 0.3 && x.a.lines.length && x.a.lines.join("|") !== key).sort((x, y) => y.s - x.s).map((x) => x.a.lines).reduce((kept, lines) => {
      const near = (o) => { const a = words(lines.join(" ")), b = words(o.join(" ")); return share(a, b) >= 0.9 && share(b, a) >= 0.9; };
      if (kept.length < 5 && !(mine.length && near(mine)) && !kept.some(near)) kept.push(lines); return kept; }, []);
    if (!mine.length) return { why: "This ad's duties and requirements could not be matched on the employer's hiring page." };
    if (similar.length < 2) return { why: "Fewer than 2 different similar openings here, so there is no pattern to show." };
    const rows = repeated(mine, similar, all.filter((a) => sim(a) < 0.3).map((a) => a.lines));
    return rows.length ? { rows, of: similar.length } : { why: "Nothing in this ad repeats across " + similar.length + " similar openings." };
  }
  root.JC_expect = { bullets, repeated, look };
})(typeof self !== "undefined" ? self : this);
