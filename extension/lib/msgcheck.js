// Checks a pasted recruiter message before you reply: the wording signs (same rules as job pages) plus where the sender's address really points. Sends nothing.
(function (root) {
  const scam = (typeof module !== "undefined" && module.exports) ? require("./scam.js") : root.JC_scam;
  const FREE = /^(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|aol|icloud|proton|protonmail|gmx|mail|zoho|yandex)\.[a-z.]+$/;
  const host = (s) => { let t = String(s || "").trim().toLowerCase(); if (!t) return ""; if (t.includes("@")) t = t.slice(t.lastIndexOf("@") + 1); else { t = t.replace(/^[a-z]+:\/\//, "").split(/[/?#]/)[0]; } return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(t.replace(/^www\./, "")) ? t.replace(/^www\./, "") : ""; };
  const same = (a, b) => a === b || a.endsWith("." + b) || b.endsWith("." + a);
  function check(message, sender, website) {
    const text = String(message || "").slice(0, 30000), from = host(sender), site = host(website), out = [];
    if (from && FREE.test(from)) out.push("The sender uses a free email service (" + from + "), not a company address.");
    else if (from && site && !same(from, site)) out.push("The sender's address ends in " + from + ", but the company website you gave is " + site + ". Contact the company through its own website before replying.");
    scam.flags({ description: text }).flags.forEach((f) => { if (!(f.id === "free_email" && from && FREE.test(from))) out.push(f.text); });
    const links = (text.match(/\b(?:bit\.ly|tinyurl\.com|t\.me|wa\.me)\/\S+/gi) || []);
    if (links.length) out.push("The message has a short or chat-app link, which hides where it goes.");
    return { signs: out, checkedSender: !!from, checkedSite: !!(from && site), summary: out.length ? out.length + (out.length === 1 ? " warning sign found" : " warning signs found") : "No warning signs found in what you pasted" };
  }
  const api = { check, host };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_msgcheck = api;
})(typeof self !== "undefined" ? self : this);
