// Warning signs of a job scam, from the posting text. Warning signs only, never proof. Runs on-device; sends nothing.
// Rules follow what official consumer-protection pages list as job-scam signs. Sources actually read (4 Dec 2026):
//  US  FTC            https://consumer.ftc.gov/articles/job-scams  (pay for starter kits/training/certifications; fake cheques; unrealistic earnings; report: https://reportfraud.ftc.gov/)
//  UK  GOV.UK         https://www.gov.uk/government/news/new-year-jobseekers-urged-to-watch-out-for-7-signs-of-job-scams  (unrealistic salary; offer without interview; asked for money incl. training, uniforms, DBS checks; report: https://www.jobsaware.co.uk/report)
//  UK  Report Fraud   https://www.reportfraud.police.uk/recruitment-scams/  (upfront payments for equipment/training/security checks; bank details for salary; webmail addresses)
//  CA  Canadian Anti-Fraud Centre  https://antifraudcentre-centreantifraude.ca/scams-fraudes/job-emploi-eng.htm  (web-based email instead of business domain; fees; receive/forward money; high pay for minimal work; report: https://reportcyberandfraud.canada.ca)
// Not found on the pages read (so no rule): "interview only on WhatsApp/Telegram" as a listed sign is a plain-text-pattern judgement, so it is worded mildly.
(function (root) {
  const FREE = "gmail|googlemail|yahoo|ymail|hotmail|outlook|live|aol|icloud|proton(?:mail)?|gmx|mail|zoho|yandex";
  // id, regex, plain sentence. Phrases are deliberately specific to keep false positives low.
  const RULES = [
    ["pay_equipment", /\b(purchase|buy|pay for|cover the cost of)\s+(your own|the)\s+(equipment|laptop|computer|software|starter kit|supplies|uniform)s?\b[^.]{0,60}\b(before|upfront|up front|first|yourself)\b|\b(buy|purchase) (your own )?(equipment|laptop|starter kit)\b[^.]{0,40}\b(from (our|the) (vendor|supplier)|we will reimburse|reimburse)/i, "The text asks you to buy equipment or a kit yourself, sometimes with a promise of repayment. Official pages say real employers do not ask for this."],
    ["pay_training", /\b(pay|payment|fee)\b[^.]{0,30}\b(for|of)\b[^.]{0,20}\b(training|certification|starter kit|onboarding|registration|application)\b|\b(training|registration|application|onboarding|processing) fee\b|\bprocessing fee\b/i, "The text mentions a fee for training, registration, application or processing. Official pages say you should not pay to get a job."],
    ["pay_check", /\bpay for (your|the) (own )?(background check|dbs check|security check|credit check|screening)\b|\b(background|security) check fee\b/i, "You are asked to pay for your own background or security check. Official pages say employers normally cover these."],
    ["cheque", /\b(send|mail|issue|deposit)\s+(you\s+)?(a\s+)?(check|cheque)\b|\bcheque will be (sent|mailed)\b|\bdeposit (the|a) (check|cheque)\b[^.]{0,60}\b(send|transfer|forward|buy)\b/i, "The text involves sending or depositing a cheque. Fake cheques that you are asked to pass on are a known job-scam pattern."],
    ["bank_early", /\b(provide|send|share|submit|give)\b[^.]{0,30}\b(your )?(bank account|banking|bank details|routing number|account number|sort code|ssn|social security number|passport|driver'?s licen[cs]e|government id)\b[^.]{0,40}\b(to (apply|start|begin|get started)|before (the )?(interview|offer|you start|hiring)|to (receive|set up) (your )?(salary|pay|payment|direct deposit))/i, "The text asks for bank details or ID very early, before any offer. Official pages say to be careful sharing these during hiring."],
    ["messaging_only", /\b(interview|interviews|interviewed|hiring process|application)\b[^.]{0,50}\b(only |solely |exclusively )?(via|on|through|over|by)\s+(whatsapp|telegram|signal|text message)\b|\b(whatsapp|telegram)\b[^.]{0,30}\b(interview|to apply|to get started|HR manager|recruiter)\b|\b(contact|message|text) (us|our (hr|recruiter|manager))[^.]{0,20}\b(on|via) (whatsapp|telegram)\b/i, "The text says the interview or application happens on a messaging app such as WhatsApp or Telegram."],
    ["wire", /\b(by|via|through|using|send (us )?(a )?|make (a )?)\s*wire transfer\b|\bwire (the |us )?(money|funds)\b|\b(western union|moneygram)\b|\bgift cards?\b[^.]{0,40}\b(buy|purchase|send)\b|\b(buy|purchase)\b[^.]{0,30}\bgift cards?\b|\b(receive|forward|reship|repackage)\b[^.]{0,30}\b(packages?|parcels?|payments?|funds)\b[^.]{0,30}\b(forward|ship|send|on behalf)/i, "The text mentions wire transfers, gift cards, or receiving and forwarding money or packages. Official pages list these as scam patterns."],
    ["free_email", new RegExp("\\b(apply|send|email|e-mail|contact|resume|cv|hr|recruit\\w*|interview|hiring)\\b[^\\n]{0,80}[\\w.+-]{1,64}@(?:" + FREE + ")\\.(com|net|org|co\\.uk|ca)\\b", "i"), "The contact address in the text is a free web email address, not a company one. Official pages say to check this when someone claims to be a company."],
    ["easy_money", /\b(earn|make)\s+(up to\s+)?(\$|£|€|usd\s?|cad\s?)?\s?\d[\d,]{2,}(\s?[-–to]+\s?\d[\d,]*)?\s*(usd|dollars|pounds|euros)?\s*(per|a|\/|each)\s*(day|week|hour)\b.{0,120}\bno (prior )?(experience|skills|qualifications)\b|\bno (prior )?(experience|skills|qualifications)\b.{0,120}\b(earn|make)\s+(up to\s+)?(\$|£|€)\s?\d[\d,]{2,}\s*(per|a|\/)\s*(day|week)\b|\bget paid (daily|every day)\b[^.]{0,40}\bno experience\b/i, "The text promises high pay for no experience. Official pages say pay far above the norm for little work is a warning sign."],
    ["pressure", /\b(act now|apply (right )?now or|limited (spots|positions) (left|available)|offer expires (today|in \d+ hours?)|respond (within|in) \d+ hours? or|immediate start (required|guaranteed)|(hired|selected) (on the spot |immediately )?without (an |any )?interview|no interview (needed|required|necessary))\b/i, "The text rushes you or says there is no interview. Official pages list an offer with no interview as a warning sign; the rushing is our own caution."],
    ["deposit_ask", /\b(pay|send|submit|transfer)\b[^.]{0,40}\bsecurity deposit\b|\b(security|caution) deposit\b[^.]{0,40}\b(needed|required|payable)\b[^.]{0,30}\b(for your|to (join|start|confirm|receive))/i, "The text asks you for a deposit. Be careful about paying anything to get a job."],
    ["otp_ask", /\b(send|share|submit|provide|tell)\b[^.]{0,50}\bOTP\b/i, "The text asks for a one-time code. A code like that can give someone access to your accounts."],
    ["reply_bait", /\btext\s+["']?INTERESTED["']?\s+(on|to)\s+(whatsapp|telegram)\b|\bper day\b.{0,80}\breply\s+["']?YES\b|\breply\s+["']?YES\b.{0,80}\bper day\b/i, "The text offers work and asks you to answer with one word. Check the company through its own website before replying."],
    ["agency_charge", /\bpay\s+(the\s+|a\s+|our\s+)?(service|agency|placement|consultancy)\s+(charge|fee)\b|\b(send|pay|transfer)\b[^.]{0,30}(rs\.?|₹|inr|£|€|\$)\s?\d[\d,]*[^.]{0,60}\b(certificate of sponsorship|work permit|visa|offer letter)\b/i, "The text asks you to pay for the job, the visa or a sponsorship document. Check the official rules before paying anyone."],
    ["crypto_task", /\b(recruit|refer) (other|more) (people|members)\b[^.]{0,40}\b(earn|commission|bonus)\b|\bcomplete (simple )?tasks?\b[^.]{0,40}\b(earn|commission|deposit)\b|\bdeposit\b[^.]{0,30}\bunlock\b/i, "The text describes completing tasks for commission, recruiting others, or depositing money to unlock pay. Canadian officials list these as scam signs."]
  ];
  RULES.push(
    ["pay_visa_medical", /\bpay\b[^.]{0,60}\b(?:for\s+)?(?:your\s+)?(?:visa\s+processing|medical\s+test)\b|\bpay\b[^.]{0,40}\b(?:to|our)\s+agent\b/i, "The text asks you to pay for a visa, a medical test or an agent. Check the official rules before paying anyone."],
    ["deposit_offer", /\bdeposit\b[^.]{0,30}\b(?:required|needed)\b[^.]{0,30}\b(?:confirm|secure|release|receive)\b[^.]{0,30}\b(?:job|offer|position)/i, "The text asks you for a deposit. Be careful about paying anything to get a job."],
    ["video_tasks", /\b(?:like|rate|review)\b(?:\s+and\s+(?:like|rate|review))?\s+(?:youtube\s+)?(?:videos|hotels|apps)\b[^.]{0,40}\b(?:earn|paid|money|income)\b/i, "The text offers money for liking or rating things. This is a common task scam."],
    ["rating_daily", /\bearn\b[^.]{0,30}\b(?:by\s+)?(?:rating|liking)\s+(?:hotels|videos|apps|products)\b/i, "The text offers money for liking or rating things. This is a common task scam."],
    ["telegram_start", /\bcontact\b[^.]{0,50}\b(?:on|via)\s+(?:telegram|whatsapp)\b[^.]{0,30}\bto\s+(?:start|begin|apply)\b/i, "The text asks you to start on a messaging app. Check the company through its own website first."],
    ["charges_in", /\bpay\b[^.]{0,40}\b(?:registration|processing|joining|training)\s+(?:charges?|amount)\b|\b(?:rs\.?|₹|inr)\s?\d[\d,]*\s+(?:as|for)\s+(?:the\s+)?(?:registration|processing|joining|training)\b/i, "The text asks you for a payment to proceed. Check the official rules before paying anyone."],
    ["bank_for_offer", /\b(?:share|send|submit|provide)\b[^.]{0,30}\bbank\s+(?:account\s+)?details\b[^.]{0,80}\b(?:to\s+(?:receive|get|release)|for)\b[^.]{0,20}\boffer\b/i, "The text asks for your bank details before you have an offer. Check the company through its own website first."],
    ["money_mule", /\breceive\b[^.]{0,30}\b(?:funds|money|payments)\b[^.]{0,30}\b(?:your\s+(?:bank\s+)?account)\b[^.]{0,60}\b(?:transfer|send|forward|convert)\b/i, "The text asks you to receive money and pass it on. This can make you part of a fraud."],
    ["fee_es", /\b(?:env[ií]e|pague|abone)\b[^.]{0,60}\b(?:cuota|tasa|dep[oó]sito)\b/i, "The text (in Spanish) asks you to send or pay a fee. You should not pay to get a job."]
  );
  // A warning to applicants, or a description of the employer's own product, is not a request to the applicant.
  const NOTASK = /\b(?:we|company)\s+(?:will\s+)?(?:never|do\s+not|does\s+not|don't)\s+(?:ever\s+)?(?:ask|charge|request|interview|contact|conduct)\b|\bbeware\s+of\b[^.]{0,60}\b(?:scams?|fraud)|\bour\s+(?:app|product|platform)\s+(?:helps|lets|allows|enables)\s+(?:users|customers|people)\b/i;
  const REPORT = {
    US: ["United States", "https://reportfraud.ftc.gov/"],
    CA: ["Canada", "https://reportcyberandfraud.canada.ca"],
    GB: ["England, Wales and Northern Ireland; in Scotland call 101", "https://www.reportfraud.police.uk/"]
  };
  function countryKey(c) {
    const s = String(c || "").trim().toUpperCase();
    if (/^(US|USA|UNITED STATES)/.test(s)) return "US";
    if (/^(CA|CAN|CANADA)$/.test(s)) return "CA";
    if (/^(GB|UK|GBR|UNITED KINGDOM)$/.test(s)) return "GB";
    return "";
  }
  function flags(job) {
    job = job || {};
    const text = (String(job.title || "").slice(0, 300) + " . " + String(job.description || "").slice(0, 30000)).replace(/\s+/g, " ").split(/(?<=[.!?])\s+/).filter((s) => !NOTASK.test(s)).join(" ");
    const out = [];
    for (const r of RULES) if (r[1].test(text)) out.push({ id: r[0], text: r[2] });
    const level = out.length >= 2 ? "several" : out.length === 1 ? "some" : "none";
    let note = "These are warning signs found in the wording, not proof that the job is a scam, and a clean result does not prove it is safe.";
    if (out.length) {
      const k = countryKey(job.country);
      if (k) note += " If you think you have been targeted, you can report it to " + REPORT[k][1] + " (" + REPORT[k][0] + ").";
      note += " Do not pay or share bank details or ID until you have checked the company through its own official website.";
    }
    return { level, flags: out, note };
  }
  const api = { flags };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_scam = api;
})(typeof self !== "undefined" ? self : this);
