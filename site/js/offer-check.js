(function () {
  "use strict";
  var btns = document.querySelectorAll("[data-lang-btn]");
  function apply(l) {
    var en = document.querySelectorAll(".l-en"), hi = document.querySelectorAll(".l-hi"), i;
    for (i = 0; i < en.length; i++) en[i].hidden = l !== "en";
    for (i = 0; i < hi.length; i++) hi[i].hidden = l !== "hi";
    for (i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-lang-btn") === l ? "true" : "false");
  }
  var saved = "en";
  try { saved = localStorage.getItem("lh-offer-lang") === "hi" ? "hi" : "en"; } catch (e) {}
  apply(saved);
  for (var i = 0; i < btns.length; i++) btns[i].addEventListener("click", function () {
    var l = this.getAttribute("data-lang-btn");
    apply(l);
    try { localStorage.setItem("lh-offer-lang", l); } catch (e) {}
  });
  var cp = document.querySelector("[data-copy-fwd]");
  if (cp) cp.addEventListener("click", function () {
    var spans = document.querySelectorAll(".fwd-text span"), t = "", i, note = document.getElementById("fwd-note");
    for (i = 0; i < spans.length; i++) if (!spans[i].hidden) t = spans[i].textContent;
    var ok = function () { if (note) note.textContent = "Copied."; }, no = function () { if (note) note.textContent = "Select the message and copy it."; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, no); else no();
  });
})();
