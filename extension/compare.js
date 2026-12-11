(async function () {
  const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => k === "class" ? (e.className = v) : e.setAttribute(k, v)); kids.flat().forEach((k) => e.append(k)); return e; };
  const getJson = async (p) => { try { const r = await fetch(chrome.runtime.getURL(p)); return r.ok ? await r.json() : null; } catch (e) { return null; } };
  const safe = (u) => (/^https:\/\//i.test(u || "") ? u : null);
  const idx = (await getJson("packs/countries/index.json")) || { countries: [] }, picks = document.getElementById("picks"), out = document.getElementById("out"), msg = document.getElementById("msg"), MAX = 4;
  const start = new URLSearchParams(location.search).get("c"); const chosen = new Set(start && idx.countries.some((c) => c.code === start) ? [start] : []);
  async function draw() {
    out.replaceChildren(); msg.textContent = chosen.size ? "" : "Choose at least two countries to compare.";
    for (const code of chosen) {
      const p = await getJson("packs/countries/" + code + ".json"), col = h("div", { class: "col", "data-country": code }); out.append(col);
      if (!p) { col.append(h("p", {}, "Could not load this country.")); continue; }
      col.append(h("h2", {}, p.name), h("p", { class: "small muted" }, "Written " + p.updated + (p.checked ? "; official pages checked " + p.checked : "")));
      if (p.review) col.append(h("p", { class: "small caut" }, "An official page behind this information changed or could not be read. Check the official links."));
      (p.routes || []).forEach((rt) => { const pr = rt.processing, u = safe(rt.official_url);
        col.append(h("div", { class: "rt" }, h("b", {}, rt.title), h("span", { class: "small" }, rt.work_permit === true ? "Gives permission to work for an employer. " : ""),
          h("p", { class: "small" }, h("b", {}, "Processing time: "), pr ? pr.text + " (as of " + pr.as_of + ")" : "not published"),
          h("p", { class: "small" }, (rt.documents || []).length + " document" + ((rt.documents || []).length === 1 ? "" : "s") + " listed. ", u ? h("a", { href: u, target: "_blank", rel: "noopener" }, "Official page") : "", " ", h("a", { href: "checklist.html?c=" + encodeURIComponent(code) + "&r=" + encodeURIComponent(rt.id) }, "Checklist")))); });
    }
  }
  idx.countries.forEach((c) => { const cb = h("input", { type: "checkbox", value: c.code, "aria-label": c.name }); cb.checked = chosen.has(c.code);
    cb.onchange = () => { if (cb.checked) { if (chosen.size >= MAX) { cb.checked = false; msg.textContent = "You can compare up to " + MAX + " countries."; return; } chosen.add(c.code); } else chosen.delete(c.code); draw(); };
    picks.append(h("label", {}, cb, c.name)); });
  draw();
})();
