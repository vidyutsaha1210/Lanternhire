(function () {
  var P = window.LanternhirePermit, sel = document.getElementById("country"), out = document.getElementById("results");
  document.getElementById("disclaimer").textContent = P.DISCLAIMER;
  function h(tag, attrs, kids) { var e = document.createElement(tag); for (var k in (attrs || {})) e.setAttribute(k, attrs[k]); [].concat(kids || []).forEach(function (c) { e.append(c); }); return e; }
  function link(text, url) { var u = P.safeUrl(url); return u ? h("a", { href: u, target: "_blank", rel: "noopener noreferrer" }, text) : document.createTextNode(""); }
  function items(list) { return h("ul", {}, list.map(function (x) { return h("li", {}, [x.text + " ", link("(source)", x.source_url)]); })); }
  function getJson(p) { return fetch(chrome.runtime.getURL(p)).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function render(res) {
    out.replaceChildren();
    if (!res.routes.length) { out.append(h("p", { class: "muted" }, "No routes found for this country yet.")); return; }
    out.append(h("p", { class: "verified" }, "Pack last verified: " + (res.lastVerified || "unknown")));
    res.routes.forEach(function (r) {
      var c = h("section", { class: "route" }, [
        h("span", { class: "tag" + (r.type === "self" ? " self" : "") }, r.typeLabel),
        r.directWorkPermit ? "" : h("span", { class: "tag warn" }, " Not a direct work permit"),
        h("h2", {}, r.title), h("p", {}, r.summary), h("p", { class: "small muted" }, r.appliesWhen),
        h("h3", {}, "Documents"), items(r.documents),
        h("h3", {}, "Processing time"), h("p", {}, [r.processing.text + " ", link("(source)", r.processing.source_url)]),
        r.fees.length ? [h("h3", {}, "Fees"), items(r.fees)] : "",
        h("h3", {}, "Steps"), items(r.steps),
        h("p", { class: "verified" }, ["Last verified: " + (r.lastVerified || "unknown") + " · ", link("Official page", r.officialUrl)])
      ].flat());
      out.append(c);
    });
    if (res.caveats.length) out.append(h("ul", { class: "small muted" }, res.caveats.map(function (x) { return h("li", {}, x); })));
  }
  sel.addEventListener("change", function () {
    if (!sel.value) { out.replaceChildren(); return; }
    getJson("packs/countries/" + sel.value + ".json").then(function (p) { if (!p) { out.replaceChildren(h("p", {}, "This country could not be loaded.")); return; } render(P.find(p, "work")); });
  });
  getJson("packs/countries/index.json").then(function (idx) {
    P.countryOptions(idx).forEach(function (c) { sel.append(h("option", { value: c.code }, c.name)); });
    var q = new URLSearchParams(location.search).get("country"); if (q) { sel.value = q.toLowerCase(); sel.dispatchEvent(new Event("change")); }
  });
})();
