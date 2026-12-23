// Email alerts sign-up. The pasted resume is read here, on the device, only to suggest job titles; it is never sent.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var TITLES = ["software engineer", "software developer", "data analyst", "business analyst", "data engineer", "data scientist", "devops engineer", "project manager", "product manager", "qa engineer", "test engineer", "nurse", "care assistant", "chef", "electrician", "welder", "driver", "accountant", "financial analyst", "mechanical engineer", "civil engineer", "designer", "marketing manager", "sales manager", "teacher", "pharmacist"];
  var box = $("al-resume"), titles = $("al-titles");
  if (!box) return;
  box.addEventListener("input", function () {
    var text = " " + box.value.toLowerCase().replace(/\s+/g, " ") + " ";
    var found = TITLES.filter(function (t) { return text.indexOf(t) >= 0; }).slice(0, 5);
    if (found.length) titles.value = found.join(", ");
  });
  var list = function (v) { return v.split(",").map(function (x) { return x.trim(); }).filter(Boolean); };
  $("al-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var out = $("al-out"); out.textContent = "Sending…";
    fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: $("al-email").value, titles: list(titles.value), countries: list($("al-countries").value), company: $("al-company").value.trim(), news: $("al-news").checked, consent: $("al-consent").checked }) })
      .then(function (r) { return r.json(); }).then(function (d) { out.textContent = d.message || d.error; })
      .catch(function () { out.textContent = "Could not reach the server. Please try again."; });
  });
})();
