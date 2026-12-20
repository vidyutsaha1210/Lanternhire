(function () {
  "use strict";
  var T = window.JC_tracker, S = window.JC_sync, KEY = "lh-tracker", $ = function (id) { return document.getElementById(id); };
  var LABEL = { saved: "Saved", applied: "Applied", interview: "Interview", offer: "Offer", rejected: "Rejected", closed: "Closed" };
  var mem = null;
  function load() { try { var r = localStorage.getItem(KEY); if (r) { var o = JSON.parse(r); return S.clean(o); } } catch (e) {} return mem || T.empty(); }
  function save(s) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { $("mj-addmsg").textContent = "This browser would not save the list, so it will be lost when you close the page."; } }
  function apply(fn) { save(fn(load())); render(); }
  function el(tag, attrs) { var e = document.createElement(tag), k; for (k in attrs || {}) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c != null && c !== "") e.append(c.nodeType ? c : document.createTextNode(c)); } return e; }
  function row(j, now) {
    var due = T.dueFollowUps({ jobs: [j] }, now).length > 0, ok = /^https?:\/\//i.test(j.url);
    var sel = el("select", { "aria-label": "Status" }); T.STATUSES.forEach(function (s) { var o = el("option", { value: s }, LABEL[s]); if (s === j.status) o.selected = true; sel.append(o); });
    sel.onchange = function () { apply(function (s) { return T.setStatus(s, j.id, sel.value, Date.now()); }); };
    var fu = el("input", { type: "date", "aria-label": "Follow-up date" }); fu.value = j.followUp || ""; fu.onchange = function () { apply(function (s) { return T.setFollowUp(s, j.id, fu.value, Date.now()); }); };
    var note = el("textarea", { "aria-label": "Notes", placeholder: "Notes", maxlength: "2000" }); note.value = j.note || ""; note.onchange = function () { apply(function (s) { return T.addNote(s, j.id, note.value, Date.now()); }); };
    var del = el("button", { class: "pill", type: "button" }, "Remove"); del.onclick = function () { apply(function (s) { return T.remove(s, j.id); }); };
    return el("div", { class: "job", "data-id": j.id }, el("b", {}, ok ? el("a", { href: j.url, target: "_blank", rel: "noopener noreferrer" }, j.title) : j.title),
      el("span", { class: "src" }, j.company ? " - " + j.company : ""), el("br"), j.verdict ? el("span", { class: "tag" }, j.verdict) : "", due ? el("span", { class: "due" }, "Follow up due") : "",
      el("label", { class: "f" }, "Status"), sel, el("label", { class: "f" }, "Follow up on"), fu, el("label", { class: "f" }, "Notes"), note, el("div", { class: "bar" }, del));
  }
  function render() {
    var s = load(), now = Date.now(), c = T.counts(s), box = $("mj-list");
    $("mj-counts").textContent = c.total ? c.total + " saved - " + T.dueFollowUps(s, now).length + " follow-ups due. Saved only in this browser. Nothing is uploaded." : "Nothing saved yet. Saved only in this browser. Nothing is uploaded.";
    var kids = T.STATUSES.map(function (st) { var items = T.list(s, { status: st }); if (!items.length) return null;
      var card = el("div", { class: "card", "data-status": st }, el("h2", {}, LABEL[st] + " (" + items.length + ")")); items.forEach(function (j) { card.append(row(j, now)); }); return card; }).filter(Boolean);
    box.replaceChildren.apply(box, kids);
  }
  $("mj-add").onclick = function () {
    var j = { title: $("mj-title").value.trim(), company: $("mj-company").value.trim(), url: $("mj-url").value.trim() }, msg = $("mj-addmsg");
    if (!j.title) { msg.textContent = "Add a job title."; return; }
    if (!/^https?:\/\/[^\s]+\.[^\s]+/i.test(j.url)) { msg.textContent = "Add the link to the job, starting with https://"; return; }
    var before = T.counts(load()).total; apply(function (s) { return T.save(s, j, "Added by hand", Date.now()); });
    if (T.counts(load()).total === before) { msg.textContent = "That job is already saved."; return; }
    $("mj-title").value = $("mj-company").value = $("mj-url").value = ""; msg.textContent = "Saved.";
  };
  var sm = function (t) { $("mj-msg").textContent = t; };
  $("mj-make").onclick = function () { S.makeCode(load(), $("mj-pass").value).then(function (c) { $("mj-code").value = c; sm("Code made. Paste it on your other device and enter the same passphrase there. Keep the passphrase: it cannot be recovered."); }, function (e) { sm(e.message); }); };
  $("mj-copy").onclick = function () { var v = $("mj-code").value; if (!v) { sm("Make a code first."); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { sm("Copied."); }, function () { $("mj-code").select(); sm("Select the code and copy it."); }); };
  $("mj-join").onclick = function () { S.readCode($("mj-code").value, $("mj-pass").value).then(function (r) { var before = T.counts(load()).total, after = 0;
    apply(function (s) { var m = S.merge(s, r); after = m.jobs.length; return Object.assign({}, s, m); }); sm("Done. " + (after - before) + " new job" + (after - before === 1 ? "" : "s") + " added, " + after + " in total."); }, function (e) { sm(e.message); }); };
  // A phone link from the extension carries the code after "#c=". The part after "#" is never sent to any server.
  try { var m = /^#c=(LH[12]\.[A-Za-z0-9_-]+)$/.exec(location.hash); if (m) { $("mj-code").value = m[1]; history.replaceState(null, "", location.pathname); sm("Code found. Enter your passphrase, then press Add jobs from this code."); $("mj-pass").focus(); } } catch (e) {}
  render();
})();
