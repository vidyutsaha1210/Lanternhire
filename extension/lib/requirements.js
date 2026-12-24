// Sorts the skills a posting names into "required", "preferred" and "also mentioned", using only the posting's own wording.
// When the posting does not say, a skill is "mentioned": nothing is called required by guesswork.
(function (root) {
  const T = (typeof module !== "undefined" && module.exports) ? require("./tailor.js") : root.JC_tailor;
  const HEADS = [
    ["preferred", "Nice[- ]to[- ]haves?|Preferred [Qq]ualifications|Preferred [Ss]kills|Preferred [Ee]xperience|Bonus [Pp]oints|Good to [Hh]ave|Desirable(?: [Ss]kills)?"],
    ["required", "Requirements|Required [Qq]ualifications|Required [Ss]kills|Minimum [Qq]ualifications|Basic [Qq]ualifications|Must[- ][Hh]aves?|What [Yy]ou(?:'|’)?ll [Nn]eed|Essential(?: [Ss]kills| [Cc]riteria)"],
    ["mentioned", "Benefits|What [Ww]e [Oo]ffer|Responsibilities|What [Yy]ou(?:'|’)?ll [Dd]o|About [Uu]s|About [Tt]he (?:[Rr]ole|[Tt]eam|[Cc]ompany)"]
  ];
  const HEAD_RE = new RegExp(HEADS.map(([, p]) => "(\\b(?:" + p + ")\\b\\s*:?)").join("|"), "g");
  const SOFT = /\b(preferred|a plus|is a bonus|would be a bonus|nice to have|desirable|advantageous|an advantage|not required)\b/i;
  const HARD = /\b(required|is a must|must have|mandatory|essential)\b/i;
  // A heading word counts only when it looks like a heading: followed by ":" or at the start of a sentence; multi-word preferred headings count anywhere.
  function isHead(text, m, level) {
    if (/:$/.test(m[0]) || level === "preferred") return true;
    return /(^|[.!?;:•·]\s*)$/.test(text.slice(Math.max(0, m.index - 4), m.index));
  }
  function segments(desc) {
    const text = String(desc || "").slice(0, 20000), parts = []; let last = 0, level = "mentioned", m; HEAD_RE.lastIndex = 0;
    while ((m = HEAD_RE.exec(text))) {
      const next = HEADS[[1, 2, 3].find((i) => m[i]) - 1][0]; if (!isHead(text, m, next)) continue;
      parts.push([level, text.slice(last, m.index)]); level = next; last = m.index + m[0].length;
    }
    parts.push([level, text.slice(last)]);
    const out = { required: "", preferred: "", mentioned: "" };
    parts.forEach(([lv, chunk]) => chunk.split(/(?<=[.!?;•])\s+/).forEach((s) => { out[SOFT.test(s) ? "preferred" : HARD.test(s) ? "required" : lv] += s + " \n"; }));
    return out;
  }
  function sort(resumeText, job) {
    const seg = segments(job && job.description), rows = { required: [], preferred: [], mentioned: [] }, seen = new Set();
    const resume = T.analyze(resumeText, job.description || "", { maxMissing: 60 }); const have = new Set(resume.present.map((t) => t.term));
    ["required", "preferred", "mentioned"].forEach((lv) => T.extractTerms(seg[lv], "").filter((t) => t.kind === "skill" && !seen.has(t.term)).forEach((t) => {
      seen.add(t.term); rows[lv].push({ term: t.term, found: have.has(t.term) || T.analyze(resumeText, t.term + " " + T.SKILLS[t.term].aliases[0]).present.some((p) => p.term === t.term) });
    }));
    return rows;
  }
  const api = { segments, sort };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_requirements = api;
})(typeof self !== "undefined" ? self : this);
