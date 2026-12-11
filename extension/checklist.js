(async function () {
  const C = JC_checklist, h = (tag, attrs, ...kids) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => k === "class" ? (e.className = v) : e.setAttribute(k, v)); kids.flat().forEach((k) => e.append(k)); return e; };
  const getJson = async (p) => { try { const r = await fetch(chrome.runtime.getURL(p)); return r.ok ? await r.json() : null; } catch (e) { return null; } };
  const safe = (u) => (/^https:\/\//i.test(u || "") ? u : null), src = (u) => (safe(u) ? h("a", { href: u, target: "_blank", rel: "noopener" }, "official source") : "");
  const load = async () => (await chrome.storage.local.get("checklists")).checklists || C.empty(), save = (s) => chrome.storage.local.set({ checklists: s });
  const idx = (await getJson("packs/countries/index.json")) || { countries: [] }, csel = document.getElementById("country"), rsel = document.getElementById("route"), out = document.getElementById("out");
  const q = new URLSearchParams(location.search); let pack = null;
  idx.countries.forEach((c) => csel.append(h("option", { value: c.code }, c.name))); if (q.get("c") && idx.countries.some((c) => c.code === q.get("c"))) csel.value = q.get("c");
  const today = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); };
  async function pickCountry() { pack = await getJson("packs/countries/" + csel.value + ".json"); rsel.replaceChildren(); if (!pack) { out.replaceChildren(h("p", {}, "Could not load this country.")); return; }
    (pack.routes || []).forEach((r) => rsel.append(h("option", { value: r.id }, r.title))); if (q.get("r") && (pack.routes || []).some((r) => r.id === q.get("r"))) rsel.value = q.get("r"); q.delete("r"); draw(); }
  async function draw() {
    out.replaceChildren(); const rt = pack && (pack.routes || []).find((r) => r.id === rsel.value); if (!rt) return;
    const key = C.keyFor(csel.value, rt.id), st = await load(), cur = C.get(st, key);
    const docs = (rt.documents || []).concat(pack.general_documents || []).map((d) => ({ d, hash: C.hashText(d.text) }));
    const pr = C.progress(st, key, docs.map((x) => x.hash));
    if (pack.review) out.append(h("p", { class: "caut small" }, "An official page behind this information changed or could not be read since the last check. Open the official links and treat the details as possibly out of date."));
    out.append(h("div", { class: "card" }, h("b", {}, rt.title), h("p", { class: "small" }, rt.summary || ""), rt.applies_when ? h("p", { class: "small" }, h("b", {}, "Who this route is for: "), rt.applies_when) : "", h("p", { class: "small muted" }, "Information written " + pack.updated + (pack.checked ? "; official pages checked " + pack.checked : "") + ". "), safe(rt.official_url) ? h("a", { href: rt.official_url, target: "_blank", rel: "noopener" }, "Open the official page") : ""));
    if ((rt.steps || []).length) out.append(h("h2", {}, "The steps, in plain words"), h("div", { class: "card" }, h("ol", { class: "steps" }, rt.steps.map((s) => h("li", {}, s.text + " ", src(s.source_url))))));
    if ((rt.fees || []).length) out.append(h("h2", {}, "Fees the official page states"), h("div", { class: "card" }, h("ul", {}, rt.fees.map((f) => h("li", {}, f.text + " ", src(f.source_url))))));
    const meter = h("div", { class: "meter" }, h("div", { style: "width:" + (pr.total ? Math.round((100 * pr.done) / pr.total) : 0) + "%" }));
    const tgt = h("input", { type: "date", id: "target", "aria-label": "My target date for this route" }); tgt.value = cur.target || ""; tgt.onchange = async () => { await save(C.setTarget(await load(), key, tgt.value)); };
    out.append(h("h2", {}, "My document checklist"), h("p", { class: "small", id: "progress" }, pr.done + " of " + pr.total + " ticked"), meter, h("div", { class: "bar" }, h("label", { for: "target", class: "small" }, "My target date (optional)"), tgt));
    const card = h("div", { class: "card", id: "items" }); out.append(card);
    docs.forEach(({ d, hash }) => { const it = cur.items[hash] || {};
      const cb = h("input", { type: "checkbox", "data-h": hash, "aria-label": "Done: " + d.text.slice(0, 60) }); cb.checked = !!it.done;
      const due = h("input", { type: "date", "data-due": hash, "aria-label": "My date for this item" }); due.value = it.due || "";
      const row = h("div", { class: "item" + (it.done ? " done" : "") }, cb, h("span", { class: "t" }, d.text + " ", src(d.source_url)), due);
      cb.onchange = async () => { await save(C.toggle(await load(), key, hash, cb.checked)); draw(); }; due.onchange = async () => { await save(C.setDue(await load(), key, hash, due.value)); };
      card.append(row); });
    if (!docs.length) card.append(h("p", { class: "small" }, "The official page lists no documents for this route."));
    out.append(h("p", { class: "small muted" }, "Dates you set show as a number on the Lanternhire icon when they are within three days or passed. Nothing is sent anywhere. If the official wording changes, that item's tick resets so you look at it again."));
  }
  csel.onchange = pickCountry; rsel.onchange = draw; await pickCountry();
})();
