// Puts the checks together into one plain answer: is this job worth your time? A guide, not a prediction.
(function (root) {
  // in: {job: score.evaluate result, fit, internal, needsSponsorship, sponsor: lookup result or null, hasResume}
  function decide(x) {
    const reasons = []; const j = x.job || {};
    if (j.verdict === "stale") return { action: "skip", title: "Check before applying", reasons: ["There is evidence this posting may be closed (an end date that has passed, or it is missing from the company's own hiring page). Check the company's own hiring page before you spend time on it."] };
    let score = 0;
    if (j.verdict === "active") { score += 2; reasons.push("The job is listed on the company's own hiring page."); } else if (j.verdict === "listed") { score += 1; reasons.push("The job is listed on a hiring page that matches the company name, but ownership is not confirmed."); } else if (j.verdict === "recent") { score += 0; reasons.push("The job was posted recently, but it could not be checked on the company's own hiring page."); } else if (j.verdict === "look") { score += 0; reasons.push("The job needs a closer look before you spend time on it."); }
    if (x.hasResume && x.fit && x.fit.level !== "unknown") {
      if (x.fit.level === "strong") { score += 2; reasons.push("Many of the job's key words appear in your resume."); }
      else if (x.fit.level === "possible") { score += 1; reasons.push("Your resume covers part of what the job asks for. Add the missing items you truly have."); }
      else { score = Math.min(score - 1, 0); reasons.push("Your resume covers little of what the job asks for."); }
      (x.fit.notes || []).filter((n) => /gap|does not show/.test(n)).forEach((n) => reasons.push(n));
    }
    if (x.internal && x.internal.level === "several") { score -= 2; reasons.push("Several clues suggest it may be filled from inside."); }
    else if (x.internal && x.internal.level === "some") { score -= 1; reasons.push("One clue suggests it may be filled from inside."); }
    if (x.needsSponsorship && x.sponsor) {
      const listed = x.sponsor.results.some((r) => r.status === "listed"), data = x.sponsor.results.some((r) => r.status !== "no_data");
      if (listed) { score += 1; reasons.push("The company appears in an official sponsor list. This shows past sponsorship, not a promise for this job."); } else if (data) { score = Math.min(score, 0); reasons.push("The company was not found under this name in the loaded official sponsor lists. That does not mean it never sponsors, so check the employer's own page."); }
    }
    if (x.needsSponsorship && x.nosponsor && x.nosponsor.status === "no") { score = Math.min(score, -1); reasons.push("The job text says it does not offer visa sponsorship."); }
    const strongFit = !x.fit || x.fit.level === "strong";
    const action = score >= 3 && strongFit ? "apply" : score >= 1 ? "tailor" : score >= 0 ? "think" : "skip";
    const title = { apply: "Worth applying now", tailor: "Worth applying with a tailored resume", think: "Think before you apply", skip: "Probably not worth your time" }[action];
    return { action, title, reasons };
  }
  const api = { decide };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_advice = api;
})(typeof self !== "undefined" ? self : this);
