// Reads the job text for wording about visa sponsorship / work authorisation. Wording clues only; the employer decides.
(function (root) {
  const NO = [/\b(?:no|not)\s+(?:visa\s+)?sponsorship\b/i, /\bwill\s+not\s+(?:provide\s+|offer\s+)?(?:visa\s+)?sponsor/i, /\bunable\s+to\s+(?:provide\s+|offer\s+)?(?:visa\s+)?sponsor/i,
    /\b(?:cannot|can't|can not|do not|don't|does not)\s+(?:provide\s+|offer\s+)?(?:visa\s+)?sponsor/i, /\bwithout\s+(?:the\s+need\s+for\s+)?(?:visa\s+)?sponsorship\b/i,
    /\bsponsorship\s+(?:is\s+)?(?:not\s+(?:available|offered|provided)|unavailable)/i];
  const AUTH = [/\b(?:must|need to|required to|should)\s+(?:be\s+)?(?:legally\s+)?(?:authori[sz]ed|eligible|entitled)\s+to\s+work\b/i, /\bright\s+to\s+work\s+in\s+the\b/i, /\bwork\s+authori[sz]ation\s+(?:is\s+)?required\b/i];
  const YES = [/\bvisa\s+sponsorship\s+(?:is\s+)?(?:available|offered|provided|possible)/i, /\b(?:we|company)\s+(?:will\s+)?(?:can\s+)?sponsor\s+(?:visas?|work\s+(?:permits?|visas?))/i, /\brelocation\s+and\s+visa\b/i, /\bsponsorship\s+(?:is\s+)?available\b/i];
  function sentence(t, re) { const m = re.exec(t); if (!m) return ""; const s = Math.max(0, m.index - 60), e = Math.min(t.length, m.index + m[0].length + 60); return t.slice(s, e).replace(/\s+/g, " ").trim(); }
  function check(job) {
    const t = String((job && job.description) || ""); if (!t) return { status: "none", text: "", note: "" };
    const note = "Wording found in the job text. Confirm with the employer; this is not legal advice.";
    for (const re of NO) if (re.test(t)) return { status: "no", text: "The job text says sponsorship is not offered: “…" + sentence(t, re) + "…”", note };
    for (const re of YES) if (re.test(t)) return { status: "yes", text: "The job text mentions visa sponsorship being available: “…" + sentence(t, re) + "…”", note };
    for (const re of AUTH) if (re.test(t)) return { status: "auth", text: "The job asks for existing permission to work: “…" + sentence(t, re) + "…”", note };
    return { status: "none", text: "", note: "" };
  }
  const api = { check };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_nosponsor = api;
})(typeof self !== "undefined" ? self : this);
