// A trimmed copy of the ad text of each SAVED job, on this device only ("adtext" in chrome.storage.local). It lets "Say it once"
// compare saved jobs with the resume. It is not part of the job list, so it never goes into a sync code or a CSV export.
(function (root) {
  const KEY = "adtext", MAX_CHARS = 6000, MAX_JOBS = 400;
  // Returns a new map holding the text for this job, with entries of jobs no longer on the list dropped.
  function keep(map, tracker, id, text) {
    const ids = ((tracker && tracker.jobs) || []).map((j) => j.id), out = {};
    ids.slice(-MAX_JOBS).forEach((i) => { if (map && map[i]) out[i] = map[i]; });
    const t = String(text || "").trim().slice(0, MAX_CHARS); if (t && ids.indexOf(id) >= 0) out[id] = t;
    return out;
  }
  const drop = (map, id) => { const out = Object.assign({}, map || {}); delete out[id]; return out; };
  const api = { KEY, MAX_CHARS, keep, drop };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_adtext = api;
})(typeof self !== "undefined" ? self : this);
