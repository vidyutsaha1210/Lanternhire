(function () {
  const T = JC_tracker, NG = JC_nudges, AL = JC_alerts, board = document.getElementById("board"), counts = document.getElementById("counts");
  const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => k === "class" ? (e.className = v) : e.setAttribute(k, v)); kids.flat().forEach((k) => e.append(k)); return e; };
  const load = async () => (await chrome.storage.local.get("tracker")).tracker || T.empty();
  const apply = async (fn) => { const s = fn(await load()); await chrome.storage.local.set({ tracker: s }); };
  const LABEL = { saved: "Saved", applied: "Applied", interview: "Interview", offer: "Offer", rejected: "Rejected", closed: "Closed" };
  const safeHref = (u) => /^https?:\/\//i.test(u) ? u : null;
  const getJson = JC_data.getJson;
  let watchRes = {};
  async function refreshWatch() { try { watchRes = await JC_watchrun.run(await load(), getJson); } catch (e) { watchRes = {}; } await chrome.storage.local.set({ watchCount: Object.keys(watchRes).length }); render(); }
  function download(name, text) { const a = h("a", { href: URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  function waitBox(j, now) {
    if (j.status !== "applied") return "";
    const w = NG.waiting(j, now), stop = w.stage === "long" ? h("button", { class: "btn small", "data-act": "no-reply" }, "Close as no reply") : "";
    if (stop) stop.onclick = () => apply((s) => T.closeNoReply(s, j.id, Date.now()));
    return h("p", { class: "small wait" }, h("b", {}, w.days === 1 ? "Waiting 1 day." : "Waiting " + w.days + " days."), " ",
      h("span", {}, w.stage === "long" ? "No reply for a month. Free your attention for other jobs." : w.stage === "follow" ? "A good time to follow up once." : "Too early to follow up."), " ", stop);
  }
  function card(j, now) {
    const href = safeHref(j.url), due = T.dueFollowUps({ jobs: [j] }, now).length > 0;
    const sel = h("select", { "aria-label": "Status" }, T.STATUSES.map((s) => { const o = h("option", { value: s }, LABEL[s]); if (s === j.status) o.selected = true; return o; }));
    sel.onchange = () => apply((s) => T.setStatus(s, j.id, sel.value, Date.now()));
    const note = h("textarea", { placeholder: "Notes", "aria-label": "Notes" }); note.value = j.note || ""; note.onchange = () => apply((s) => T.addNote(s, j.id, note.value, Date.now()));
    const fu = h("input", { type: "date", "aria-label": "Follow-up date" }); fu.value = j.followUp || ""; fu.onchange = () => apply((s) => T.setFollowUp(s, j.id, fu.value, Date.now()));
    const del = h("button", { class: "btn small" }, "Remove"); del.onclick = async () => { await apply((s) => T.remove(s, j.id)); const { adtext } = await chrome.storage.local.get("adtext"); await chrome.storage.local.set({ adtext: JC_adtext.drop(adtext, j.id) }); };
    const w = watchRes[j.id];
    const wbox = w ? h("div", { class: "watch", "data-watch": j.id }, h("ul", {}, w.lines.map((l) => h("li", { class: "small" }, l))), (() => { const b = h("button", { class: "btn small", "data-act": "got-it" }, "Got it"); b.onclick = async () => { await apply((s) => T.setEvidence(s, j.id, JC_evidence.accept(j.evidence, w.cur))); refreshWatch(); }; return b; })()) : "";
    const rec = j.evidence ? (() => { const b = h("button", { class: "btn small", "data-act": "record" }, "Download record"); b.title = "A text note of what Lanternhire showed on the day you saved this job."; b.onclick = () => download("lanternhire-record-" + j.evidence.day + ".txt", JC_evidence.toText(j, j.evidence)); return b; })() : "";
    const el = h("div", { class: "job", "data-id": j.id }, h("b", {}, href ? h("a", { href, target: "_blank", rel: "noopener" }, j.title) : j.title),
      h("span", { class: "muted small" }, j.company || ""), h("br", {}), j.verdict ? h("span", { class: "tag" }, j.verdict) : "", typeof j.match === "number" ? h("span", { class: "tag", "data-match": String(j.match) }, "Key-word match " + j.match + "%") : "",
      j.liveState === "gone" ? h("span", { class: "flag" }, " Looks closed") : "", due ? h("span", { class: "flag due" }, " Follow up due") : "",
      waitBox(j, now), sel, h("label", { class: "f" }, "Follow up on", fu), note, wbox, h("p", { class: "small muted" }, "Saved " + new Date(j.savedAt).toISOString().slice(0, 10) + (j.lastChecked ? " - checked " + new Date(j.lastChecked).toISOString().slice(0, 10) : ""), " ", rec, " ", del));
    return el;
  }
  const loadSearches = async () => (await chrome.storage.local.get("searches")).searches || AL.empty();
  const applyS = async (fn) => { await chrome.storage.local.set({ searches: fn(await loadSearches()) }); };
  function nudgeRow(j, now) {
    const href = safeHref(j.url), still = h("button", { class: "btn small" }, "Still waiting"); still.onclick = () => apply((s) => NG.snooze(s, j.id, Date.now()));
    const write = h("button", { class: "btn small primary", "data-act": "follow-up" }, "Write follow-up"), box = h("div", { class: "draft" });
    write.onclick = () => { if (box.childNodes.length) { box.replaceChildren(); return; }
      const ta = h("textarea", { rows: "8", "aria-label": "Follow-up draft for " + j.title }); ta.value = NG.followUpDraft(j);
      const cp = h("button", { class: "btn small" }, "Copy draft"); cp.onclick = async () => { try { await navigator.clipboard.writeText(ta.value); cp.textContent = "Copied"; } catch (e) { cp.textContent = "Copy not allowed here"; } };
      box.replaceChildren(ta, cp); };
    return h("div", { class: "nudge", "data-id": j.id }, h("b", {}, href ? h("a", { href, target: "_blank", rel: "noopener" }, j.title) : j.title), h("span", { class: "muted small" }, (j.company ? j.company + " - " : "") + "applied, no update for " + NG.daysSince(j, now) + " days. Consider a polite follow-up."), still, write, box);
  }
  // "Roles to try", from the saved resume.
  let allRoles = false;
  const PLACES = ["Australia", "Austria", "Belgium", "Canada", "Czechia", "Denmark", "Estonia", "Finland", "France", "Germany", "India", "Ireland", "Italy", "Japan", "Luxembourg", "Malaysia", "Netherlands", "New Zealand", "Norway", "Poland", "Portugal", "Qatar", "Saudi Arabia", "Singapore", "Spain", "Sweden", "Switzerland", "United Arab Emirates", "United Kingdom", "United States"];
  const TIERS = { first: "Apply first", step: "Step up: broader senior roles", also: "Also try: same experience, different title", stretch: "Stretch" };
  async function renderRoles() {
    const box = document.getElementById("roles-list"), foot = document.getElementById("roles-foot");
    const { resume, rolesHidden, rolesPlace } = await chrome.storage.local.get(["resume", "rolesHidden", "rolesPlace"]); const hidden = rolesHidden || [], place = PLACES.includes(rolesPlace) ? rolesPlace : "India";
    foot.hidden = true;
    if (!resume || !resume.text) { box.replaceChildren(h("p", { class: "small" }, "Add your resume in the Lanternhire button to see role ideas here.")); return; }
    const all = JC_roles.suggest(resume.text), left = all.filter((r) => !hidden.includes(r.title));
    const count = {}, few = left.filter((r) => (count[r.tier] = (count[r.tier] || 0) + 1) <= 2), shown = allRoles ? left : few;
    const out = []; let tier = "";
    shown.forEach((r) => {
      if (r.tier !== tier) { tier = r.tier; out.push(h("h3", { class: "small" }, TIERS[tier])); }
      const row = h("div", { class: "links" }); row.hidden = true;
      const pick = h("select", { "aria-label": "Country for " + r.title }, PLACES.map((p) => h("option", { value: p }, p))); pick.value = place;
      const fill = () => row.replaceChildren(h("b", { class: "small" }, pick.value + ": "), ...AL.links({ keywords: '"' + r.search + '"', location: pick.value, company: "" }).map((l) => h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", "data-board": l.id }, l.name)));
      const go = h("button", { class: "btn small", type: "button", "data-act": "search" }, "Search"); go.onclick = () => { fill(); row.hidden = !row.hidden; };
      pick.onchange = async () => { await chrome.storage.local.set({ rolesPlace: pick.value }); document.querySelectorAll("#roles-list select").forEach((x) => { x.value = pick.value; }); fill(); row.hidden = false; };
      const no = h("button", { class: "btn small", type: "button", "data-act": "not-for-me" }, "Not for me"); no.onclick = async () => { await chrome.storage.local.set({ rolesHidden: hidden.concat([r.title]) }); renderRoles(); };
      out.push(h("div", { class: "role", "data-role": r.title }, h("b", {}, r.title), h("p", { class: "small" }, r.why), r.search !== r.title ? h("p", { class: "small muted" }, "Searches for: " + r.search) : "", r.check ? h("p", { class: "small muted" }, "Check first: " + r.check) : "", h("div", { class: "bar" }, pick, go, no), row));
    });
    if (!all.length) out.push(h("p", { class: "small" }, "No role ideas from this resume yet. Saved searches below still work."));
    if (left.length > few.length) { const m = h("button", { class: "btn small", type: "button", id: "roles-more" }, allRoles ? "Show fewer" : "Show " + (left.length - few.length) + " more"); m.onclick = () => { allRoles = !allRoles; renderRoles(); }; out.push(m); }
    if (all.length > left.length) { const b = h("button", { class: "btn small", type: "button", id: "roles-unhide" }, "Show hidden roles"); b.onclick = async () => { await chrome.storage.local.remove("rolesHidden"); renderRoles(); }; out.push(b); }
    box.replaceChildren(...out); foot.hidden = !shown.length;
  }
  chrome.storage.onChanged.addListener((c) => { if (c.resume) renderRoles(); });
  renderRoles();
  function searchRow(x, now) {
    const stale = AL.stale({ searches: [x] }, now).length > 0, del = h("button", { class: "btn small" }, "Remove"); del.onclick = () => applyS((s) => AL.remove(s, x.id));
    const links = h("span", { class: "links" }, AL.links(x).map((l) => { const a = h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", "data-board": l.id }, l.name); a.addEventListener("click", () => applyS((s) => AL.markOpened(s, x.id, Date.now()))); return a; }));
    const lbl = [x.keywords, x.company, x.location].filter(Boolean).join(" - ");
    return h("div", { class: "srch", "data-id": x.id }, h("b", {}, lbl), stale ? h("span", { class: "flag due" }, "Check again - not opened for " + AL.STALE_DAYS + "+ days") : "", links,
      h("span", { class: "small muted" }, x.lastOpened ? "last opened " + new Date(x.lastOpened).toISOString().slice(0, 10) : "never opened"), del);
  }
  function renderGoal(s, now) {
    const p = T.weekProgress(s, now), txt = document.getElementById("goal-text"), meter = document.getElementById("goal-meter"), n = document.getElementById("goal-n");
    if (document.activeElement !== n) n.value = p.goal || "";
    meter.hidden = !p.goal;
    if (!p.goal) { txt.textContent = p.applied + " application" + (p.applied === 1 ? "" : "s") + " this week. Set a weekly goal below if you want a target."; return; }
    txt.textContent = p.applied + " of " + p.goal + " applications this week" + (p.remaining ? " - " + p.remaining + " to go." : " - goal reached.");
    document.getElementById("goal-fill").style.width = Math.min(100, Math.round((100 * p.applied) / p.goal)) + "%";
  }
  async function renderExtras(now) {
    const s = await load(), nd = NG.due(s, now), box = document.getElementById("nudges"); renderGoal(s, now);
    const rc = NG.replyCount(s), line = document.getElementById("reply-line"); line.hidden = !rc.total;
    line.textContent = "Replies so far: " + rc.replied + " of " + rc.total + " application" + (rc.total === 1 ? "" : "s") + " (interview, offer or rejection). Counted only in this browser.";
    box.hidden = !nd.length; document.getElementById("nudge-list").replaceChildren(...nd.map((j) => nudgeRow(j, now)));
    const ss = AL.list(await loadSearches()); document.getElementById("search-list").replaceChildren(...(ss.length ? ss.map((x) => searchRow(x, now)) : [h("p", { class: "small muted" }, "No saved searches yet.")]));
  }
  async function renderApplyFirst(s, now) {
    const { settings, adtext } = await chrome.storage.local.get(["settings", "adtext"]);
    const g = JC_applyfirst.sort(s, adtext, { now, needsSponsorship: !!(settings && settings.needsSponsorship) });
    const rows = [["apply", "Apply first"], ["check", "Check first"], ["skip", "Skip"]].filter(([k]) => g[k].length).flatMap(([k, name]) => [h("p", { class: "af-group" }, name + " (" + g[k].length + ")"),
      ...g[k].map((r) => { const href = safeHref(r.job.url), links = r.followUp ? h("a", { href: "#nudges" }, "Draft a follow-up") : "";
        return h("div", { class: "af-card " + k, "data-id": r.job.id }, h("b", {}, href ? h("a", { href, target: "_blank", rel: "noopener" }, r.job.title) : r.job.title), r.job.company ? " · " + r.job.company : "",
          h("div", { class: "small" }, r.reasons.join(" "), links ? " " : "", links)); })]);
    document.getElementById("af").hidden = !rows.length; document.getElementById("af-list").replaceChildren(...rows);
  }
  async function render() {
    const s = await load(), c = T.counts(s), now = Date.now(); renderExtras(now); renderApplyFirst(s, now);
    const wsec = document.getElementById("watch"), wn = Object.keys(watchRes).length; wsec.hidden = !wn; wsec.querySelector("h2").textContent = "Changes since you saved (" + wn + ")";
    counts.textContent = c.total + " saved - " + T.STATUSES.map((k) => LABEL[k] + " " + c[k]).join(" - ") + " - " + T.dueFollowUps(s, now).length + " follow-ups due - " + T.flagged(s).length + " look closed";
    board.replaceChildren(...T.STATUSES.map((st) => { const items = T.list(s, { status: st });
      return h("section", { class: "col", "data-status": st }, h("h2", {}, LABEL[st] + " (" + items.length + ")"), items.length ? items.map((j) => card(j, now)) : h("p", { class: "small muted" }, "Nothing here.")); }));
  }
  const say = document.getElementById("say-open"); if (say) say.onclick = () => chrome.tabs.create({ url: chrome.runtime.getURL("say.html") });
  document.getElementById("export").onclick = async () => {
    const blob = new Blob(["﻿" + T.toCsv(await load())], { type: "text/csv;charset=utf-8" }), a = h("a", { href: URL.createObjectURL(blob), download: "lanternhire-jobs.csv" });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  document.getElementById("import-btn").onclick = () => document.getElementById("import-csv").click();
  document.getElementById("import-csv").onchange = async (ev) => { const f = ev.target.files && ev.target.files[0], msg = document.getElementById("import-msg"); ev.target.value = ""; if (!f) return;
    if (f.size > 2000000) { msg.textContent = "That file is too large to import."; return; }
    const r = T.importCsv(await load(), await f.text(), Date.now());
    if (r.error) { msg.textContent = r.error; return; }
    await apply(() => r.store); msg.textContent = "Imported " + r.added + " job" + (r.added === 1 ? "" : "s") + (r.skipped ? ", skipped " + r.skipped + (r.full ? " (already saved, no valid link, or your list is full)." : " (already saved, or no valid link).") : "."); };
  const sm = (t) => { document.getElementById("sync-msg").textContent = t; };
  document.getElementById("sync-make").onclick = async () => { try { document.getElementById("sync-code").value = await JC_sync.makeCode(await load(), document.getElementById("sync-pass").value); sm("Code made. Paste it on your other device and enter the same passphrase there. Keep the passphrase: it cannot be recovered."); } catch (e) { sm(e.message); } };
  document.getElementById("sync-copy").onclick = async () => { const v = document.getElementById("sync-code").value; if (!v) { sm("Make a code first."); return; } try { await navigator.clipboard.writeText(v); sm("Copied."); } catch (e) { document.getElementById("sync-code").select(); sm("Select the code and copy it."); } };
  document.getElementById("sync-join").onclick = async () => { try { const before = T.counts(await load()).total, r = await JC_sync.readCode(document.getElementById("sync-code").value, document.getElementById("sync-pass").value); let after = 0; await apply((s) => { const m = JC_sync.merge(s, r); after = m.jobs.length; return Object.assign({}, s, m); }); sm("Done. " + (after - before) + " new job" + (after - before === 1 ? "" : "s") + " added, " + after + " in total."); } catch (e) { sm(e.message); } };
  const PHONE = "https://getlanternhire.com/my-jobs/#c=", codeVal = () => document.getElementById("sync-code").value.replace(/\s+/g, "");
  document.getElementById("sync-link").onclick = async () => { const c = codeVal(); if (!/^LH[12]\./.test(c)) { sm("Make a code first."); return; } try { await navigator.clipboard.writeText(PHONE + c); sm("Link copied. Send it to yourself (for example by e-mail or a chat) and open it on your phone, then enter the passphrase."); } catch (e) { sm("Could not copy. Copy the code instead."); } };
  document.getElementById("sync-qr").onclick = () => { const c = codeVal(), box = document.getElementById("qr-box"); if (!/^LH[12]\./.test(c)) { sm("Make a code first."); return; }
    const url = PHONE + c; if (url.length > 2300) { box.hidden = true; sm("This list is too big for a QR code. Use Copy phone link or Copy code."); return; }
    const q = qrcode(0, "L"); q.addData(url, "Byte"); q.make(); const img = h("img", { src: q.createDataURL(3, 4), width: "260", height: "260", alt: "QR code of the phone link" }); img.style.imageRendering = "pixelated"; document.getElementById("qr").replaceChildren(img); box.hidden = false; sm("QR code ready."); };
  document.getElementById("goal-form").onsubmit = async (ev) => { ev.preventDefault(); const v = document.getElementById("goal-n").value; await apply((s) => T.setGoal(s, v)); };
  const ad = document.getElementById("auto-data"), dn = document.getElementById("data-note");
  const showData = async () => { const { settings, dataStatus } = await chrome.storage.local.get(["settings", "dataStatus"]); ad.checked = !(settings && settings.autoData === false);
    dn.textContent = !ad.checked ? "Off. Lanternhire uses the lists that came with this version." : dataStatus ? "Last checked " + new Date(dataStatus.checkedAt).toISOString().slice(0, 16).replace("T", " ") + (dataStatus.ok ? " (UTC)." : " (UTC). The last check could not reach the website, so the lists on this device are used.") : "Not checked yet. It runs when the browser starts and about twice a day."; };
  ad.onchange = async () => { const { settings } = await chrome.storage.local.get("settings"); await chrome.storage.local.set({ settings: Object.assign({}, settings, { autoData: ad.checked }) }); showData(); };
  showData(); chrome.storage.onChanged.addListener((ch, area) => { if (area === "local" && ch.dataStatus) { showData(); refreshWatch(); } });
  const daily = document.getElementById("daily");
  chrome.storage.local.get("settings").then(({ settings }) => { daily.checked = !!(settings && settings.dailyCheck === true); });
  daily.onchange = async () => {
    const want = daily.checked; let ok = true;
    if (want) { try { ok = await chrome.permissions.request({ origins: ["https://*/*"] }); } catch (e) { ok = false; } }
    const on = want && ok; daily.checked = on;
    if (!want) { try { await chrome.permissions.remove({ origins: ["https://*/*"] }); } catch (e) {} }
    const { settings } = await chrome.storage.local.get("settings"); await chrome.storage.local.set({ settings: Object.assign({}, settings, { dailyCheck: on }) });
    document.getElementById("daily-note").textContent = want && !ok ? "Permission was not given, so the daily check stays off." : document.getElementById("daily-note").textContent;
  };
  document.getElementById("search-form").onsubmit = async (ev) => { ev.preventDefault(); const f = (id) => document.getElementById(id);
    await applyS((s) => AL.add(s, { keywords: f("s-kw").value, location: f("s-loc").value, company: f("s-co").value }, Date.now())); f("s-kw").value = f("s-loc").value = f("s-co").value = ""; };
  chrome.storage.onChanged.addListener((ch, area) => { if (area === "local" && (ch.tracker || ch.searches)) render(); });
  render(); refreshWatch();
})();
