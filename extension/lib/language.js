// Notices when an ad asks for a particular language, or is written in one other than English. Wording clues only.
(function (root) {
  const NAMES = "German|Dutch|French|Spanish|Italian|Portuguese|Polish|Swedish|Danish|Norwegian|Finnish|Czech|Japanese|Mandarin|Arabic";
  const ASK = [new RegExp("\\b(?:fluen(?:t|cy)|native|proficien(?:t|cy)|business[- ]level|professional[- ]level|excellent|very good|strong|speak|speaking|written and spoken|[ABC][12])\\b[^.;]{0,50}?\\b(" + NAMES + ")\\b", "i"),
    new RegExp("\\b(" + NAMES + ")\\b\\s*(?:language\\s+)?(?:skills?\\b|\\(?[BC][12]\\b|is (?:required|a must|essential)|fluency|required)", "i"), new RegExp("\\b(" + NAMES + ")[- ]speaking\\b", "i")];
  const DE_IN_DE = /\b(?:flie(?:ß|ss)ende|sehr gute|verhandlungssichere)\s+Deutsch(?:kenntnisse)?\b/i;
  const OPTIONAL = /\b(nice to have|a plus|is a bonus|bonus|preferred|advantage|not (?:required|necessary|needed)|beneficial)\b/i;
  // Very common short words that English job ads do not use.
  const WRITTEN = { German: ["und", "die", "der", "mit", "wir", "für", "ist", "du", "nicht", "eine"], Dutch: ["een", "je", "wij", "het", "van", "voor", "zijn", "naar", "jouw", "ook"], French: ["les", "des", "vous", "nous", "pour", "avec", "est", "une", "dans", "votre"],
    Spanish: ["los", "las", "con", "para", "una", "que", "del", "nuestro", "como", "por"], Polish: ["się", "oraz", "jest", "dla", "nie", "nasz", "będziesz", "pracy", "przy", "lub"] };
  function writtenIn(text) {
    const w = String(text || "").toLowerCase().split(/[^\p{L}]+/u).filter(Boolean).slice(0, 600); if (w.length < 25) return "";
    for (const lang of Object.keys(WRITTEN)) { const set = new Set(WRITTEN[lang]); let n = 0; const seen = new Set(); w.forEach((x) => { if (set.has(x)) { n++; seen.add(x); } }); if (seen.size >= 4 && n / w.length > 0.08) return lang; }
    return "";
  }
  const NEGATED = /n't\b|\b(?:no|not|without|neither|nor)\b/i;
  // "the German market" or "our French team" says nothing about the language needed.
  const ABOUT = /^\s*(?:market|team|notation|office|customers?|clients?)\b/i;
  function required(job) {
    const t = String((job && job.description) || ""), title = String((job && job.title) || "");
    for (const s of (title + ". " + t).split(/(?<=[.!?;\u2022])\s+/)) {
      if (OPTIONAL.test(s) || NEGATED.test(s)) continue;
      for (const re of ASK) { const m = re.exec(s); if (m && !ABOUT.test(s.slice(s.indexOf(m[1], m.index) + m[1].length))) { const lang = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase(); return { language: lang, text: "The job asks for " + lang + ". Check the level needed before you apply." }; } }
    }
    if (DE_IN_DE.test(t)) return { language: "German", text: "The job asks for German. Check the level needed before you apply." };
    const w = writtenIn(t); return w ? { language: w, text: "The ad is written in " + w + ", so the job may need it. Check before you apply." } : { language: "", text: "" };
  }
  const api = { required, writtenIn };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_language = api;
})(typeof self !== "undefined" ? self : this);
