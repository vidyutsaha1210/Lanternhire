// Optional on-device AI help using Chrome's built-in Prompt API (LanguageModel). Everything here is OFF unless the browser offers it:
// no model is downloaded and nothing runs until the user presses a button. Text never leaves the device (the model runs in Chrome).
// It is used only for writing help: polishing the user's own letter and summarising a posting. It never produces verdicts, sponsorship
// answers, permit facts or numbers, and every result is labelled as a draft for the user to check.
//   supported(root?) -> boolean               the API exists in this browser
//   status(root?)    -> Promise<"available"|"downloadable"|"downloading"|"unavailable">
//   polishPrompt(letter), summaryPrompt(posting) -> prompt strings (English; inputs are clipped)
//   run(kind, text, {root?, signal?, onProgress?}) -> Promise<{ok:true, text, label} | {ok:false, reason}>   kind: "polish" | "summary"
(function (root) {
  const MAX_IN = { polish: 6000, summary: 8000 }, MAX_OUT = 4000;
  const LABEL = "AI draft written on this device. Check every word before you use it.";
  const OPTS = { expectedInputs: [{ type: "text", languages: ["en"] }], expectedOutputs: [{ type: "text", languages: ["en"] }] };
  const clip = (s, n) => String(s == null ? "" : s).replace(/\u0000/g, "").trim().slice(0, n);
  const lm = (r) => (r || root).LanguageModel;
  const supported = (r) => { const x = lm(r); return !!x && typeof x.availability === "function" && typeof x.create === "function"; };
  async function status(r) {
    if (!supported(r)) return "unavailable";
    try { const s = await lm(r).availability(OPTS); return ["available", "downloadable", "downloading", "unavailable"].includes(s) ? s : "unavailable"; } catch (e) { return "unavailable"; }
  }
  function polishPrompt(letter) {
    return "You are an editor. Improve the clarity and tone of the cover letter below. Rules: keep every fact exactly as written; do not add any new claim, number, employer, skill or date; keep anything in [square brackets] unchanged; keep it under the same length; output only the improved letter.\n\nLETTER:\n" + clip(letter, MAX_IN.polish);
  }
  function summaryPrompt(posting) {
    return "Summarise the job posting below in at most 5 short bullet points: role, main duties, required skills, location or work mode, and anything unusual. Use only what the text says. If something is not stated, leave it out. Do not judge whether the job is real or whether the company sponsors visas. Output only the bullets.\n\nPOSTING:\n" + clip(posting, MAX_IN.summary);
  }
  async function run(kind, text, o) {
    o = o || {}; const prompt = kind === "polish" ? polishPrompt(text) : kind === "summary" ? summaryPrompt(text) : null;
    if (!prompt || !clip(text, 10)) return { ok: false, reason: "Nothing to work on." };
    if (!supported(o.root)) return { ok: false, reason: "This browser does not offer on-device AI." };
    let session = null;
    try {
      if ((await status(o.root)) === "unavailable") return { ok: false, reason: "On-device AI is not available on this computer." };
      session = await lm(o.root).create(Object.assign({ signal: o.signal, monitor(m) { if (o.onProgress) m.addEventListener("downloadprogress", (e) => o.onProgress(Math.round((e.loaded || 0) * 100))); } }, OPTS));
      const out = clip(await session.prompt(prompt, { signal: o.signal }), MAX_OUT);
      if (!out) return { ok: false, reason: "The model returned nothing. Try again." };
      return { ok: true, text: out, label: LABEL };
    } catch (e) {
      return { ok: false, reason: e && e.name === "AbortError" ? "Stopped." : e && e.name === "NotSupportedError" ? "The model does not support this text's language yet." : "On-device AI could not finish. Try again later." };
    } finally { try { if (session && session.destroy) session.destroy(); } catch (e) {} }
  }
  const api = { supported, status, polishPrompt, summaryPrompt, run, LABEL };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_ai = api;
})(typeof self !== "undefined" ? self : this);
