// Company sponsor check. Runs in the visitor's browser with the same matching code as the extension (sponsor.js).
// The company name is looked up in a list downloaded from this site; it is never sent anywhere.
(function () {
  "use strict";
  var NAMES = { us: "United States", uk: "United Kingdom", ca: "Canada", nl: "Netherlands", fi: "Finland", dk: "Denmark", ie: "Ireland" };
  // What "listed" means differs by list (same wording as the extension).
  var LISTED = {
    fi: "Appears on Finland's list of certified employers (the fast-track route). This shows the employer is certified, not a promise for this job.",
    dk: "Appears on Denmark's Fast-Track certified companies list. This shows the company may hire from outside the EU/EEA on the quick route, not a promise for this job.",
    ie: "Appears in Ireland's published permits-issued-to-companies statistics. This is not a sponsor register: it only shows the company was issued work permits in that period."
  };
  var NOT = { ie: "Not found under this exact name in the permit statistics. This does not mean the company never sponsors." };
  var form = document.getElementById("sc-form"), inp = document.getElementById("sc-company"), sel = document.getElementById("sc-country"), out = document.getElementById("sc-out");
  if (!form || !window.JC_sponsor) return;
  var cache = {}, datesP = null;

  function getJSON(path) {
    return fetch(path, { credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
  }
  function loadList(c) {
    if (!cache[c]) cache[c] = getJSON("/d/data/sponsors_" + c + ".json").catch(function (e) { delete cache[c]; throw e; });
    return cache[c];
  }
  function loadDates() {
    if (!datesP) datesP = getJSON("/d/data/list-dates.json").catch(function () { return {}; });
    return datesP;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

  function render(company, c, res, dates) {
    out.textContent = "";
    var r = res.results[0];
    var card = el("div", "card res" + (r && r.status === "listed" ? " ok" : ""));
    card.appendChild(el("h2", null, company + " in " + NAMES[c]));
    if (!r || r.status === "no_data") {
      card.appendChild(el("p", null, "The official list for " + NAMES[c] + " could not be read. Please try again later."));
    } else if (r.status === "listed") {
      var t = LISTED[c] || "Appears in the official list (" + plural(r.n, "record") + "). This shows past sponsorship, not a promise for this job.";
      if (LISTED[c] && c !== "ie") t += " (" + plural(r.n, "record") + ")";
      if (c === "us") t += " Certified applications are not approved visas.";
      card.appendChild(el("p", null, t));
      if (r.matchType === "variant") card.appendChild(el("p", "caution", "Matched on a similar company name (" + r.matchedKey + "), so check it is the same company."));
      if (r.routes && r.routes.length) card.appendChild(el("p", "src", "Routes in the list: " + r.routes.join(", ")));
      var rep = el("a", "src", "Report a wrong match");
      rep.href = JC_sponsor.reportWrongMatchMailto({ company: company, country: c, results: res.results });
      var p = el("p"); p.appendChild(rep); card.appendChild(p);
    } else {
      card.appendChild(el("p", null, (NOT[c] || "Not found under this exact name. The company may use another name, or may not sponsor.")));
      if (r.related && r.related.length) card.appendChild(el("p", null, "Similar listed names (check if it is the same company): " + r.related.join(", ") + "."));
    }
    var m = dates["sponsors_" + c + ".json"];
    if (m && m.date) {
      var s = el("p", "src", "List built " + m.date + (m.rows ? " (" + m.rows + " rows)" : "") + ". ");
      if (typeof m.source_url === "string" && m.source_url.indexOf("https://") === 0) { var a = el("a", null, "Official source"); a.href = m.source_url; a.rel = "noopener"; s.appendChild(a); }
      card.appendChild(s);
    }
    card.appendChild(el("p", "src", "A match is a signal, not a promise. Free guidance, not legal advice."));
    card.appendChild(shareRow(company, c));
    out.appendChild(card);
  }

  // A shared link carries only the company and country; the result is always worked out again here from the official list.
  function shareRow(company, c) {
    var url = "https://getlanternhire.com/sponsor-check/#c=" + c + "&q=" + encodeURIComponent(company);
    var p = el("p"), b = el("button", "pill", "Copy link to share"); b.type = "button";
    b.addEventListener("click", function () {
      var done = function () { b.textContent = "Link copied"; };
      if (navigator.share) navigator.share({ title: "Sponsor check: " + company, url: url }).catch(function () {});
      else navigator.clipboard.writeText(url).then(done, function () { p.appendChild(el("span", "src", " " + url)); });
    });
    p.appendChild(b); return p;
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var company = inp.value.replace(/\s+/g, " ").trim(), c = sel.value;
    out.textContent = "";
    if (company.length < 2 || !NAMES[c]) { out.appendChild(el("p", null, "Please type the company name (at least two letters).")); return; }
    out.appendChild(el("p", "muted", "Checking the " + NAMES[c] + " list. A large list can take a few seconds the first time."));
    Promise.all([loadList(c), loadDates()]).then(function (v) {
      var lists = {}; lists[c] = v[0];
      render(company, c, JC_sponsor.lookup(company, c, lists), v[1]);
    }).catch(function () {
      out.textContent = ""; out.appendChild(el("p", "caution", "The list could not be loaded. Please check your connection and try again."));
    });
  });
  var h = new URLSearchParams(location.hash.slice(1));
  if (h.get("q") && NAMES[h.get("c")]) { inp.value = h.get("q").slice(0, 120); sel.value = h.get("c"); form.requestSubmit(); }
})();
