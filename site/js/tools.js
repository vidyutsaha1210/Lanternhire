// Tools page: pay and fees, start-date planner, message check. Everything runs in the browser; nothing typed here is sent anywhere.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function link(url, text) { var a = el("a", null, text); if (/^https:\/\//.test(url || "")) a.href = url; a.rel = "noopener"; return a; }
  var today = new Date().toISOString().slice(0, 10);

  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-tab]"));
  function show(name) {
    tabs.forEach(function (t) { var on = t.getAttribute("data-tab") === name; t.setAttribute("aria-selected", on ? "true" : "false"); $("panel-" + t.getAttribute("data-tab")).hidden = !on; });
  }
  tabs.forEach(function (t) { t.addEventListener("click", function () { show(t.getAttribute("data-tab")); history.replaceState(null, "", "#" + t.getAttribute("data-tab")); }); });
  var h = new URLSearchParams(location.hash.slice(1)), first = (location.hash.slice(1).split("&")[0] || "pay");
  show(tabs.some(function (t) { return t.getAttribute("data-tab") === first; }) ? first : "pay");

  // ---- pay and fees
  var data = null, sel = $("pay-country"), out = $("pay-out");
  function draw() {
    out.textContent = "";
    if (!data || !sel.value) return;
    var c = data.countries[sel.value], card = el("div", "card res");
    card.appendChild(el("h2", null, c.name + (c.visa ? ": " + c.visa : "")));
    var hasFigure = (c.levels && c.levels.length) || c.sets;
    $("pay-fields").hidden = !hasFigure;
    if (hasFigure) {
      $("pay-unit").textContent = "Gross pay in " + c.currency + ", before tax";
      var r = JC_paycheck.check(data, sel.value, $("pay-amount").value, $("pay-period").value, today, $("pay-age").value);
      if ($("pay-amount").value) card.appendChild(el("p", "verdict " + r.state, JC_paycheck.HEAD[r.state]));
      r.lines.forEach(function (t) { card.appendChild(el("p", null, t)); });
      if (!$("pay-amount").value) (c.levels || []).filter(function (l) { var t = new Date().toISOString().slice(0, 10); return (!l.from || t >= l.from) && (!l.to || t <= l.to); }).forEach(function (l) { card.appendChild(el("p", null, l.label + ": " + c.currency + " " + l.amount.toLocaleString("en-US") + " a " + c.period)); });
      if (c.note) card.appendChild(el("p", "muted", c.note));
    } else card.appendChild(el("p", null, c.none || "We have no confirmed salary figure for this country yet."));
    if (c.source) { var s = el("p", "src", "Read " + data.read + ". "); s.appendChild(link(c.source, "Official page")); card.appendChild(s); }
    card.appendChild(el("h3", null, "Government fees"));
    if (c.fees && c.fees.length) {
      var ul = el("ul"); c.fees.forEach(function (f) { var li = el("li", null, f.text + " "); if (f.url || c.fee_source) li.appendChild(link(f.url || c.fee_source, "Source")); ul.appendChild(li); }); card.appendChild(ul);
    } else card.appendChild(el("p", "muted", "No fee figure confirmed yet. Check the official page."));
    if (c.payer) { var pp = el("p", null, c.payer + " "); if (c.payer_url) pp.appendChild(link(c.payer_url, "Source")); card.appendChild(pp); }
    card.appendChild(el("p", "src", "Free guidance, not legal advice."));
    out.appendChild(card);
  }
  fetch("/tools/pay.json", { credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error(); return r.json(); }).then(function (d) {
    data = d;
    Object.keys(d.countries).sort(function (a, b) { return d.countries[a].name.localeCompare(d.countries[b].name); }).forEach(function (k) { var o = el("option", null, d.countries[k].name); o.value = k; sel.appendChild(o); });
    if (h.get("c") && d.countries[h.get("c")]) sel.value = h.get("c");
    ["pay-country", "pay-amount", "pay-period", "pay-age"].forEach(function (id) { $(id).addEventListener("input", draw); });
    sel.addEventListener("change", function () { var c = d.countries[sel.value]; if (c && c.period) $("pay-period").value = c.period; draw(); });
    if (sel.value && d.countries[sel.value].period) $("pay-period").value = d.countries[sel.value].period;
    draw();
  }).catch(function () { out.textContent = "The figures could not be loaded. Please try again."; });

  // ---- start-date planner
  $("plan-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var box = $("plan-out"); box.textContent = "";
    var p = JC_planner.plan($("plan-start").value, $("plan-weeks").value, $("plan-spare").value, today);
    if (!p) { box.appendChild(el("p", "caution", "Enter a start date, and the processing time in weeks (1 to 104).")); return; }
    var card = el("div", "card res");
    if (p.late) card.appendChild(el("p", "caution", "The application day has already passed. Ask the employer about a later start date."));
    var ol = el("ol"); p.steps.forEach(function (s) { ol.appendChild(el("li", null, s.date + " — " + s.title)); }); card.appendChild(ol);
    var b = el("button", "pill", "Add to my calendar"); b.type = "button";
    b.addEventListener("click", function () {
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JC_planner.ics(p.steps, "visa plan")], { type: "text/calendar" })); a.download = "lanternhire-visa-plan.ics"; a.click(); URL.revokeObjectURL(a.href);
    });
    card.appendChild(b); card.appendChild(el("p", "src", "Three weeks for collecting documents is our suggestion, not an official rule."));
    box.appendChild(card);
  });

  // ---- message check
  $("msg-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var box = $("msg-out"); box.textContent = "";
    var text = $("msg-text").value, sender = $("msg-sender").value;
    if (!text.trim() && !sender.trim()) { box.appendChild(el("p", "caution", "Paste the message or the sender's email address.")); return; }
    var r = JC_msgcheck.check(text, sender, $("msg-site").value), card = el("div", "card res");
    card.appendChild(el("p", "verdict " + (r.signs.length ? "below" : "depends"), r.summary));
    var ul = el("ul"); r.signs.forEach(function (s) { ul.appendChild(el("li", null, s)); }); card.appendChild(ul);
    card.appendChild(el("p", null, "This is not proof either way. Never pay to get a job, and contact the company through its own website before sharing ID or bank details."));
    var p = el("p"); p.appendChild(link("https://getlanternhire.com/check-offer/", "Check the offer on official government pages")); card.appendChild(p);
    box.appendChild(card);
  });
})();
