// "Say it once": turns one typed or spoken request into a list of known tasks, by fixed matching. No AI, no network.
(function (root) {
  const VERB = "check|find|show|tell|remind|draft|write|rank|drop|remove|does|do|is|look|search|see|list|compare|give|make|follow|mark";
  // Breaks "check my jobs, rank them and remind me" into clauses. "openings at Adyen and Monzo" stays in one piece.
  function clauses(text) {
    return String(text || "").slice(0, 1000).split(new RegExp("[,;\\n]|[.!?](?=\\s|$)|\\b(?:and then|then|also|plus)\\b|\\band\\b(?=\\s+(?:please\\s+)?(?:" + VERB + ")\\b)", "i")).map((s) => s.replace(/^\s*(?:and|please|can you|could you)\b/i, "").trim()).filter((s) => s.length > 1);
  }
  const clean = (s) => String(s || "").replace(/\b(please|for me|too|as well|companies|company)\b/gi, "").replace(/[?.!"]+$/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
  // Company names with "and" or "&" inside stay whole.
  const JOINED = /\b(marks|procter|johnson|ernst|bain|tate|deloitte|black|crabtree|smith|h) and (spencer|gamble|johnson|young|company|lyle|touche|veatch|evelyn|nephew|m)\b/gi;
  const names = (s) => clean(s).replace(JOINED, "$1 & $2").split(/\s*(?:\band\b|\bor\b|\/)\s*/i).map((x) => x.replace(/^(?:the|a)\s+/i, "").trim()).filter((x) => x.length > 1).slice(0, 5);
  const MINE = /\b(?:my|saved|these|those|them)\b/i;
  function intent(c) {
    let m;
    if (/\bcover(?:ing)?[- ]?letters?\b/i.test(c)) { m = /\bat\s+(.+)$/i.exec(c) || /\b(?:for|to)\s+(.+)$/i.exec(c); return [{ type: "cover", company: m ? clean(m[1]).replace(/^(?:the|a)\s+|\s+(?:job|role)$/gi, "") : "" }]; }
    if ((m = /\b(?:does|do|will|can)\s+(.+?)\s+(?:offer\s+|give\s+|provide\s+)?(?:visa\s+)?sponsor(?:s|ship)?\b/i.exec(c)) || (m = /\bsponsor(?:ship)?\b[^]*?\b(?:at|by|for|from)\s+(.+)$/i.exec(c)) || (m = /^is\s+(.+?)\s+(?:a|on the)\s+(?:visa\s+)?sponsor/i.exec(c)) || (m = /^(?:check|look up|see)?\s*(?:if\s+)?(.+?)\s+sponsors?\b/i.exec(c))) {
      const list = names(m[1].replace(/^(?:(?:check|look up|see|if|whether)\s+)+/i, "")).filter((n) => !/^(?:show|find|list|see|which|what|any|jobs?|roles?|employers?)\b/i.test(n)).filter((n) => !MINE.test(n) && !/^(?:visa|they|it|any)$/i.test(n)); if (list.length) return list.map((company) => ({ type: "sponsor", company }));
    }
    if ((m = /\b(?:openings?|vacancies|jobs|roles|positions)\b(?:\s+for\s+(.+?))?\s+at\s+(.+)$/i.exec(c)) && !MINE.test(c)) {
      const pre = /^(?:find|show|search|look for|list|see|check)?\s*(?:me\s+)?(?:any\s+|the\s+|new\s+|open\s+)?(.*?)\s*\b(?:openings?|vacancies|jobs|roles|positions)\b/i.exec(c);
      const what = clean(m[1] || (pre && pre[1]) || "");
      return names(m[2]).map((company) => ({ type: "openings", company, what }));
    }
    if (/\bfollow[- ]?ups?\b|\bremind/i.test(c)) return [{ type: "follow" }];
    if (/\b(?:resume|cv)\b[^]*\b(?:weak|gaps?|missing|lack|improve)|\b(?:weak|gaps?|missing)\b[^]*\b(?:resume|cv)\b|\b(?:skills?|words?)\b[^]*\bmissing\b|\bwhere am i weak/i.test(c)) return [{ type: "gaps" }];
    if (/\b(?:fake|ghost|scam|dodgy|suspicious|closed|dead|expired|drop|remove)\b/i.test(c)) return [{ type: "fake" }];
    if (/\b(?:rank|best match(?:es)?|sort|prioriti[sz]e)\b|\bwhich\b[^]*\b(?:apply|first|best)\b/i.test(c)) return [{ type: "rank" }];
    if (/\b(?:check|status|still open)\b/i.test(c) && /\b(?:jobs?|saved|applications?|list|them)\b/i.test(c)) return [{ type: "check" }];
    return null;
  }
  // -> {tasks:[{type, company?, what?}], unknown:[clause]}. Order: the check runs first, so later tasks see its result.
  const ORDER = ["check", "rank", "fake", "gaps", "follow", "sponsor", "openings", "cover"];
  function parse(text) {
    const tasks = [], unknown = [], seen = new Set();
    clauses(text).forEach((c) => { const got = intent(c); if (!got) { unknown.push(c); return; }
      got.forEach((t) => { const k = t.type + "|" + (t.company || "").toLowerCase() + "|" + (t.what || "").toLowerCase(); if (!seen.has(k)) { seen.add(k); tasks.push(t); } }); });
    tasks.sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type));
    return { tasks: tasks.slice(0, 12), unknown };
  }
  // Saved jobs still in play.
  const active = (tracker) => ((tracker && tracker.jobs) || []).filter((j) => j.status !== "closed" && j.status !== "rejected");
  // The Monday after "now", as YYYY-MM-DD in local time.
  function nextMonday(now) { const d = new Date(now); d.setDate(d.getDate() + (((8 - d.getDay()) % 7) || 7)); const p = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  // Open roles from a company's public job board (Greenhouse, Lever, Ashby), with their links.
  const BOARDS = [
    ["greenhouse", (s) => "https://boards-api.greenhouse.io/v1/boards/" + encodeURIComponent(s) + "/jobs", (d) => (d.jobs || []).map((j) => ({ title: j.title, url: j.absolute_url, place: (j.location && j.location.name) || "" }))],
    ["lever", (s) => "https://api.lever.co/v0/postings/" + encodeURIComponent(s) + "?mode=json", (d) => (Array.isArray(d) ? d : []).map((j) => ({ title: j.text, url: j.hostedUrl, place: (j.categories && j.categories.location) || "" }))],
    ["ashby", (s) => "https://api.ashbyhq.com/posting-api/job-board/" + encodeURIComponent(s), (d) => (d.jobs || []).map((j) => ({ title: j.title, url: j.jobUrl, place: j.location || "" }))]
  ];
  async function openings(company, what, slugs, fetchFn) {
    const words = String(what || "").toLowerCase().split(/[^a-z0-9+#]+/).filter((w) => w.length > 1 && !/^(?:open|new|any|all|the|jobs?|roles?)$/.test(w));
    for (const s of slugs) for (const [kind, url, read] of BOARDS) {
      try { const r = await fetchFn(url(s)); if (!r.ok) continue; const all = read(await r.json()).filter((j) => j.title && /^https:\/\//.test(j.url || "")); if (!all.length) continue;
        const hits = words.length ? all.filter((j) => words.every((w) => j.title.toLowerCase().includes(w))) : all;
        return { where: kind + "/" + s, total: all.length, hits: hits.slice(0, 8), matched: hits.length };
      } catch (e) {}
    }
    return null;
  }
  const api = { parse, clauses, active, nextMonday, openings };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_say = api;
})(typeof self !== "undefined" ? self : this);
