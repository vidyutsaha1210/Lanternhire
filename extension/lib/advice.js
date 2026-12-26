// Puts the checks together into one plain answer: is this job worth your time? A guide, not a prediction.
(function (root) {
  // in: {job: score.evaluate result, fit, internal, needsSponsorship, sponsor: lookup result or null, hasResume, scam: scam.flags result}
  function decide(x) {
    const reasons = []; const j = x.job || {};
    if (j.verdict === "stale") return { action: "skip", title: "Check before applying", reasons: ["There is evidence this posting may be closed (an end date that has passed, or it is missing from the company's own hiring page). Check the company's own hiring page before you spend time on it."] };
    const scam = x.scam && x.scam.level !== "none" ? x.scam.level : "";
    if (scam === "several") return { action: "skip", title: "Probably not worth your time", reasons: ["The job text has several warning signs of a scam. Read them below, and do not pay or share bank details or ID."] };
    let score = 0;
    if (j.verdict === "active") { score += 2; reasons.push("The job is listed on the company's own hiring page."); } else if (j.verdict === "listed") { score += 1; reasons.push(j.level === "board" ? "The job is listed on a hiring board, but it is not confirmed that the board belongs to the company." : "The job is listed on a hiring page that matches the company name, but ownership is not confirmed."); } else if (j.verdict === "recent") { score += 0; reasons.push("The job was posted recently, but it could not be checked on the company's own hiring page."); } else if (j.verdict === "look") { score += 0; reasons.push("The job needs a closer look before you spend time on it."); }
    if (x.hasResume && x.fit && x.fit.level !== "unknown") {
      if (x.fit.level === "strong") { score += 2; reasons.push("Many of the job's key words appear in your resume."); }
      else if (x.fit.level === "possible") { score += 1; reasons.push("Your resume covers part of what the job asks for. Add the missing items you truly have."); }
      else { score = Math.min(score - 1, 0); reasons.push("Your resume covers little of what the job asks for."); }
      (x.fit.notes || []).filter((n) => /gap|does not show/.test(n)).forEach((n) => reasons.push(n));
    }
    if (x.internal && x.internal.level === "several") { score -= 2; reasons.push("Several clues suggest it may be filled from inside."); }
    else if (x.internal && x.internal.level === "some") { score -= 1; reasons.push("One clue suggests it may be filled from inside."); }
    // What the ad itself says about visas. An offer in the text keeps a missing list entry from counting against the job.
    const offers = !!(x.needsSponsorship && x.nosponsor && x.nosponsor.status === "yes");
    if (offers) { score += 1; reasons.push("The job text says visa sponsorship or visa support is available. Confirm it with the employer."); }
    if (x.needsSponsorship && x.sponsor) {
      // A list from one country says nothing about another, and a similar company name is not proof.
      const unknownCountry = x.sponsor.countryKnown === false, hits = x.sponsor.results.filter((r) => r.status === "listed");
      const listed = hits.some((r) => r.matchType !== "variant"), data = x.sponsor.results.some((r) => r.status !== "no_data");
      if (unknownCountry) { if (hits.length) reasons.push("The job's country is not clear, so sponsor lists were not counted. Check which country the job is in."); }
      else if (!listed && hits.length) { reasons.push("A similar company name is on an official sponsor list. It is not counted until you confirm it is the same company."); }
      else if (listed) { score += 1; reasons.push("The company appears in an official sponsor list. This shows past sponsorship, not a promise for this job."); } else if (data) { if (!offers) score = Math.min(score, 0); reasons.push("The company was not found under this name in the loaded official sponsor lists. That does not mean it never sponsors, so check the employer's own page."); }
    }
    if (x.needsSponsorship && x.nosponsor && x.nosponsor.status === "no") { score = Math.min(score, -1); reasons.push("The job text says it does not offer visa sponsorship."); }
    // Notes that inform without changing the advice.
    if (j.age != null && j.age > 180) reasons.push("This ad has been open for a long time (" + j.age + " days). Ask whether the role is still being filled.");
    if (x.language && x.language.text) reasons.push(x.language.text);
    const strongFit = !x.fit || x.fit.level === "strong";
    let action = score >= 3 && strongFit ? "apply" : score >= 1 ? "tailor" : score >= 0 ? "think" : "skip";
    // An open warning or an unconfirmed listing caps the advice, however good the resume or sponsor result is.
    const RANK = ["skip", "think", "tailor", "apply"];
    const cap = (top) => { if (RANK.indexOf(action) > RANK.indexOf(top)) action = top; };
    if (j.verdict === "listed" || j.verdict === "recent" || j.verdict === "unclear") cap("tailor");
    if (j.verdict === "look") cap("think");
    if (scam) { cap("think"); reasons.push("The job text has a warning sign of a scam. Read it below before you do anything."); }
    const title = { apply: "Worth applying now", tailor: "Worth applying with a tailored resume", think: "Think before you apply", skip: "Probably not worth your time" }[action];
    return { action, title, reasons };
  }
  const api = { decide };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_advice = api;
})(typeof self !== "undefined" ? self : this);
