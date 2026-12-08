// Reads the job on the page the user is looking at. Uses the standard schema.org JobPosting data most job pages publish.
// Runs only when the user clicks the extension button. Reads nothing else and sends nothing anywhere.
function __jcExtract() {
  const out = { url: location.href, host: location.hostname, source: "none" };
  const nodes = [];
  const walk = (x) => { if (!x) return; if (Array.isArray(x)) return x.forEach(walk); if (typeof x === "object") { nodes.push(x); if (x["@graph"]) walk(x["@graph"]); } };
  document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => { try { walk(JSON.parse(s.textContent)); } catch (e) {} });
  const isJob = (n) => { const t = n["@type"]; return t === "JobPosting" || (Array.isArray(t) && t.includes("JobPosting")); };
  const jp = nodes.find(isJob);
  const text = (v) => (v == null ? "" : typeof v === "string" ? v : Array.isArray(v) ? text(v[0]) : (v.name || v.value || ""));
  if (jp) {
    out.source = "jsonld";
    out.title = text(jp.title);
    out.company = text(jp.hiringOrganization);
    out.datePosted = text(jp.datePosted);
    out.validThrough = text(jp.validThrough);
    out.identifier = text(jp.identifier);
    out.employmentType = text(jp.employmentType);
    out.remote = String(jp.jobLocationType || "").toUpperCase().includes("TELECOMMUTE");
    const loc = Array.isArray(jp.jobLocation) ? jp.jobLocation[0] : jp.jobLocation;
    const addr = (loc && loc.address) || {};
    out.city = text(addr.addressLocality); out.region = text(addr.addressRegion); out.country = text(addr.addressCountry);
    if (!out.country && jp.applicantLocationRequirements) out.country = text(jp.applicantLocationRequirements);
    const raw = text(jp.description);
    out.description = raw ? (new DOMParser().parseFromString(raw.replace(/<\/?(li|p|div|h[1-6]|br|tr|td|ul|ol|section|article)\b[^>]*>/gi, " "), "text/html").body.textContent || "").replace(/\s+/g, " ").trim().slice(0, 20000) : "";
    out.hasSalary = !!jp.baseSalary;
    // schema.org baseSalary: MonetaryAmount {currency, value: number | QuantitativeValue {value|minValue|maxValue, unitText}}
    try {
      const bs = Array.isArray(jp.baseSalary) ? jp.baseSalary[0] : jp.baseSalary;
      if (bs && typeof bs === "object") {
        const v = bs.value && typeof bs.value === "object" ? bs.value : bs;
        const num = (x) => { const n = parseFloat(String(x == null ? "" : x).replace(/[^0-9.]/g, "")); return isFinite(n) && n > 0 ? n : null; };
        let min = num(v.minValue), max = num(v.maxValue); const single = num(v.value);
        if (min == null && max == null && single != null) { min = single; max = single; }
        if (min == null) min = max; if (max == null) max = min;
        const per = String(v.unitText || bs.unitText || "").toUpperCase();
        const cur = String(bs.currency || v.currency || "").toUpperCase();
        if (min != null) out.salary = { min, max, currency: /^[A-Z]{3}$/.test(cur) ? cur : "", period: ["HOUR", "DAY", "WEEK", "MONTH", "YEAR"].includes(per) ? per : "" };
      }
    } catch (e) {}
    out.directApply = jp.directApply === true || jp.directApply === "true";
  } else {
    const og = (p) => { const m = document.querySelector(`meta[property="${p}"]`); return m ? m.content : ""; };
    out.title = og("og:title") || document.title || "";
    out.company = og("og:site_name") || "";
    // Newer Greenhouse job pages (job-boards.greenhouse.io) publish no schema.org data: read the visible page instead.
    if (/(^|\.)greenhouse\.io$/i.test(location.hostname)) {
      const q = (sel) => { const e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; };
      const title = q(".job__title") || q("h1") || og("og:title");
      if (title) {
        out.source = "page"; out.title = title;
        const m = /^Job Application for .+? at (.+)$/.exec(document.title || ""); out.company = m ? m[1].trim() : out.company;
        out.city = q(".job__location"); out.region = ""; out.country = ""; out.datePosted = ""; out.validThrough = ""; out.remote = /remote/i.test(out.city);
        out.description = q(".job__description").slice(0, 20000); out.hasSalary = false; out.directApply = false;
      }
    }
  }
  return out;
}
if (typeof module !== "undefined" && module.exports) module.exports = { __jcExtract }; else __jcExtract();
