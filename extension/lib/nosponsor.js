// Reads the job text for wording about visa sponsorship / work authorisation. Wording clues only; the employer decides.
(function (root) {
  const NO = [/\b(?:no|not)\s+(?:visa\s+)?sponsorship\b/i, /\bwill\s+not\s+(?:provide\s+|offer\s+)?(?:visa\s+)?sponsor/i, /\bunable\s+to\s+(?:provide\s+|offer\s+)?(?:visa\s+)?sponsor/i,
    /\b(?:cannot|can't|can not|do not|don't|does not)\s+(?:provide\s+|offer\s+)?(?:visa\s+)?sponsor/i, /\bwithout\s+(?:the\s+need\s+for\s+)?(?:visa\s+)?sponsorship\b/i,
    /\bsponsorship\s+(?:is\s+|will\s+)?(?:not\s+(?:(?:currently|be|being)\s+){0,2}(?:available|offered|provided|possible)|(?:currently\s+)?unavailable)/i,
    /\b(?:not|unable|cannot|can't|won't|don't|doesn't|aren't|isn't)\s+(?:(?:currently|be able to|able to|in a position to|eligible for)\s+){0,3}(?:(?:provide|offer|support|consider)\s+)?(?:(?:a|an|any|new|the|for|of|and|work|employment|immigration|relocation)\s+){0,4}(?:visa|sponsor)/i,
    /\bmust\s+not\s+(?:now\s+or\s+in\s+the\s+future\s+)?(?:require|need)\b[^.]{0,40}\bsponsor/i, /\bsponsorship\s*[:\u2013-]\s*(?:no\b|none\b|not\b)/i,
    /\b(?:cannot|can't|unable to|not able to|do not|don't|does not)\s+(?:offer|provide|support)\b[\s,]+(?:(?:a|an|any|the|new|relocation|package|packages|assistance|support|help|with|or|and|of|for|work|employment)\b[\s,\/&]*){0,6}visa\s+(?:support|assistance)\b/i,
    /\bvisa\s+(?:support|sponsorship|assistance)\s+(?:is\s+)?(?:excluded|not included)\b/i,
    // Transfers refused, or only citizens and residents taken.
    /\bno\s+(?:new\s+)?h-?1-?b\s+(?:transfers?|candidates?|visas?|holders?)\b/i,
    /\b(?:citizens?|nationals?|green card holders?|permanent residents?|PRs)\s+only\b/i,
    /\bonly\s+(?:(?:US|UK|United States|Canadian|Australian|Saudi|UAE|Emirati|Qatari|Singaporean|Singapore|EU)\s+)(?:citizens|nationals)\b/i,
    /\bmust\s+be\s+(?:a\s+|an\s+)?(?:US|United States|Canadian|Australian|Saudi|UAE|Singapore)\s+(?:citizen|national)\b/i];
  const NEG = /\b(?:no|not|cannot|unable|unfortunately)\b|n't\b/i;
  const AUTH = [/\b(?:must|need to|required to|should)\s+(?:be\s+)?(?:legally\s+)?(?:authori[sz]ed|eligible|entitled)\s+to\s+work\b/i, /\bright\s+to\s+work\s+in\s+the\b/i, /\bwork\s+authori[sz]ation\s+(?:is\s+)?required\b/i,
    /\bmust\s+(?:already\s+)?(?:have|hold|possess)\s+(?:(?:the|full|existing|unrestricted|valid)\s+)*(?:right\s+to\s+work|work(?:ing)?\s+rights)\b/i];
  const YES = [/\bvisa\s+sponsorship\s+(?:is\s+)?(?:available|offered|provided|possible)/i, /\b(?:we|company)\s+(?:will\s+)?(?:can\s+)?sponsor\s+(?:visas?|work\s+(?:permits?|visas?))/i, /\brelocation\s+and\s+visa\b/i, /\bsponsorship\s+(?:is\s+)?available\b/i,
    /\brelocation\b[^.;()]{0,60}\bvisa\s+(?:support|sponsorship|assistance)\b/i, /\bvisa\s+(?:support|sponsorship)\s+(?:and|&)\s+relocation\b/i, /\bwe\s+(?:offer|provide)\s+(?:\w+\s+){0,3}visa\s+(?:support|sponsorship)\b/i];
  YES.push(/\b(?:we|company)\s+(?:will|can|are\s+(?:happy|able|glad)\s+to)\s+sponsor\s+(?:your\s+|a\s+|the\s+)?(?:visas?|work\s+(?:permits?|visas?))/i,
    /\bsponsorship\s+(?:for\s+(?:a\s+)?(?:work\s+)?(?:authori[sz]ation|visas?|permits?)\s+)?(?:can\s+be|is|will\s+be)\s+(?:provided|offered|available)\b/i,
    /\b(?:we|company)\s+(?:will\s+)?(?:support|help\s+with)\s+your\s+(?:EU\s+)?(?:blue\s+card|work\s+permit|visa)\b/i,
    /\b(?:happy|able|glad)\s+to\s+sponsor\s+(?:visas?|work\s+(?:permits?|visas?))\b/i);
  NO.push(/\b(?:do\s+not|don't|cannot|can't|unable\s+to)\s+(?:provide|offer|arrange)\s+(?:work\s+)?(?:permits?|visas?)\b/i,
    /\bonly\s+candidates\s+who\s+(?:already\s+)?(?:hold|have)\b[^.]{0,40}\b(?:work\s+permit|visa|right\s+to\s+work)\b/i);
  YES.push(/\boffer\s+to\s+sponsor\s+(?:your\s+)?(?:skilled\s+worker\s+)?(?:visa|work\s+permit)\b/i);
  NO.push(/\bnot\s+able\s+to\s+(?:arrange|provide|offer|sponsor)\s+(?:work\s+)?(?:visas?|permits?)\b/i);
  // Words that turn a mention of visa support into something other than an offer to the applicant.
  const LIMIT = /\b(?:excluded|neither|nor|none|already|existing|only)\b/i;
  function sentence(t, re) { const m = re.exec(t); if (!m) return ""; const s = Math.max(0, m.index - 60), e = Math.min(t.length, m.index + m[0].length + 60); return t.slice(s, e).replace(/\s+/g, " ").trim(); }
  function check(job) {
    const t = String((job && job.description) || ""); if (!t) return { status: "none", text: "", note: "" };
    const note = "Wording found in the job text. Confirm with the employer; this is not legal advice.";
    const parts = t.replace(/[\u2018\u2019]/g, "'").replace(/\bU\.\s?S\.(?:\s?A\.)?/g, "US").match(/[^.!?]+[.!?]*/g) || [];
    const said = (s) => "\u201c\u2026" + s.replace(/\s+/g, " ").trim().slice(0, 200) + "\u2026\u201d";
    const no = parts.find((s) => NO.some((re) => re.test(s)));
    if (no) return { status: "no", text: "The job text says sponsorship is not offered: " + said(no), note };
    let unclear = "";
    for (let i = 0; i < parts.length; i++) {
      const s = parts[i]; if (!YES.some((re) => re.test(s))) continue;
      // A question, or a sentence with a "no" in it, is not an offer.
      if (/\?\s*$/.test(s) || NEG.test(s) || LIMIT.test(s)) { unclear = unclear || (s + (parts[i + 1] || "")); continue; }
      return { status: "yes", text: "The job text mentions visa sponsorship being available: " + said(s), note };
    }
    if (unclear) return { status: "unclear", text: "The job text mentions visa sponsorship, but it is not clear that it is offered: " + said(unclear), note };
    for (const s of parts) if (AUTH.some((re) => re.test(s))) return { status: "auth", text: "The job asks for existing permission to work: " + said(s), note };
    return { status: "none", text: "", note: "" };
  }
  const api = { check };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_nosponsor = api;
})(typeof self !== "undefined" ? self : this);
