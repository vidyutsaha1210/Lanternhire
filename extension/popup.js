(async function () {
  const app = document.getElementById("app"), nav = document.getElementById("nav");
  const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => k === "class" ? (e.className = v) : e.setAttribute(k, v)); kids.flat().forEach((k) => e.append(k)); return e; };
  const getJson = JC_data.getJson;
  // Optional on-device AI (Chrome's built-in model). The button appears only when the browser offers it; nothing runs or downloads before a click.
  function aiButton(kind, label, getText, afterOut) {
    const wrap = h("div", { class: "ai", hidden: "" }), out = h("div", { class: "small" }), b = h("button", { class: "btn", "data-ai": kind }, label);
    JC_ai.status().then((st) => { if (st === "unavailable") return; wrap.hidden = false; if (st !== "available") b.textContent = label + " (Chrome downloads a model first)"; });
    b.onclick = async () => { const text = getText(); b.disabled = true; out.textContent = "Working on this device…";
      const r = await JC_ai.run(kind, text, { onProgress: (n) => { out.textContent = "Chrome is preparing the model: " + n + "%"; } }); b.disabled = false;
      if (!r.ok) { out.textContent = r.reason; return; }
      const ta = h("textarea", { rows: "8", "data-ai-out": kind, "aria-label": kind === "polish" ? "AI polished letter draft" : "AI summary draft" }); ta.value = r.text; const cp = h("button", { class: "btn" }, "Copy"); cp.onclick = async () => { try { await navigator.clipboard.writeText(ta.value); cp.textContent = "Copied"; } catch (e) { cp.textContent = "Copy not allowed here"; } };
      out.replaceChildren(ta, cp, h("p", { class: "small muted" }, r.label)); if (afterOut) afterOut(ta); };
    wrap.append(b, out); return wrap;
  }
  const withTimeout = (p, ms, fb) => Promise.race([p, new Promise((r) => setTimeout(() => r(fb), ms))]);
  const FETCH = (u) => fetch(u, { credentials: "omit" });
  const store = { get: (k) => chrome.storage.local.get(k), set: (o) => chrome.storage.local.set(o) };
  let view = "job"; let jobCache = null;
  async function activeTabId() { const q = new URLSearchParams(location.search).get("tabId"); if (q) return Number(q); const [t] = await chrome.tabs.query({ active: true, currentWindow: true }); return t && t.id; }
  // Application forms are often inside a frame from the hiring system (Greenhouse, Lever and others embedded on a company page). The frame is filled only for
  // hiring-system sites, only with the site's permission asked straight from the click, and only in frames whose address was approved.
  const ATS_FRAME = /^https:\/\/([a-z0-9-]+\.)*(greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|smartrecruiters\.com|icims\.com|bamboohr\.com|jobvite\.com|breezy\.hr|recruitee\.com|personio\.(de|com)|teamtailor\.com|myworkdayjobs\.com)$/i;
  async function runFill(tabId, args) {
    const top = args[2]; let frames = [], asked = [], allowed = [top];
    try { const r = await chrome.scripting.executeScript({ target: { tabId }, func: () => [...document.querySelectorAll("iframe")].map((f) => { try { const u = new URL(f.src, location.href), b = f.getBoundingClientRect(); return b.width >= 200 && b.height >= 150 && u.protocol === "https:" ? u.origin : null; } catch (e) { return null; } }).filter(Boolean) });
      frames = [...new Set((r && r[0] && r[0].result) || [])].filter((o) => o !== top && ATS_FRAME.test(o)).slice(0, 3); } catch (e) {}
    const need = []; for (const o of frames) { try { if (await chrome.permissions.contains({ origins: [o + "/*"] })) allowed.push(o); else need.push(o); } catch (e) {} }
    if (need.length) { try { if (await chrome.permissions.request({ origins: need.map((o) => o + "/*") })) allowed.push(...need); else asked = need; } catch (e) { asked = need; } }
    const a = args.slice(); a[2] = allowed; let res;
    try { res = await chrome.scripting.executeScript({ target: { tabId, allFrames: allowed.length > 1 }, func: JC_autofill.fill, args: a }); }
    catch (e) { const b = args.slice(); b[2] = [top]; res = await chrome.scripting.executeScript({ target: { tabId }, func: JC_autofill.fill, args: b }); }
    const all = (res || []).map((x) => x && x.result).filter(Boolean); const best = all.reduce((m, r) => (r.count || 0) > ((m && m.count) || 0) ? r : m, all[0] || {});
    if (all.length > 1) { const lf = new Set(), um = new Set(); all.forEach((r) => { (r.left || []).forEach((q) => lf.add(q)); (r.unmatched || []).forEach((q) => um.add(q)); }); best.left = [...lf].slice(0, 8); best.unmatched = [...um].slice(0, 8); }
    best.frameDeclined = asked.length ? asked : null; return best;
  }
  function fillControls() {
    const out = h("div", { id: "fill-out", class: "small" }); const btn = h("button", { class: "btn", id: "fill-details" }, "Fill my details");
    const keep = h("input", { type: "checkbox", id: "keep-filling" }); const keepLbl = h("label", { class: "small", id: "keep-label" }, keep, " Keep filling on this site's next pages"); keepLbl.title = "Asks permission for this site only. Stops after 30 minutes or when you close the tab. Nothing is submitted.";
    btn.onclick = async () => { out.textContent = "Working…"; try {
      const tabId = await activeTabId(); let origin = null, startOrigin = ""; try { startOrigin = new URL((await chrome.tabs.get(tabId)).url).origin; } catch (e) {}
      if (keep.checked) { // permission is requested first, straight from the click
        const tab = await chrome.tabs.get(tabId); try { origin = new URL(tab.url).origin; } catch (e) {}
        if (!origin || origin.indexOf("https://") !== 0 || !(await chrome.permissions.request({ origins: [origin + "/*"] }))) { origin = null; out.textContent = "Permission for this site was not given, so I filled this page only. "; }
      }
      const prof = JC_quickcopy.cleanProfile((await JC_quickcopy.createStore(JC_quickcopy.chromeStorage()).load()) || {}); const answers = await JC_answers.createStore(JC_quickcopy.chromeStorage()).load();
      if (!prof.name && !prof.email && !prof.phone) { out.textContent = "Add your details first: open Quick copy on a job page and use Edit my details."; return; }
      const r = await runFill(tabId, [prof, answers, startOrigin || "about:blank"]); // the page itself refuses if the tab moved to another site while the details were loading
      const n = r.count || 0, m = r.fromAnswers || 0;
      const lead = out.textContent.indexOf("Permission") === 0 ? out.textContent : "";
      out.textContent = lead + (n ? "Filled " + n + " field" + (n === 1 ? "" : "s") + (m ? " (" + m + " from your saved answers)" : "") + ". Check every field before you submit. Nothing was submitted." : (r.frameDeclined ? "The form is inside a frame from " + r.frameDeclined.map((o) => o.replace("https://", "")).join(", ") + ". Permission for it was not given, so nothing was filled. Press Fill again and allow it, or use Quick copy." : "No empty contact fields found on this page. Some sites hide forms in frames; use Quick copy there."));
      if (origin) { const ok = await chrome.runtime.sendMessage({ type: "fillSession", tabId, origin }); out.textContent += ok && ok.ok ? " I will fill empty fields on the next pages of this site too." : " Could not keep filling on next pages."; }
    } catch (e) { out.textContent = "This page doesn't allow the extension to fill it. Use Quick copy instead."; } };
    return [btn, h("div", {}, keepLbl, out)];
  }
  function eraseLink() {
    const a = h("a", { href: "#", class: "small", id: "erase-all" }, "Erase all my saved data");
    a.onclick = async (e) => { e.preventDefault(); if (!confirm("Erase everything Lanternhire saved on this device (resume, tracker, answers, history, settings)? This cannot be undone.")) return; await chrome.storage.local.clear(); try { await chrome.permissions.remove({ origins: ["https://*/*"] }); } catch (x) {} try { await chrome.storage.session.clear(); } catch (x) {} view = "job"; main(); };
    return h("p", {}, a);
  }
  function show() { app.replaceChildren(...arguments); }
  const TABS = [["job", "nav-job", "This job"], ["resume", "nav-resume", "Resume"], ["jobs", "nav-jobs", "My jobs"], ["sponsors", "nav-sponsors", "Sponsors"], ["settings", "nav-settings", "Settings"]];
  function drawNav() { nav.replaceChildren(...TABS.map(([v, id, label]) => { const on = view === v || (v === "resume" && view === "profile"); const t = h("button", { class: on ? "on" : "", id }, label); if (on) t.setAttribute("aria-current", "page"); t.onclick = () => { view = v; main(); }; return t; })); }
  // One summary line that opens to show the evidence behind it.
  const openSecs = new Set(); // what you opened stays open when the screen redraws
  const section = (id, label, state, tone, ...kids) => { const d = h("details", { class: "sec", id: "sec-" + id }, h("summary", {}, h("span", {}, label), h("b", { class: tone }, state)), h("div", { class: "body" }, ...kids)); d.open = openSecs.has(id); d.addEventListener("toggle", () => { if (d.open) openSecs.add(id); else openSecs.delete(id); }); return d; };

  // ---- resume screens ----
  function resumeForm(msg) {
    const file = h("input", { type: "file", id: "resume-file", accept: ".pdf,.docx,.txt,.md", "aria-label": "Choose your resume file (PDF, DOCX or TXT)" }), ta = h("textarea", { id: "resume-text", placeholder: "…or paste your resume text here" }), err = h("p", { class: "small", id: "resume-err" }, msg || "");
    const save = async (text, name, fileObj) => { const a = JC_resume.analyze(text); const put = { resume: { text, name, addedAt: Date.now(), analysis: a } }; try { put[JC_profile.KEY] = JC_profile.parse(text); } catch (e) {} await store.set(put); if (fileObj) await store.set({ resumeFile: fileObj }); else await chrome.storage.local.remove("resumeFile"); view = "resume"; main(); };
    const fileData = async (f) => { try { if (!f || f.size > 3 * 1024 * 1024) return null; const u = new Uint8Array(await f.arrayBuffer()); let bin = ""; for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); const ext = (f.name.split(".").pop() || "").toLowerCase(); const type = f.type || ({ pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", txt: "text/plain", md: "text/markdown" })[ext] || ""; return { name: f.name.replace(/[^\w.\- ]+/g, "_").slice(0, 100), type, b64: btoa(bin) }; } catch (e) { return null; } };
    file.onchange = async () => { err.textContent = "Reading…"; try { const r = await JC_filetext.fileToText(file.files[0]); if (!r.text || r.text.trim().length < 80) { err.textContent = "That file has very little text. Try another file or paste the text."; return; } await save(r.text, file.files[0].name, await fileData(file.files[0])); } catch (e) { err.textContent = e.friendly ? e.message : "Could not read that file. Try a DOCX or paste the text."; } };
    const go = h("button", { class: "btn primary", id: "resume-save" }, "Rate my resume"); go.onclick = () => { if (ta.value.trim().length < 80) { err.textContent = "Please paste more of your resume (at least a few lines)."; return; } save(ta.value, "Pasted text"); };
    return [h("h1", {}, "Start with your resume"), h("p", { class: "muted" }, "Add it once. We rate it, then compare it with every job you check. It is read on this device and never uploaded."), h("div", { class: "card" }, file, h("p", { class: "small muted" }, "PDF, DOCX or TXT, up to 5 MB."), ta, h("p", {}, go), err)];
  }
  async function resumeView() {
    const { resume } = await store.get("resume"); drawNav();
    if (!resume) return show(...resumeForm());
    const a = resume.analysis;
    const del = h("button", { class: "btn", id: "resume-delete" }, "Delete my resume"); del.onclick = async () => { await chrome.storage.local.remove(["resume", JC_profile.KEY, "resumeFile"]); main(); };
    const rep = h("button", { class: "btn", id: "resume-replace" }, "Replace"); rep.onclick = () => show(...resumeForm()); // the old resume stays until a new one is read
    const revBtn = h("button", { class: "btn", id: "resume-review-profile" }, "Review my profile"); revBtn.onclick = () => { view = "profile"; main(); };
    show(await requirementsBox(resume), h("h1", {}, "Resume clarity checklist"), h("div", { class: "card" }, h("div", { class: "score", id: "resume-score" }, a.score + " / 100"), h("div", { class: "small muted" }, "heuristic checklist points, not a prediction"), h("div", { class: "muted" }, a.label + " · " + resume.name), h("p", { class: "small muted" }, a.note), h("p", { class: "small muted" }, "This checks layout and wording. It does not predict whether you get the job.")),
      h("h2", {}, "Ideas to consider"), h("p", { class: "small muted" }, "These are common habits, not rules. Skip any that do not fit your field, country or career stage, and never add skills or numbers that are not true."), h("div", { class: "card" }, h("ul", {}, a.checks.map((c) => h("li", { class: c.status === "good" ? "good" : c.status === "partial" ? "caution" : "bad" }, h("b", {}, c.label + ": "), c.status === "good" ? "Covered." : c.tip)))),
      h("p", {}, revBtn, " ", rep, " ", del), h("p", { class: "small muted" }, "Stored only in this browser. Delete it any time."), eraseLink());
  }


  async function requirementsBox(resume) {
    const got = await readJob(), job = got && got.job, box = h("div", { id: "req-box" });
    if (!job || !job.title || !job.description) return box;
    const rows = JC_requirements.sort(resume.text, job);
    const NAMES = [["required", "Required by the job"], ["preferred", "Preferred"], ["mentioned", "Also mentioned"]];
    box.append(h("h1", {}, "Resume for this job"), h("p", { class: "small muted" }, job.title));
    NAMES.forEach(([k, label]) => { if (!rows[k].length) return; box.append(h("div", { class: "card", "data-req": k }, h("b", {}, label), ...rows[k].map((r) => h("div", { class: "kv" }, h("span", {}, r.term), h("b", { class: r.found ? "t-good" : "t-caut" }, r.found ? "On your resume" : "Not found"))))); });
    if (!NAMES.some(([k]) => rows[k].length)) box.append(h("p", { class: "small" }, "No known skill names were found in this posting."));
    box.append(h("p", { class: "small muted" }, "Sorted by the posting's own wording. Word overlap only; it does not predict whether you get the job."));
    return box;
  }

  // ---- saved jobs, sponsor search and settings tabs ----
  const COUNTRY_NAMES = { us: "United States", uk: "United Kingdom", ca: "Canada", nl: "Netherlands", fi: "Finland", dk: "Denmark", ie: "Ireland" };
  const openPage = (p) => chrome.tabs.create({ url: chrome.runtime.getURL(p) });
  async function jobsView() {
    drawNav(); const { tracker } = await store.get("tracker"), list = ((tracker && tracker.jobs) || []).slice().sort((a, b) => b.savedAt - a.savedAt);
    const open = h("button", { class: "btn primary", id: "jobs-open" }, "Open full list"); open.onclick = () => openPage("tracker.html");
    const LABEL = { saved: "Saved", applied: "Applied", interview: "Interview", offer: "Offer", rejected: "Rejected", closed: "Closed" };
    show(h("h1", {}, "My jobs"), list.length ? h("div", { class: "card" }, ...list.slice(0, 8).map((j) => h("div", { class: "kv" }, h("span", {}, /^https?:/i.test(j.url) ? h("a", { href: j.url, target: "_blank", rel: "noopener noreferrer" }, j.title) : j.title, h("span", { class: "small muted" }, " · " + j.company)), h("b", { class: "small" }, LABEL[j.status] || "Saved")))) : h("p", { class: "muted" }, "No saved jobs yet. Open a job and press Save this job."), h("p", {}, open), sayButton(), h("p", { class: "small muted" }, "Notes, follow-up dates and the daily check are on the full list. Stored only in this browser."));
  }
  async function sponsorsView() {
    drawNav(); const out = h("div", { id: "sp-out" });
    const name = h("input", { type: "text", id: "sp-name", placeholder: "Company name", "aria-label": "Company name", maxlength: "120" });
    const sel = h("select", { id: "sp-country", "aria-label": "Country of the job" }, Object.keys(COUNTRY_NAMES).map((k) => h("option", { value: k }, COUNTRY_NAMES[k])));
    sel.value = "uk";
    const go = h("button", { class: "btn primary", id: "sp-go" }, "Check the official list");
    go.onclick = async () => {
      const company = name.value.trim(); if (company.length < 2) { out.replaceChildren(h("p", { class: "small" }, "Type a company name.")); return; }
      const code = sel.value, list = await getJson("data/sponsors_" + code + ".json"), man = (await getJson("data/list-dates.json")) || {};
      const r = JC_sponsor.lookup(company, code, { [code]: list }).results.find((x) => x.country === code) || { status: "no_data" };
      const text = r.status === "listed" ? (code === "ie" ? "Appears in the published permit statistics. This is not a sponsor register." : "Appears in the official list. This shows past sponsorship or certification, not a promise for any job.") : r.status === "not_listed" ? "Not found under this exact name. The company may use another name, or may not sponsor." : "Official list not loaded yet.";
      const date = (man["sponsors_" + code + ".json"] || {}).date;
      out.replaceChildren(h("div", { class: "card", id: "sp-result" }, h("b", {}, COUNTRY_NAMES[code] + ": "), h("span", {}, text), r.status === "listed" && r.matchType === "variant" ? h("p", { class: "small caution" }, "Matched on a similar company name, so check it is the same company.") : "", r.related && r.related.length ? h("p", { class: "small" }, "Similar listed names (check if it is the same company): " + r.related.join(", ")) : "", h("p", { class: "small muted" }, "Official government list shipped with the extension" + (date ? ", updated " + date : "") + ". ", h("a", { href: "https://getlanternhire.com/data-sources/", target: "_blank", rel: "noopener" }, "Details"))));
    };
    name.onkeydown = (e) => { if (e.key === "Enter") go.onclick(); };
    const permit = h("button", { class: "btn", id: "sp-permit" }, "Permit finder"); permit.onclick = () => openPage("permit.html");
    const cmp = h("button", { class: "btn", id: "sp-compare" }, "Compare countries"); cmp.onclick = () => openPage("compare.html");
    show(h("h1", {}, "Visa sponsors"), h("div", { class: "card" }, name, sel, h("p", {}, go)), out, h("p", {}, permit, " ", cmp), h("p", { class: "small muted" }, "A list in one country says nothing about another."));
  }
  async function settingsView() {
    drawNav(); const settings = (await store.get("settings")).settings || {};
    const toggle = (id, label, key, on) => { const c = h("input", { type: "checkbox", id }); c.checked = on; c.onchange = async () => { const cur = (await store.get("settings")).settings || {}; await store.set({ settings: Object.assign({}, cur, { [key]: c.checked }) }); }; return h("p", {}, h("label", {}, c, " " + label)); };
    const full = h("button", { class: "btn", id: "set-tracker" }, "Daily check of saved jobs"); full.onclick = () => openPage("tracker.html");
    show(h("h1", {}, "Settings"), h("div", { class: "card" }, toggle("set-sponsor", "I need visa sponsorship", "needsSponsorship", !!settings.needsSponsorship), toggle("set-auto", "Download newer sponsor lists and country information", "autoData", settings.autoData !== false), h("p", {}, full)),
      h("div", { class: "card" }, h("b", {}, "Your data"), h("p", { class: "small muted" }, "Your resume and saved details stay in this browser."), h("p", { class: "small" }, h("a", { href: "https://getlanternhire.com/privacy-policy", target: "_blank", rel: "noopener" }, "Privacy policy")), eraseLink()));
  }

  // ---- fill from my resume (1.8) ----
  const PF = () => store.get(JC_profile.KEY).then((o) => (o[JC_profile.KEY] ? JC_profile.clean(o[JC_profile.KEY]) : null));
  // Highest degree named in the profile read from the resume; "" when it cannot tell (never guesses "none").
  function degreeFrom(p) {
    const t = ((p && p.schools) || []).map((x) => String(x.degree || "")).join(" | ");
    if (/ph\.?\s?d|doctor/i.test(t)) return "phd";
    if (/master|m\.?tech|m\.?sc|\bmba\b|\bmca\b/i.test(t)) return "master";
    if (/bachelor|b\.?tech|b\.?sc|b\.?e\b|b\.?com|\bbca\b|\bbba\b/i.test(t)) return "bachelor";
    return "";
  }
  async function profileView() {
    const { resume } = await store.get("resume"); drawNav(); if (!resume) { view = "resume"; return resumeView(); }
    let P = (await PF()) || JC_profile.parse(resume.text);
    const inp = (id, v, label, ph) => h("label", { class: "pf-l" }, label, h("input", { type: "text", id, value: v || "", placeholder: ph || "", maxlength: "200", autocomplete: "off" }));
    const val = (id) => { const e = document.getElementById(id); return e ? e.value : ""; };
    const collect = () => ({ name: val("pf-name"), email: val("pf-email"), phone: val("pf-phone"), linkedin: val("pf-linkedin"), github: val("pf-github"), portfolio: val("pf-portfolio"), city: val("pf-city"), country: val("pf-country"),
      jobs: P.jobs.map((j, i) => ({ title: val("pf-jt" + i), company: val("pf-jc" + i), start: val("pf-js" + i), end: val("pf-je" + i), current: /^(present|current|now)$/i.test(val("pf-je" + i).trim()) })),
      schools: P.schools.map((x, i) => ({ degree: val("pf-sd" + i), school: val("pf-ss" + i), start: val("pf-ts" + i), end: val("pf-te" + i) })),
      skills: val("pf-skills").split(","), languages: val("pf-langs").split(","), reviewed: false });
    function draw() {
      const jobCards = P.jobs.map((j, i) => { const rm = h("button", { class: "btn plain small", type: "button", "aria-label": "Remove job " + (i + 1) }, "Remove"); rm.onclick = () => { P = JC_profile.clean(Object.assign(collect(), {})); P.jobs.splice(i, 1); draw(); };
        return h("div", { class: "pf-item" }, j.flag ? h("p", { class: "small warn" }, "Check this one: I was not sure of the title or company.") : "", inp("pf-jt" + i, j.title, "Job title"), inp("pf-jc" + i, j.company, "Company"), h("div", { class: "pf-two" }, inp("pf-js" + i, j.start, "From", "e.g. Mar 2022"), inp("pf-je" + i, j.end, "To", "e.g. Present")), rm); });
      const schCards = P.schools.map((x, i) => { const rm = h("button", { class: "btn plain small", type: "button", "aria-label": "Remove school " + (i + 1) }, "Remove"); rm.onclick = () => { P = JC_profile.clean(collect()); P.schools.splice(i, 1); draw(); };
        return h("div", { class: "pf-item" }, x.flag ? h("p", { class: "small warn" }, "Check this one: I was not sure of the degree or school.") : "", inp("pf-sd" + i, x.degree, "Degree"), inp("pf-ss" + i, x.school, "School"), h("div", { class: "pf-two" }, inp("pf-ts" + i, x.start, "From"), inp("pf-te" + i, x.end, "To")), rm); });
      const addJob = h("button", { class: "btn plain small", type: "button", id: "pf-add-job" }, "Add a job"); addJob.onclick = () => { const c = collect(); P = JC_profile.clean(c); P.jobs.push({ title: "", company: "", start: "", end: "", current: false, flag: false }); draw(); };
      const addSch = h("button", { class: "btn plain small", type: "button", id: "pf-add-school" }, "Add a school"); addSch.onclick = () => { const c = collect(); P = JC_profile.clean(c); P.schools.push({ degree: "", school: "", start: "", end: "", flag: false }); draw(); };
      const ok = h("button", { class: "btn primary plain", id: "pf-ok", type: "button" }, "Looks right"), del = h("button", { class: "btn plain", id: "pf-delete", type: "button" }, "Delete this profile"), msg = h("p", { class: "small", id: "pf-msg" });
      ok.onclick = async () => { const c = JC_profile.clean(Object.assign(collect(), { reviewed: true })); if (!c.name && !c.email) { msg.textContent = "Please add at least your name or email."; return; } await store.set({ [JC_profile.KEY]: c }); view = "job"; main(); };
      del.onclick = async () => { await chrome.storage.local.remove(JC_profile.KEY); view = "resume"; main(); };
      show(h("h1", {}, "Your profile from your resume"), h("p", { class: "small muted" }, "Read on this device. Nothing is sent anywhere. Fix anything that looks wrong; this is what gets filled into forms."),
        h("div", { class: "card pf" }, h("div", { class: "lab" }, "About you"), inp("pf-name", P.name, "Name"), inp("pf-email", P.email, "Email"), inp("pf-phone", P.phone, "Phone"), inp("pf-city", P.city, "City"), inp("pf-country", P.country, "Country"), inp("pf-linkedin", P.linkedin, "LinkedIn"), inp("pf-github", P.github, "GitHub"), inp("pf-portfolio", P.portfolio, "Website")),
        h("div", { class: "card pf" }, h("div", { class: "lab" }, "Work history ", h("span", { class: "pill" }, P.jobs.length + " found")), jobCards, h("p", {}, addJob)),
        h("div", { class: "card pf" }, h("div", { class: "lab" }, "Education ", h("span", { class: "pill" }, P.schools.length + " found")), schCards, h("p", {}, addSch)),
        h("div", { class: "card pf" }, h("div", { class: "lab" }, "Skills and languages"), inp("pf-skills", P.skills.join(", "), "Skills (separated by commas)"), inp("pf-langs", P.languages.join(", "), "Languages (separated by commas)")),
        h("div", { class: "card" }, h("div", { class: "lab" }, "Always left for you"), h("p", { class: "small muted" }, "Work authorisation and visa questions, diversity and equal-opportunity questions, salary expectations, passwords, and the Submit button. Fill these yourself, or write an answer once under Saved answers.")),
        h("div", { class: "pf-btns" }, ok, del), msg, eraseLink());
    }
    draw();
  }
  function resumeFillCard() { const card = h("div", { id: "resume-fill-card" }); resumeFillBuild(card).catch(() => {}); return card; }
  async function resumeFillBuild(card) {
    const { resume } = await store.get("resume"); if (!resume) return;
    const P = await PF(); card.className = "card"; const out = h("div", { id: "resume-fill-out" });
    const btn = h("button", { class: "btn primary", id: "resume-fill", style: "width:100%" }, "Fill from my resume");
    const rev = h("a", { href: "#", id: "review-profile" }, P && P.reviewed ? "Review profile" : "Review profile first"); rev.onclick = (e) => { e.preventDefault(); view = "profile"; main(); };
    const status = h("p", { class: "small muted", style: "margin:8px 0 0" }, P ? (P.reviewed ? "Profile ready · " + P.jobs.length + " job" + (P.jobs.length === 1 ? "" : "s") + ", " + P.schools.length + " school" + (P.schools.length === 1 ? "" : "s") + " · " : "I read your resume. Check it once before the first fill · ") : "", P ? rev : "");
    btn.onclick = async () => { out.replaceChildren(); const prof = await PF(); if (!prof || !prof.reviewed) { view = "profile"; main(); return; }
      btn.disabled = true; try {
        const tabId = await activeTabId(); let startOrigin = ""; try { startOrigin = new URL((await chrome.tabs.get(tabId)).url).origin; } catch (e) {}
        const qc = JC_quickcopy.cleanProfile((await JC_quickcopy.createStore(JC_quickcopy.chromeStorage()).load()) || {}); const answers = await JC_answers.createStore(JC_quickcopy.chromeStorage()).load();
        const base = JC_quickcopy.cleanProfile({ name: prof.name || qc.name, email: prof.email || qc.email, phone: prof.phone || qc.phone, linkedin: prof.linkedin || qc.linkedin, github: prof.github || qc.github, portfolio: prof.portfolio || qc.portfolio });
        const file = (await store.get("resumeFile")).resumeFile || null; const rich = { city: prof.city, country: prof.country, jobs: prof.jobs, schools: prof.schools, file };
        const r = await runFill(tabId, [base, answers, startOrigin || "about:blank", rich]);
        const li = (t, cls) => h("li", { class: cls }, t), rs = r.resume || {}; const fl = [];
        const has = (id) => (r.filled || []).some((x) => x === id || x === "resume:" + id);
        if (has("first") || has("last") || has("email") || has("phone") || has("name")) fl.push(li("Name, email and phone", "good")); if (has("linkedin") || has("github") || has("portfolio")) fl.push(li("Your links", "good"));
        if (has("city") || has("location") || has("country")) fl.push(li("City and country", "good")); if (rs.jobs) fl.push(li("Work history: " + rs.jobs + " entr" + (rs.jobs === 1 ? "y" : "ies") + (rs.rowsAdded ? " (added " + rs.rowsAdded + " extra row" + (rs.rowsAdded === 1 ? "" : "s") + ")" : ""), "good"));
        if (rs.schools) fl.push(li("Education: " + rs.schools + " entr" + (rs.schools === 1 ? "y" : "ies"), "good")); if (rs.file) fl.push(li("Resume file attached", "good"));
        if (r.fromAnswers) fl.push(li(r.fromAnswers + " from your saved answers", "good"));
        const total = r.count || 0;
        if (total) { try { const got = await readJob(), job = got && got.job; if (job && job.title && job.url) { const { tracker: t0 } = await store.get("tracker"); const base0 = t0 || { jobs: [] };
          if (JC_tracker.isSaved(base0, job)) fl.push(li("This job is already in your tracker.", "good")); else { const t9 = JC_tracker.save(base0, job, "", Date.now(), null); await store.set({ tracker: t9 }); await keepAd(t9, job); fl.push(li("Added to your tracker as Saved. Mark it Applied after you submit.", "good")); } } } catch (e) {} }
        out.replaceChildren(h("div", { class: "card", id: "resume-fill-result" }, h("div", { class: "lab" }, total ? "Form filled. Please check it." : "Nothing to fill on this page"), h("p", { class: "small muted" }, total ? "You press Submit, not us. Filled " + total + " field" + (total === 1 ? "" : "s") + "." : (r.frameDeclined ? "The form is inside a frame from " + r.frameDeclined.map((o) => o.replace("https://", "")).join(", ") + ". Permission for it was not given, so nothing was filled. Press Fill again and allow it, or use Quick copy." : "I found no empty fields I could match here. Some sites keep the form in a frame; use Quick copy there.")), fl.length ? h("ul", {}, fl) : "",
          (r.left && r.left.length) ? h("div", {}, h("div", { class: "lab" }, "Left for you · " + r.left.length), h("ul", {}, r.left.map((q) => li(q, "caution")))) : "",
          (r.unmatched && r.unmatched.length) ? h("div", {}, h("div", { class: "lab" }, "Could not match · " + r.unmatched.length), h("ul", {}, r.unmatched.map((q) => li(q, "caution")))) : ""));
      } catch (e) { out.replaceChildren(h("p", { class: "small" }, "This page doesn't allow the extension to fill it. Use Quick copy instead.")); } btn.disabled = false; };
    card.append(h("b", {}, "Fill from my resume"), h("p", { class: "small muted", style: "margin:4px 0 8px" }, "Fills this application form from the profile read from your resume. You review it, then press Submit yourself."), btn, status, out);
  }

  // ---- job screen ----
  async function readJob() {
    if (jobCache) return jobCache; const tabId = await activeTabId();
    try { const r = await chrome.scripting.executeScript({ target: { tabId }, files: ["lib/extract.js"] }); return (jobCache = { job: r && r[0] && r[0].result }); } catch (e) { return (jobCache = { error: true }); }
  }
  // The ad text of a saved job stays on this device, for "Say it once".
  async function keepAd(tracker, job) { const cur = (await store.get(JC_adtext.KEY))[JC_adtext.KEY]; await store.set({ [JC_adtext.KEY]: JC_adtext.keep(cur, tracker, JC_tracker.idOf(JC_tracker.keyOf(job)), job.description) }); }
  // What "Apply first" needs to remember about a saved job.
  async function factsFor(job, res, sp, fit) {
    const listed = sp && sp.results && sp.results.some((r) => r.status === "listed" && !r.longer) ? true : sp && sp.countryKnown && job.company && sp.results.some((r) => r.status === "not_listed") && !sp.results.some((r) => r.longer) ? false : null;
    let payLow = false; const code = JC_paycheck.codeFor(job.country);
    if (code && job.salary) { const [d, rules] = await Promise.all([getJson("packs/pay.json"), getJson("packs/eligibility.json")]); const v = d && JC_visafit.assess(d, rules, { code, salary: job.salary, sponsorListed: null }, {}, new Date().toISOString().slice(0, 10)); payLow = !!v && v.state === "below"; }
    return JC_applyfirst.facts(job, { verdict: res.verdict, listed, payLow, fit: fit && fit.level, match: fit && fit.coverage, missing: fit && fit.missing });
  }
  const sayButton = () => { const b = h("button", { class: "btn", id: "open-say" }, "Say it once"); b.onclick = () => openPage("say.html"); return h("p", {}, b, h("span", { class: "small muted" }, " Several tasks in one request")); };
  async function jobView() {
    const { resume, settings } = await store.get(["resume", "settings"]); drawNav();
    const got = await readJob();
    if (got.error) return show(h("p", {}, "This page can't be read by the extension (browser pages and some stores are blocked)."));
    const job = got.job;
    if (job && job.source === "page" && !job.datePosted) { const d = await withTimeout(JC_ats.publishedDate(job, FETCH), 6000, ""); if (d) job.datePosted = d; }
    if (!job || (job.source !== "jsonld" && job.source !== "page") || !job.title) return show(h("h1", {}, "No job found on this page"), h("p", { class: "muted" }, "Open a single job posting and click the button again. Some sites don't publish the details this check needs."), h("p", { class: "small muted" }, "Your resume rating is under 'Resume'."), h("h2", {}, "Application form?"), ...fillControls());
    JC_check.prepare(job);
    const needs = !!(settings && settings.needsSponsorship);
    const [onSite, hist] = await Promise.all([withTimeout(JC_ats.checkOnSite(job, FETCH), 9000, { status: "unknown", reason: "timed out" }), store.get("history")]);
    const rec = JC_history.record(hist.history || {}, job, Date.now()); await store.set({ history: rec.store });
    const res = JC_score.evaluate(job, { now: Date.now(), onSite, repost: rec.repost }); res.pattern = onSite.pattern; res.where = onSite.status === "found" || onSite.status === "not_found" ? onSite.where : "";
    const need = JC_check.listsFor(job); const lists = {}; // only the lists this job needs, read together
    (await Promise.all(need.map((k) => getJson("data/sponsors_" + k + ".json")))).forEach((d, i) => { lists[need[i]] = d; });
    const sp = JC_sponsor.lookup(job.company, job.countries || job.country, lists); const man = (await getJson("data/list-dates.json")) || {};
    const pindex = (await getJson("packs/countries/index.json")) || { countries: [] }; const packs = { index: pindex };
    const fit = resume ? JC_fit.fit(resume.text, job, resume.analysis.stats.years) : { level: "unknown", reason: "Add your resume (tab \"Resume\") to see how you match this job." }; const internal = JC_internal.clues(job, { repost: rec.repost });
    const nosp = JC_nosponsor.check(job); const scam = JC_scam.flags(job);
    const adv = JC_advice.decide({ job: res, fit, internal, needsSponsorship: needs, sponsor: sp, hasResume: !!resume, nosponsor: nosp, scam, language: JC_language.required(job) }); const { tracker } = await store.get("tracker");
    let kept = tracker;
    if (tracker && JC_tracker.isSaved(tracker, job)) { kept = JC_tracker.setFacts(tracker, JC_tracker.idOf(JC_tracker.keyOf(job)), await factsFor(job, res, sp, fit)); await store.set({ tracker: kept }); await keepAd(kept, job); }
    render(job, res, sp, packs, fit, internal, adv, needs, { sp, lists, man, resumeText: resume ? resume.text : "", years: resume ? resume.analysis.stats.years : 0, nosp, scam, tracker: kept || { jobs: [] }, res, fit });
  }
  const REPORT_MAIL = "mailto:hello@getlanternhire.com?subject=" + encodeURIComponent("Lanternhire: mistake report") + "&body=" + encodeURIComponent("What looks wrong, and what is right (please do not include personal details):\n\n");
  function srcLine(text) { return h("div", { class: "src" }, h("span", {}, "Source: " + text), h("a", { href: REPORT_MAIL, target: "_blank", rel: "noopener" }, "Report a mistake")); }
  function nextStep(res, fit, hasResume) {
    let t, d, b, go;
    if (!hasResume) { t = "Add your resume"; d = "Takes a minute. It stays on this device."; b = "Add resume"; go = () => { view = "resume"; main(); }; }
    else if (res.verdict === "stale") { t = "Check the company's own site first"; d = "There is evidence this posting may be closed. How old it is does not count against it."; b = "Save anyway"; go = () => { const sb = document.getElementById("save-job"); if (sb) sb.click(); }; }
    else if (fit && fit.missing && fit.missing.length) { const w = fit.missing.slice(0, 8); t = "Copy " + w.length + " missing skill" + (w.length === 1 ? "" : "s"); d = w.join(", ") + ". Add them only if true for you."; b = "Copy"; go = async () => { try { await navigator.clipboard.writeText(w.join(", ")); } catch (e) {} const nb = document.querySelector("#next-step button"); if (nb) nb.textContent = "Copied"; }; }
    else { t = "Save this job"; d = "Keep it in My saved jobs and get a follow-up reminder."; b = "Save"; go = () => { const sb = document.getElementById("save-job"); if (sb) sb.click(); }; }
    const btn = h("button", { class: "btn primary" }, b); btn.onclick = go;
    return h("div", { class: "next", id: "next-step" }, h("div", { class: "t" }, h("div", { class: "k" }, "Next best step"), h("div", { class: "h" }, t), h("div", { class: "small muted" }, d)), btn);
  }
  function render(job, res, sp, packs, fit, internal, adv, needs, x) {
    const where = [job.city, job.region, job.country].filter(Boolean).join(", ");
    const advCard = h("div", { class: "card" }, h("div", { class: "action " + adv.action, id: "advice" }, adv.title), h("ul", {}, adv.reasons.map((r) => h("li", {}, r))), h("p", { class: "small muted" }, "A guide from public clues and your resume. Nobody can promise a result."));
    const jobCard = h("div", { class: "card" }, h("div", { class: "verdict " + res.verdict }, res.label), h("ul", {}, res.signals.map((s) => h("li", { class: s.kind }, s.text))), h("p", { class: "small muted" }, res.note), srcLine("the posting date and the company's public hiring page"));
    let fitCard;
    if (fit.level === "unknown") fitCard = h("div", { class: "card" }, h("p", { class: "small" }, fit.reason));
    else { const tz = JC_tailor.analyze((x.resumeText) || "", job.description || "", { title: job.title }); const have = tz.present.filter((t) => t.kind === "skill"), lack = tz.missing.filter((t) => t.kind === "skill");
      fit.missing = lack.map((t) => t.term);
      const total = have.length + lack.length; fit.shown = total ? have.length + " of " + total + " skills" : "No skills listed";
      fitCard = !total ? h("div", { class: "card" }, h("p", { class: "small" }, "No skills from the built-in list were found in this ad, so there is nothing to compare. Read the requirements yourself.")) : h("div", { class: "card" }, h("p", { class: "small" }, h("b", {}, "In your resume")), h("div", {}, have.map((t) => h("span", { class: "tag ok" }, t.term))), h("p", { class: "small" }, h("b", {}, "Not found in your resume")), h("div", {}, lack.map((t) => h("span", { class: "tag no" }, t.term))), h("ul", {}, fit.notes.map((n) => h("li", {}, n))), h("p", { class: "small muted" }, "Only recognised skills named in the ad are counted. Add one only if it is true for you."), srcLine("your resume and this job's text, compared on this device")); }
    const intCard = h("div", { class: "card" }, internal.clues.length ? h("ul", {}, internal.clues.map((c) => h("li", { class: "caution" }, c))) : h("p", { class: "small" }, "No clues found that this job is meant for someone inside."), h("p", { class: "small muted" }, internal.note));
    const spBox = h("div", { class: "card" });
    const cb = h("input", { type: "checkbox", id: "needs-sponsor" }); cb.checked = needs; cb.onchange = async () => { const cur = (await store.get("settings")).settings || {}; await store.set({ settings: Object.assign({}, cur, { needsSponsorship: cb.checked }) }); jobCache = jobCache; main(); };
    spBox.append(h("label", { class: "small" }, cb, " I need visa sponsorship"));
    if (x.nosp.status !== "none") spBox.append(h("p", { class: "small " + (x.nosp.status === "no" ? "caution" : ""), id: "nosp" }, x.nosp.text), h("p", { class: "small muted" }, x.nosp.note));
    if (job.country && !sp.countryKnown) spBox.append(h("p", { class: "small", id: "no-list" }, "No official sponsor list is loaded for " + job.country + " yet. Check the country information below and the employer's own page."));
    const NAMES = { us: "United States", uk: "United Kingdom", ca: "Canada", nl: "Netherlands", fi: "Finland", dk: "Denmark", ie: "Ireland" };
    // What "listed" means differs by list, so the wording is per country (data level A = official employer list, B = permit statistics).
    const LISTED = { fi: "Appears on Finland's list of certified employers (the fast-track route). This shows the employer is certified, not a promise for this job.",
      dk: "Appears on Denmark's Fast-Track certified companies list. This shows the company may hire from outside the EU/EEA on the quick route, not a promise for this job.",
      ie: "Appears in Ireland's published permits-issued-to-companies statistics. This is not a sponsor register: it only shows the company was issued work permits in that period." };
    const NOT = { ie: "Not found under this exact name in the permit statistics. This does not mean the company never sponsors." };
    const ROUTE_LISTS = new Set(["uk", "ca", "nl"]); // lists whose entries name the visa routes the employer is licensed for
    const rows = job.country && !sp.countryKnown ? [] : sp.results.filter((r) => sp.countryKnown || r.status !== "no_data"); // lists that are not bundled are not counted as "loaded"
    // Job country unknown: show only the lists where the company was found, plus one line for the rest (keeps the card short as countries grow).
    const shown = !sp.countryKnown ? rows.filter((r) => r.status === "listed") : rows;
    const skipped = rows.length - shown.length;
    shown.forEach((r) => { const name = NAMES[r.country];
      const rel = r.status === "not_listed" && r.related && r.related.length ? " Similar listed names (check if it is the same company): " + r.related.join(", ") + "." : "";
      const t = r.status === "listed" ? (LISTED[r.country] || "Appears in the official list (" + r.n + " record" + (r.n === 1 ? "" : "s") + "). This shows past sponsorship, not a promise for this job.") + (LISTED[r.country] && r.country !== "ie" ? " (" + r.n + " record" + (r.n === 1 ? "" : "s") + ")" : "") : r.status === "not_listed" ? (NOT[r.country] || "Not found under this exact name. The company may use another name, or may not sponsor.") + rel : "Official list not loaded yet.";
      spBox.append(h("p", { class: "small" }, h("b", {}, name + ": "), t, r.status === "listed" && r.matchType === "variant" ? h("span", { class: "caution" }, " Matched on a similar company name (listed as \u201c" + r.matchedKey + "\u201d), so check it is the same company.") : "", r.status === "listed" && ROUTE_LISTS.has(r.country) && Array.isArray(r.routes) && r.routes.length ? h("span", { class: "muted", "data-routes": r.country }, " Routes on this list: " + r.routes.slice(0, 4).join(", ") + (r.routes.length > 4 ? " and more" : "") + ".") : "")); });
    if (skipped > 0) spBox.append(h("p", { class: "small muted", id: "sp-rest" }, shown.length ? "Not found in the " + skipped + " other loaded list" + (skipped === 1 ? "" : "s") + " (" + rows.filter((r) => r.status !== "listed").map((r) => NAMES[r.country]).join(", ") + ")." : "Not found under this exact name in any of the " + skipped + " loaded official lists (" + rows.map((r) => NAMES[r.country]).join(", ") + ")."));
    if (job.company && x.sp && x.sp.results && x.sp.results.some((r) => r.status === "listed")) { const rp = h("a", { href: JC_sponsor.reportWrongMatchMailto({ company: job.company, country: job.country, results: x.sp.results }), id: "report-match", class: "small" }, "Report a wrong match"); spBox.append(h("p", {}, rp)); }
    const man = x.man || {}; // when each bundled list was built (written by the daily data bot)
    const upd = Object.keys(NAMES).filter((c) => man["sponsors_" + c + ".json"]).map((c) => NAMES[c] + " " + ((man["sponsors_" + c + ".json"] || {}).date || "(date not recorded)"));
    spBox.append(srcLine("official government sponsor lists shipped with the extension" + (upd.length ? ". Lists last updated: " + upd.join(", ") : "")));
    spBox.append(h("p", { class: "small muted", id: "credits" }, "Credits: UK list under the Open Government Licence v3.0; Canada list under the Open Government Licence - Canada; Netherlands: IND; United States: Department of Labor; Denmark: SIRI; Ireland: Department of Enterprise, Trade and Employment. ", h("a", { href: "https://getlanternhire.com/data-sources/", target: "_blank", rel: "noopener" }, "Details")));
    const sel = h("select", { id: "country-sel", "aria-label": "Country for documents" }, packs.index.countries.map((c) => h("option", { value: c.code }, c.name)));
    const guess = JC_countries.guess(job.country, packs.index); if (guess) sel.value = guess;
    const docs = h("div", { id: "docs" });
    const drawDocs = async () => { docs.replaceChildren(h("p", { class: "small muted" }, "Loading…")); const p = await getJson("packs/countries/" + sel.value + ".json"); docs.replaceChildren(); if (!p) { docs.append(h("p", { class: "small" }, "Information for this country could not be loaded.")); return; }
      if (p.review) docs.append(h("p", { class: "small caution", id: "pack-review" }, "An official page behind this information changed or could not be read since the last check. Treat the details as possibly out of date and open the official links."));
      docs.append(h("p", { class: "small muted" }, "Information written " + p.updated + (p.checked ? "; official pages last checked " + p.checked : "") + "."));
      (p.routes || []).forEach((rt) => { const pr = rt.processing;
        docs.append(h("details", {}, h("summary", {}, rt.title), h("p", { class: "small muted" }, rt.summary || ""),
          pr ? h("p", { class: "small" }, h("b", {}, "Processing time: "), pr.text, " ", h("span", { class: "muted" }, "(as of " + pr.as_of + ") "), /^https:\/\//.test(pr.source_url || "") ? h("a", { href: pr.source_url, target: "_blank", rel: "noopener" }, "source") : "") : "",
          rt.work_permit === true ? h("p", { class: "small" }, "Gives permission to work for an employer.") : "",
          rt.job_loss && rt.job_loss.text ? h("p", { class: "small", "data-jobloss": rt.id }, h("b", {}, "If you lose your job: "), rt.job_loss.text, " ", h("span", { class: "muted" }, "(as of " + rt.job_loss.as_of + ") "), /^https:\/\//.test(rt.job_loss.source_url || "") ? h("a", { href: rt.job_loss.source_url, target: "_blank", rel: "noopener" }, "source") : "") : "",
          h("ul", {}, (rt.documents || []).map((d) => h("li", {}, d.text, " ", /^https:\/\//.test(d.source_url || "") ? h("a", { href: d.source_url, target: "_blank", rel: "noopener" }, "source") : ""))), /^https:\/\//.test(rt.official_url || "") ? h("p", { class: "small" }, h("a", { href: rt.official_url, target: "_blank", rel: "noopener" }, "Official page")) : "", h("p", { class: "small" }, h("a", { href: chrome.runtime.getURL("checklist.html?c=" + encodeURIComponent(sel.value) + "&r=" + encodeURIComponent(rt.id)), target: "_blank", rel: "noopener", "data-checklist": rt.id }, "Open checklist and steps in plain words")))); });
      docs.append(h("p", { class: "small muted" }, (p.caveats || ["Always confirm on the official page."]).join(" ")), srcLine("official government pages" + (p.checked ? ", checked " + p.checked : ""))); };
    sel.addEventListener("change", drawDocs); drawDocs();
    const ats = JC_atsdetect.detect(job.url || ""); const pay = JC_salary.format(job.salary);
    const infoCard = h("div", { class: "card" }, h("p", { class: "small", id: "pay" }, h("b", {}, "Pay: "), pay || (job.payChip ? "“" + job.payChip.slice(0, 80) + "” (as written on the page)" : JC_salary.note(job))), JC_salary.rangeFlag(job) ? h("p", { class: "small caution", id: "pay-range" }, JC_salary.rangeFlag(job)) : "", ats ? h("p", { class: "small", id: "atsname" }, h("b", {}, "Hiring system: "), ats.name) : "");
    // Pay against the visa minimum (packs/pay.json, official figures). The number is worked out here; the link only fills in the country.
    const payCode = JC_paycheck.codeFor(job.country);
    if (payCode) Promise.all([getJson("packs/pay.json"), getJson("packs/eligibility.json"), store.get(["fitMe", JC_profile.KEY])]).then(([d, rules, kept]) => {
      const c = d && d.countries[payCode]; if (!c) return;
      const me = kept.fitMe || {}, prof = kept[JC_profile.KEY] ? JC_profile.clean(kept[JC_profile.KEY]) : null;
      const degree = me.degree || degreeFrom(prof);
      const listed = sp && sp.results && sp.results.some((r) => r.status === "listed" && !r.longer) ? true : sp && sp.countryKnown && job.company && !sp.results.some((r) => r.longer) ? false : null;
      const box = h("div", { id: "visa-fit" });
      const draw = (who) => {
        const f = JC_visafit.assess(d, rules, { code: payCode, salary: job.salary, sponsorListed: listed }, who, new Date().toISOString().slice(0, 10));
        box.replaceChildren(h("p", { class: "small", id: "fit-state" }, h("b", {}, f.visa + ": "), f.label + "."),
          h("div", { class: "fitbar fit-" + f.state, role: "img", "aria-label": "Visa conditions: " + f.label }, [1, 2, 3].map((n) => h("span", { class: n <= f.bars ? "on" : "" }))),
          h("ul", { class: "small" }, f.lines.map((t) => h("li", {}, t)), f.notes.map((n) => h("li", { class: n.kind === "gap" ? "caution" : "" }, n.text + " ", /^https:\/\//.test(n.url || "") ? h("a", { href: n.url, target: "_blank", rel: "noopener" }, "source") : ""))),
          h("p", { class: "small muted" }, "These are published conditions, not your chance of getting a visa."));
      };
      const sel = h("select", { id: "fit-degree", "aria-label": "Your highest degree" }, [["", "Your highest degree"], ["none", "No university degree"], ["bachelor", "Bachelor's"], ["master", "Master's"], ["phd", "PhD"]].map(([v, t]) => h("option", { value: v }, t)));
      sel.value = degree;
      const there = h("input", { type: "checkbox", id: "fit-there" }); there.checked = !!(me.there && me.there[payCode]);
      const recent = h("input", { type: "checkbox", id: "fit-recent" }); recent.checked = !!me.recent;
      const who = () => ({ degree: sel.value, studiedThere: there.checked, recentGraduate: recent.checked });
      const change = () => { const next = { degree: sel.value, recent: recent.checked, there: Object.assign({}, me.there, { [payCode]: there.checked }) }; Object.assign(me, next); store.set({ fitMe: next }); draw(who()); };
      sel.onchange = change; there.onchange = change; recent.onchange = change;
      draw(who());
      infoCard.append(box, sel, h("label", { class: "small", style: "display:block" }, there, " I studied in " + c.name), h("label", { class: "small", style: "display:block" }, recent, " I graduated in the last 3 years"),
        h("p", { class: "small" }, h("a", { id: "pay-tool", href: "https://getlanternhire.com/tools/#pay&c=" + payCode, target: "_blank", rel: "noopener" }, "Visa salary and fees for " + c.name)));
    });
    if (job.company) { const share = h("button", { class: "btn", id: "share-sponsor" }, "Copy sponsor check link to share"), lc = { us: "us", uk: "uk", gb: "uk", ca: "ca", nl: "nl", dk: "dk", fi: "fi", ie: "ie" }[String(guess || "").toLowerCase()] || payCode;
      if (["us", "uk", "ca", "nl", "dk", "fi", "ie"].includes(lc)) { share.onclick = async () => { try { await navigator.clipboard.writeText("https://getlanternhire.com/sponsor-check/#c=" + lc + "&q=" + encodeURIComponent(job.company)); share.textContent = "Link copied"; } catch (e) { share.textContent = "Copy not allowed here"; } }; spBox.append(share); } }
    // Only for a board the job was found on or checked against; counts of what that employer lists today.
    const hp = res.pattern;
    if (hp) {
      const bits = [hp.open + (hp.open === 1 ? " role open" : " roles open") + " on this hiring page"];
      if (hp.medianDays !== undefined) bits.push("half have been listed for " + hp.medianDays + " days or less", hp.over90 + " for more than 90 days");
      if (hp.sameTitle > 1) bits.push("this title is listed " + hp.sameTitle + " times (it can be for different places)");
      infoCard.append(h("p", { class: "small", id: "hiring-pattern" }, h("b", {}, "Hiring pattern: "), bits.join("; ") + "."));
    }
    const scamCard = h("div", { class: "card", id: "scam" }, x.scam.flags.length ? h("ul", {}, x.scam.flags.map((f) => h("li", { class: "caution" }, f.text))) : h("p", { class: "small" }, "No common scam warning signs found in the text."), h("p", { class: "small muted" }, x.scam.note || "Warning signs only, not proof."));
    const saveBtn = h("button", { class: "btn", id: "save-job" }, JC_tracker.isSaved(x.tracker, job) ? "Saved ✓" : "Save this job");
    saveBtn.onclick = async () => { const { tracker: t0 } = await store.get("tracker"); const t1 = JC_tracker.save(t0 || { jobs: [] }, job, x.res.label, Date.now(), fit && fit.level !== "unknown" ? fit.coverage : null); const dates = {}; Object.keys(JC_evidence.NAMES).forEach((c) => { dates[c] = ((x.man || {})["sponsors_" + c + ".json"] || {}).date || ""; });
      const pc = guess && packs.index.countries.find((c) => c.code === guess);
      const ev = JC_evidence.snapshot({ now: Date.now(), verdict: x.res.label, posted: job.datePosted, appVersion: chrome.runtime.getManifest().version, sponsorResults: x.sp && x.sp.results, listDates: dates, pack: pc ? { country: pc.code, updated: pc.updated, checked: pc.checked, review: pc.review } : null });
      const had = (t0 && t0.jobs || []).some((j) => j.id === JC_tracker.idOf(JC_tracker.keyOf(job)) && j.evidence);
      const id = JC_tracker.idOf(JC_tracker.keyOf(job)), t2 = JC_tracker.setFacts(t1, id, await factsFor(job, x.res, x.sp, x.fit));
      await store.set({ tracker: had ? t2 : JC_tracker.setEvidence(t2, id, ev) }); await keepAd(t1, job); saveBtn.textContent = "Saved ✓"; };
    const permitBtn = h("button", { class: "btn", id: "open-permit" }, "Permit finder"); permitBtn.onclick = () => chrome.tabs.create({ url: chrome.runtime.getURL("permit.html" + (job.country ? "?country=" + encodeURIComponent(String(job.country).toLowerCase()) : "")) });
    const tailorCard = h("div", { class: "card", id: "tailor" }); try { if (!x.resumeText) throw new Error("no resume"); const t = JC_tailor.analyze(x.resumeText, job.description || "", { title: job.title });
      if (t.prompts.length) tailorCard.append(h("ul", {}, t.prompts.filter((q) => t.missing.some((m) => m.kind === "skill" && q.prompt.includes(m.term))).slice(0, 3).map((q) => h("li", { class: "small" }, q.prompt))));
      if (t.sectionHints.length) tailorCard.append(h("ul", {}, t.sectionHints.map((q) => h("li", { class: "small" }, q))));
      if (t.upskilling.length) tailorCard.append(h("p", { class: "small" }, h("b", {}, "Ways to learn: ")), h("ul", {}, t.upskilling.map((u) => h("li", { class: "small" }, u.skill + ": " + u.how))));
      tailorCard.append(h("p", { class: "small muted" }, t.note)); } catch (e) { tailorCard.append(h("p", { class: "small" }, x.resumeText ? "Tips not available for this page." : "Add your resume to get tips for this job.")); }
    if (job.description) tailorCard.append(aiButton("summary", "Summarise this posting with on-device AI (draft)", () => job.description));
    const qcBtn = h("button", { class: "btn", id: "quick-copy" }, "Quick copy"); const qcBox = h("div", { id: "qc-box" });
    qcBtn.onclick = async () => { qcBox.replaceChildren(); const qs = JC_quickcopy.createStore(JC_quickcopy.chromeStorage()); const prof = (await qs.load()) || {}; const items = JC_quickcopy.build(prof, job);
      const edit = h("details", {}, h("summary", { class: "small" }, "Edit my details (saved on this device)"), ...["name", "email", "phone", "linkedin", "github", "portfolio", "summary"].map((k) => { const i = h(k === "summary" ? "textarea" : "input", { placeholder: k, "data-k": k }); i.value = prof[k] || ""; return i; }), (() => { const b = h("button", { class: "btn", id: "qc-save" }, "Save"); b.onclick = async () => { const np = {}; edit.querySelectorAll("[data-k]").forEach((i) => (np[i.getAttribute("data-k")] = i.value)); await qs.save(np); qcBtn.onclick(); }; return b; })());
      const as = JC_answers.createStore(JC_quickcopy.chromeStorage()); const saved = await as.load();
      const ansBox = h("details", { id: "answers-box" }, h("summary", { class: "small" }, "My saved answers (" + saved.length + ", kept on this device)"),
        h("p", { class: "small muted" }, "Write an answer once. When a form question contains one of your keywords, Fill my details puts the answer in. Nothing is written for you."),
        ...saved.map((a) => { const cp = h("button", { class: "btn", "data-act": "copy" }, "Copy"); cp.onclick = async () => { try { await navigator.clipboard.writeText(a.text); cp.textContent = "Copied"; } catch (e) { cp.textContent = "Copy not allowed here"; } };
          const del = h("button", { class: "btn", "data-act": "delete" }, "Delete"); del.onclick = async () => { await as.save(JC_answers.remove(saved, a.id)); await qcBtn.onclick(); const bx = document.getElementById("answers-box"); if (bx) bx.open = true; };
          return h("p", { class: "small" }, h("b", {}, a.title), a.match.length ? h("span", { class: "muted" }, " (" + a.match.join(", ") + ")") : h("span", { class: "muted" }, " (no keywords: copy only)"), " ", cp, " ", del); }),
        (() => { const ti = h("input", { placeholder: "Title, e.g. Notice period", id: "ans-title", maxlength: "80" }), kw = h("input", { placeholder: "Keywords in the question, separated by commas", id: "ans-kw" }), tx = h("textarea", { placeholder: "Your answer", id: "ans-text", maxlength: String(JC_answers.MAX_TEXT) });
          const sv = h("button", { class: "btn", id: "ans-save" }, "Save answer"); sv.onclick = async () => { await as.save(JC_answers.upsert(saved, { title: ti.value, match: kw.value, text: tx.value })); await qcBtn.onclick(); const bx = document.getElementById("answers-box"); if (bx) bx.open = true; };
          return h("div", {}, ti, kw, tx, sv); })());
      qcBox.append(edit, ansBox, ...items.map((it) => { const b = h("button", { class: "btn", "data-id": it.id }, "Copy " + it.label); b.onclick = async () => { try { await navigator.clipboard.writeText(it.text); b.textContent = "Copied"; } catch (e) { b.textContent = "Copy not allowed here"; } }; return h("p", { class: "small" }, b, " ", it.text.length > 60 ? it.text.slice(0, 57) + "…" : it.text); })); };
    const contactsBtn = h("button", { class: "btn", id: "find-people" }, "Find people"), letterBtn = h("button", { class: "btn", id: "cover-letter" }, "Cover letter draft"); const [fillBtn, fillOut] = fillControls(); const toolBox = h("div", { id: "tool-box" });
    contactsBtn.onclick = () => { const ls = JC_contacts.links(job); toolBox.replaceChildren(...(ls.length ? ls.map((l) => h("p", { class: "small" }, h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer" }, l.label))) : [h("p", { class: "small" }, "No company name was found on this page.")]), h("p", { class: "small muted" }, JC_contacts.note)); };
    letterBtn.onclick = async () => { const prof = (await JC_quickcopy.createStore(JC_quickcopy.chromeStorage()).load()) || {}; const d = JC_coverletter.draft({ profile: prof, job, matched: x.resumeText ? JC_tailor.analyze(x.resumeText, job.description || "", { title: job.title }).present.filter((t) => t.kind === "skill").map((t) => t.term) : [], years: x.years }); const ta = h("textarea", { id: "letter-text", rows: "12", "aria-label": "Cover letter draft" }); ta.value = d.text; const cp = h("button", { class: "btn", id: "letter-copy" }, "Copy letter"); cp.onclick = async () => { try { await navigator.clipboard.writeText(ta.value); cp.textContent = "Copied"; } catch (e) { cp.textContent = "Copy not allowed here"; } }; toolBox.replaceChildren(ta, cp, aiButton("polish", "Polish with on-device AI (draft)", () => ta.value), h("p", { class: "small muted" }, d.note)); };
    const cmpBtn = h("button", { class: "btn", id: "open-compare" }, "Compare countries"); cmpBtn.onclick = () => chrome.tabs.create({ url: chrome.runtime.getURL("compare.html" + (guess ? "?c=" + encodeURIComponent(guess) : "")) });
    const listBtn = h("button", { class: "btn", id: "open-tracker" }, "My saved jobs"); listBtn.onclick = () => chrome.tabs.create({ url: chrome.runtime.getURL("tracker.html") });
    const listedHits = sp.results.filter((r) => r.status === "listed");
    const visa = x.nosp.status === "no" ? ["Posting says no", "t-bad"] : !sp.countryKnown ? [job.country ? "No list for this country" : "Country not clear", "t-caut"] : listedHits.some((r) => r.matchType !== "variant") ? ["On official list", "t-good"] : listedHits.length ? ["Similar name listed", "t-caut"] : sp.results.some((r) => r.status === "not_listed") ? ["Not found", "t-caut"] : ["List not loaded", "t-caut"];
    const match = fit.level === "unknown" ? [x.resumeText ? "Not available" : "Add your resume", "t-caut"] : [fit.shown, "t-caut"];
    const scamN = x.scam.flags.length, tone = { active: "t-good", listed: "t-good", stale: "t-bad" }[res.verdict] || "t-caut";
    const gaps = JC_adgaps.check(job);
    const expectSec = () => {
      const body = h("div", { class: "card", id: "expect" }, h("p", { class: "small" }, "Reading similar openings…"));
      const d = section("expect", "What to expect", "See", "", body), state = d.querySelector("summary b"); let done = false;
      const load = async () => { if (done || !d.open) return; done = true;
        const r = await JC_expect.look(res.where, job, (u) => fetch(u));
        state.textContent = r.rows ? r.rows.length + " to prepare" : "No pattern";
        body.replaceChildren(...(r.rows ? [h("p", { class: "small" }, h("b", {}, "Lines from this ad that repeat in " + r.of + " similar openings")), h("ul", {}, r.rows.map((x) => h("li", { class: "small" }, x.line + " (" + x.n + " of " + x.of + ")")))] : [h("p", { class: "small" }, r.why)]),
          h("p", { class: "small" }, h("b", {}, "Interview steps: "), "not checked here. Ask the recruiter."), h("p", { class: "small muted" }, "From job ads only. Not a prediction of interview questions."));
      };
      d.addEventListener("toggle", load); load(); return d;
    };
    const gapSec = !gaps ? "" : section("leaves", "What this ad leaves out", gaps.missing.length ? gaps.missing.length + " missing" : "Nothing missing", gaps.missing.length ? "t-caut" : "t-good",
      h("div", { class: "card" }, h("p", { class: "small" }, "Ontario ads from employers with 25 or more staff must state expected pay and whether a vacancy exists."), gaps.missing.length ? h("ul", {}, gaps.missing.map((m) => h("li", {}, m))) : h("p", { class: "small" }, "Both were found in the ad."),
        h("p", { class: "small muted" }, "Ask the employer. A missing line is not proof the job is fake. Smaller employers and some others are exempt."), h("p", { class: "small" }, h("a", { href: gaps.url, target: "_blank", rel: "noopener noreferrer" }, "Official Ontario rules"))));
    show(h("h1", {}, job.title), h("p", { class: "muted small" }, [job.company, where].filter(Boolean).join(" · ")), advCard,
      section("real", "Is the job real?", res.label, tone, jobCard, infoCard),
      gapSec,
      section("scam", "Scam warning signs", scamN ? scamN + " found" : "None found", scamN ? "t-caut" : "t-good", scamCard),
      section("match", "Resume match", match[0], match[1], nextStep(res, fit, !!x.resumeText), fitCard, h("h2", {}, "Tips to tailor your resume"), tailorCard),
      section("visa", "Visa sponsorship", visa[0], visa[1], spBox),
      section("inside", "Filled from inside?", internal.clues.length ? "Some clues" : "No clues", internal.clues.length ? "t-caut" : "t-good", intCard),
      expectSec(),
      section("docs", "Documents needed", "See list", "", sel, docs),
      h("div", { class: "actions" }, fillBtn, saveBtn), fillOut, resumeFillCard(),
      h("details", { class: "sec", id: "sec-tools" }, h("summary", {}, h("span", {}, "More tools")), h("div", { class: "body" }, h("div", { class: "row" }, listBtn, permitBtn, cmpBtn, qcBtn, contactsBtn, letterBtn), qcBox, toolBox)),
      h("p", { class: "small muted" }, "Overlap of words only. It is not a hiring prediction. Your resume and saved details stay on your device; the job-board check looks up the company name on public hiring pages."), eraseLink());
  }
  async function welcomeCard() {
    try {
      const { settings } = await store.get("settings"); if (settings && settings.welcomed) return;
      const ok = h("button", { class: "btn", id: "welcome-ok" }, "Got it");
      const card = h("div", { class: "card", id: "welcome" }, h("b", {}, "Welcome to Lanternhire"),
        h("p", { class: "small" }, "It looks for signs that a job is real, how old it is, whether the company appears on official sponsor lists, and which documents are usually needed."),
        h("p", { class: "small muted" }, "It cannot prove a job is real or that a company will sponsor you. Treat every result as a hint and check the official source."), ok);
      ok.onclick = async () => { const cur = (await store.get("settings")).settings || {}; await store.set({ settings: { ...cur, welcomed: true } }); card.remove(); };
      app.prepend(card);
    } catch (e) {}
  }

  // After a few real checks, once: ask for a rating and offer a share link. Counts live only in settings on this device; nothing is sent.
  const STORE_URL = "https://chromewebstore.google.com/detail/lanternhire/dfbkmiecblipfnifkgadbdnmfncckifg";
  let counted = false;
  async function growthCard() {
    try {
      if (!document.getElementById("save-job")) return; // only after a job page was read
      const cur = (await store.get("settings")).settings || {};
      if (cur.askDone) return;
      let n = cur.checks || 0;
      if (!counted) { counted = true; n = Math.min(50, n + 1); await store.set({ settings: { ...cur, checks: n } }); }
      if (!cur.welcomed || n < 3) return; // never on top of the welcome card
      const done = async () => { const c2 = (await store.get("settings")).settings || {}; await store.set({ settings: { ...c2, askDone: true } }); };
      const rate = h("button", { class: "btn", id: "ask-rate" }, "Rate it"), share = h("button", { class: "btn", id: "ask-share" }, "Copy link to share"), no = h("button", { class: "btn", id: "ask-no" }, "No thanks");
      const card = h("div", { class: "card", id: "ask-card" }, h("b", {}, "Finding Lanternhire useful?"), h("p", { class: "small" }, "A rating helps other job seekers find it. It is free."), h("div", { class: "row" }, rate, share, no));
      rate.onclick = async () => { await done(); chrome.tabs.create({ url: STORE_URL + "/reviews" }); card.remove(); };
      share.onclick = async () => { try { await navigator.clipboard.writeText("https://getlanternhire.com"); share.textContent = "Link copied"; } catch (e) { share.textContent = "Copy not allowed here"; } };
      no.onclick = async () => { await done(); card.remove(); };
      app.append(card);
    } catch (e) {}
  }
  async function main() { try { await ({ profile: profileView, resume: resumeView, jobs: jobsView, sponsors: sponsorsView, settings: settingsView }[view] || jobView)(); await welcomeCard(); await growthCard(); } catch (e) { show(h("p", {}, "Something went wrong reading this page. Please try again.")); } }
  main();
})();
