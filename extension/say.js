// The "Say it once" page. Every task uses what the extension already does; each ends Done, Partly done or Couldn't do, with the reason.
(function () {
  const T = JC_tracker, S = JC_say, $ = (id) => document.getElementById(id);
  const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => k === "class" ? (e.className = v) : e.setAttribute(k, v)); kids.flat().forEach((k) => e.append(k)); return e; };
  const get = (k) => chrome.storage.local.get(k), set = (o) => chrome.storage.local.set(o);
  const loadTracker = async () => (await get("tracker")).tracker || T.empty();
  const apply = async (fn) => { const s = fn(await loadTracker()); await set({ tracker: s }); return s; };
  const FETCH = (u) => fetch(u, { credentials: "omit" });
  const link = (j) => /^https?:\/\//i.test(j.url) ? h("a", { href: j.url, target: "_blank", rel: "noopener noreferrer" }, j.title) : h("span", {}, j.title);
  const named = (j) => h("span", {}, link(j), j.company ? ", " + j.company : "");
  const btn = (label, fn, primary) => { const b = h("button", { class: primary ? "btn primary" : "btn", type: "button" }, label); b.onclick = () => fn(b); return b; };
  const copy = (text) => btn("Copy", async (b) => { try { await navigator.clipboard.writeText(text()); b.textContent = "Copied"; } catch (e) { b.textContent = "Copy not allowed here"; } });
  const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  const STATE = { done: ["ok", "Done"], partly: ["warn", "Partly done"], no: ["no", "Couldn't do"], ok: ["warn", "Needs your OK"] };
  function card(state, title, ...body) { return h("div", { class: "card", "data-state": state }, h("h2", { class: STATE[state][0] }, STATE[state][1] + " \u00b7 " + title), ...body); }
  const note = (t) => h("p", { class: "muted small" }, t);

  // ---- tasks ----
  const originsOf = (jobs) => [...new Set(jobs.map((j) => { try { const u = new URL(j.url); return u.protocol === "https:" ? u.origin + "/*" : ""; } catch (e) { return ""; } }).filter(Boolean))];
  async function missingOrigins() { const out = []; for (const o of originsOf(T.toCheck(await loadTracker(), 30))) { try { if (!(await chrome.permissions.contains({ origins: [o] }))) out.push(o); } catch (e) { out.push(o); } } return out; }
  async function check() {
    const all = T.toCheck(await loadTracker(), 100000), todo = all.slice(0, 30), left = all.length - todo.length; if (!todo.length) return card("no", "Check saved jobs", h("p", {}, "You have no saved jobs to check."));
    let gone = 0, live = 0;
    for (const j of todo) {
      let state = "unknown";
      try { let allowed = false; try { allowed = await chrome.permissions.contains({ origins: originsOf([j]) }); } catch (e) {}
        if (allowed) { const r = await chrome.runtime.sendMessage({ type: "checkOne", url: j.url }); state = (r && r.state) || "unknown"; } } catch (e) {}
      if (state === "gone") gone++; if (state === "live") live++;
      if (state !== "unknown") await apply((s) => T.markLive(s, j.id, state, Date.now()));
      else await apply((s) => { const x = s.jobs.find((y) => y.id === j.id); if (x) x.lastChecked = Date.now(); return s; }); // so other jobs get their turn next time
    }
    const unsure = todo.length - gone - live;
    return card(unsure || left ? (unsure === todo.length ? "no" : "partly") : "done", "Jobs checked (" + todo.length + ")", h("p", {}, live + " still shown, " + gone + (gone === 1 ? " looks closed" : " look closed") + (unsure ? ", " + unsure + " could not be told." : ".")), unsure ? note("A site may block the check, redirect it, or access to it was not allowed. Open those jobs yourself.") : "", left ? note(plural(left, "more job") + " not checked this time: 30 are checked in one run. Run it again for the rest.") : "");
  }
  async function rank(ctx) {
    const jobs = S.active(await loadTracker()); if (!jobs.length) return card("no", "Rank your jobs", h("p", {}, "You have no saved jobs yet."));
    const scored = jobs.map((j) => { let m = j.match, why = null; const d = ctx.ads[j.id];
      if (ctx.resume && d) { const f = JC_fit.fit(ctx.resume.text, { title: j.title, company: j.company, description: d }, ctx.resume.analysis.stats.years); if (f.level !== "unknown") { m = f.coverage; why = f.matched.slice(0, 4); } }
      return { j, m, why }; });
    const got = scored.filter((x) => typeof x.m === "number").sort((a, b) => b.m - a.m);
    if (!got.length) return card("no", "Rank your jobs", h("p", {}, ctx.resume ? "No saved job has ad text to compare. Open each job once with Lanternhire, then run again." : "Add your resume first (Lanternhire button, tab Resume)."));
    return card(got.length < jobs.length ? "partly" : "done", "Best matches (" + got.length + " of " + jobs.length + " jobs)", ...got.slice(0, 5).map((x) => h("div", { class: "item" }, named(x.j), " (" + x.m + "%)", x.why && x.why.length ? note("Found in your resume: " + x.why.join(", ")) : "")), got.length < jobs.length ? note(plural(jobs.length - got.length, "job") + " could not be compared: no saved ad text.") : "");
  }
  async function fake(ctx) {
    const jobs = S.active(await loadTracker()); if (!jobs.length) return card("no", "Find fake-looking jobs", h("p", {}, "You have no saved jobs yet."));
    const found = []; jobs.forEach((j) => { const why = [];
      if (j.liveState === "gone") why.push("Its link no longer shows the job.");
      if (ctx.ads[j.id]) JC_scam.flags({ title: j.title, company: j.company, description: ctx.ads[j.id], url: j.url }).flags.forEach((f) => why.push(f.text));
      if (/^Likely closed/.test(j.verdict)) why.push("When you saved it: " + j.verdict + ".");
      if (why.length) found.push({ j, why }); });
    const unread = jobs.filter((j) => !ctx.ads[j.id]).length;
    const rest = unread ? note(plural(unread, "job") + " had no saved ad text, so scam wording was not checked there.") : "";
    if (!found.length) return card(unread ? "partly" : "done", "No warning signs found (" + jobs.length + " jobs)", note("No sign found does not prove a job is genuine."), rest);
    return card("ok", plural(found.length, "job") + " to look at", ...found.map((x) => { const row = h("div", { class: "item" }, named(x.j), note(x.why.slice(0, 3).join(" ")));
      const bar = h("div", {}, btn("Mark as closed", async () => { const was = x.j.status; await apply((s) => T.setStatus(s, x.j.id, "closed", Date.now())); bar.replaceChildren(h("span", { class: "small" }, "Marked closed. "), btn("Undo", async () => { await apply((s) => T.setStatus(s, x.j.id, was, Date.now())); bar.replaceChildren(h("span", { class: "small" }, "Put back.")); })); }, true), btn("Keep", () => bar.replaceChildren(h("span", { class: "small" }, "Kept."))));
      row.append(bar); return row; }), rest);
  }
  async function gaps(ctx) {
    if (!ctx.resume) return card("no", "Resume weak points", h("p", {}, "Add your resume first (Lanternhire button, tab Resume)."));
    const jobs = S.active(await loadTracker()), read = jobs.filter((j) => ctx.ads[j.id]);
    if (!read.length) return card("no", "Resume weak points", h("p", {}, "No saved job has ad text yet. Open your saved jobs once with Lanternhire, then run again."));
    const count = new Map(); read.forEach((j) => JC_tailor.analyze(ctx.resume.text, ctx.ads[j.id], { title: j.title }).missing.filter((m) => m.kind === "skill").forEach((m) => count.set(m.term, (count.get(m.term) || 0) + 1)));
    const top = [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    return card(read.length < jobs.length ? "partly" : "done", "Resume (" + read.length + " of " + jobs.length + " jobs)", top.length ? h("p", {}, "Asked for, not in your resume: " + top.map(([t, n]) => t + " (" + plural(n, "job") + ")").join(", ")) : h("p", {}, "No known skill from these ads is missing from your resume."), note("Add one only if it is true for you."), read.length < jobs.length ? note(plural(jobs.length - read.length, "job") + " had no saved ad text.") : "");
  }
  async function follow() {
    const t = await loadTracker(), now = Date.now();
    const quiet = JC_nudges.due(t, now), dated = T.dueFollowUps(t, now).filter((j) => !quiet.some((q) => q.id === j.id));
    if (!quiet.length && !dated.length) return card("done", "Follow-up", h("p", {}, "Nothing is waiting for a follow-up."));
    const day = S.nextMonday(now), rows = [];
    for (const j of quiet.concat(dated)) {
      const bar = h("div", {}); const draft = () => JC_nudges.followUpDraft(j);
      bar.append(btn("Copy follow-up draft", async (b) => { try { await navigator.clipboard.writeText(draft()); b.textContent = "Copied"; } catch (e) { b.textContent = "Copy not allowed here"; } }));
      let line = "follow-up date " + j.followUp + " has arrived.";
      if (quiet.some((q) => q.id === j.id)) {
        line = "No update for " + JC_nudges.daysSince(j, now) + " days.";
        if (!j.followUp) { await apply((s) => T.setFollowUp(s, j.id, day)); line += " Reminder set for Monday " + day + ".";
          bar.append(btn("Undo", async (b) => { await apply((s) => T.setFollowUp(s, j.id, "")); b.replaceWith(h("span", { class: "small" }, "Reminder removed.")); })); }
      }
      rows.push(h("div", { class: "item" }, named(j), note(line), bar));
    }
    return card("done", "Follow-up", ...rows, note("Nothing was sent. You send follow-ups yourself."));
  }
  const COUNTRY = { us: "United States", uk: "United Kingdom", ca: "Canada", nl: "Netherlands", fi: "Finland", dk: "Denmark", ie: "Ireland" };
  async function sponsor(ctx, task) {
    const lists = {}; (await Promise.all(Object.keys(COUNTRY).map((c) => JC_data.getJson("data/sponsors_" + c + ".json")))).forEach((d, i) => { lists[Object.keys(COUNTRY)[i]] = d; });
    const r = JC_sponsor.lookup(task.company, "", lists).results, hit = r.filter((x) => x.status === "listed"), loaded = r.filter((x) => x.status !== "no_data");
    if (!loaded.length) return card("no", "Sponsor lookup: " + task.company, h("p", {}, "The official lists could not be read."));
    return card(loaded.length < r.length ? "partly" : "done", "Sponsor lookup: " + task.company, hit.length ? h("ul", {}, hit.map((x) => h("li", {}, COUNTRY[x.country] + ": listed" + (x.matchType === "variant" ? " as \u201c" + x.matchedKey + "\u201d (similar name: check it is the same company)" : "")))) : h("p", {}, "Not found under this name in the official lists. The company may use another name."), note("A listing shows past sponsorship, not a promise for a job."));
  }
  async function openings(ctx, task) {
    const r = await S.openings(task.company, task.what, JC_ats.slugGuesses(task.company), FETCH);
    const title = "Openings at " + task.company + (task.what ? " for " + task.what : "");
    if (!r) return card("no", title, h("p", {}, "No public Greenhouse, Lever or Ashby job board was found under this name."));
    return card("done", title, h("p", {}, r.matched ? r.matched + " of " + r.total + " open roles match." : "None of the " + r.total + " open roles match those words."), ...r.hits.map((j) => h("div", { class: "item" }, h("a", { href: j.url, target: "_blank", rel: "noopener noreferrer" }, j.title), j.place ? " \u00b7 " + j.place : "")), note("From the board " + r.where + ". A name match does not prove the board is this company's."));
  }
  async function cover(ctx, task) {
    const jobs = S.active(await loadTracker()), want = JC_normalize.normalizeCompany(task.company);
    const j = task.company ? want && jobs.find((x) => { const n = JC_normalize.normalizeCompany(x.company); return n === want || n.startsWith(want + " "); }) : jobs.slice().sort((a, b) => b.savedAt - a.savedAt)[0];
    if (!j && !task.company) return card("no", "Cover letter", h("p", {}, "Say which company, or save a job first."));
    const job = j || { company: task.company, title: "" };
    const f = ctx.resume && j && ctx.ads[j.id] ? JC_fit.fit(ctx.resume.text, { title: j.title, company: j.company, description: ctx.ads[j.id] }, ctx.resume.analysis.stats.years) : null;
    const d = JC_coverletter.draft({ profile: ctx.profile, job, matched: f ? f.matched : [], years: ctx.resume ? ctx.resume.analysis.stats.years : 0 });
    const ta = h("textarea", { rows: "12", "aria-label": "Cover letter draft" }); ta.value = d.text;
    return card("partly", "Cover letter: " + (job.company || task.company), ta, h("div", {}, copy(() => ta.value)), note(plural(d.blanks, "[bracket]") + " for you to fill in. " + d.note), j ? "" : note("No saved job from this company, so the job title is left blank."));
  }
  const RUN = { check, rank, fake, gaps, follow, sponsor, openings, cover };
  const LABEL = { check: () => "Check your saved jobs are still open", rank: () => "Rank saved jobs by resume match", fake: () => "Find fake-looking jobs (I ask before changing any)", gaps: () => "Weak points in your resume", follow: () => "Follow-up reminders",
    sponsor: (t) => "Does " + t.company + " sponsor visas?", openings: (t) => "Openings at " + t.company + (t.what ? " for " + t.what : ""), cover: (t) => "Cover letter draft" + (t.company ? " for " + t.company : " for your latest saved job") };

  // ---- understood list, then run ----
  async function plan() {
    const { tasks, unknown } = S.parse($("cmd").value), box = $("understood"); $("report").replaceChildren(); box.hidden = false;
    const need = tasks.some((t) => t.type === "check") ? await missingOrigins() : [];
    const rows = tasks.map((t) => { const c = h("input", { type: "checkbox" }); c.checked = true; return { t, c, el: h("label", { class: "task" }, c, " " + LABEL[t.type](t)) }; });
    const run = btn("Run " + plural(tasks.length, "task"), async (b) => {
      const chosen = rows.filter((r) => r.c.checked).map((r) => r.t); if (!chosen.length) return;
      b.disabled = true; let granted = false;
      // Asked straight from the click, as the browser requires. Access given only for this check is removed again afterwards.
      if (need.length && chosen.some((t) => t.type === "check")) { try { granted = await chrome.permissions.request({ origins: need }); } catch (e) {} }
      // Closing the page mid-run must not leave the access behind.
      const drop = () => { chrome.storage.local.get("settings").then(({ settings }) => { if (!(settings && settings.dailyCheck)) chrome.permissions.remove({ origins: need }); }); };
      if (granted) addEventListener("pagehide", drop);
      const out = $("report"); out.replaceChildren(note("Working\u2026"));
      const got = await get(["resume", "adtext", JC_profile.KEY]);
      const ctx = { resume: got.resume || null, ads: got.adtext || {}, profile: got[JC_profile.KEY] || {} };
      const cards = [];
      for (const t of chosen) {
        try { cards.push(await RUN[t.type](ctx, t)); } catch (e) { cards.push(card("no", LABEL[t.type](t), h("p", {}, "Something went wrong. Try this one again."))); }
        out.replaceChildren(...cards);
      }
      if (granted) { removeEventListener("pagehide", drop); const { settings } = await get("settings"); if (!(settings && settings.dailyCheck)) { try { await chrome.permissions.remove({ origins: need }); } catch (e) {} } }
      b.disabled = false;
    }, true);
    rows.forEach((r) => r.c.addEventListener("change", () => { const n = rows.filter((x) => x.c.checked).length; run.textContent = "Run " + plural(n, "task"); run.disabled = !n; }));
    box.replaceChildren(h("div", { class: "card" }, h("h2", {}, tasks.length ? plural(tasks.length, "task") : "No task understood"), ...rows.map((r) => r.el),
      need.length ? note("Checking jobs needs your permission to open " + need.map((o) => o.replace("https://", "").replace("/*", "")).join(", ") + ". Your browser will ask. The access is removed afterwards.") : "",
      h("p", { class: "muted small" }, "Not understood: " + (unknown.length ? unknown.map((u) => "\u201c" + u + "\u201d").join(", ") : "nothing")),
      tasks.length ? "" : note("Try: check my saved jobs, rank them, does Monzo sponsor visas, openings at Adyen, cover letter for Monzo."),
      h("div", {}, tasks.length ? run : "", btn("Edit", () => { box.hidden = true; $("cmd").focus(); }))));
  }
  $("plan").onclick = plan;

  // ---- voice: only where the browser can do it on this device; never a server service ----
  (async function voice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, opt = { langs: ["en-US"], processLocally: true };
    if (!SR || !SR.available || !SR.install || !("processLocally" in SR.prototype)) return;
    let state = "unavailable"; try { state = await SR.available(opt); } catch (e) {}
    if (state === "unavailable") return;
    const b = $("speak"), msg = $("voice-note"); let rec = null; b.hidden = false; msg.textContent = "Voice stays on this device. Commands work best in English. Typing always works.";
    b.onclick = async () => {
      if (rec) { rec.stop(); return; }
      try {
        if (state !== "available") { msg.textContent = "Your browser is downloading its speech pack\u2026"; if (!(await SR.install(opt))) { msg.textContent = "The speech pack could not be downloaded. Please type instead."; return; } state = "available"; }
        rec = new SR(); rec.lang = "en-US"; rec.processLocally = true; rec.continuous = true; rec.interimResults = false;
        rec.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) $("cmd").value = ($("cmd").value + " " + e.results[i][0].transcript.trim()).trim(); };
        rec.onerror = (e) => { msg.textContent = e.error === "not-allowed" ? "The microphone was not allowed. Please type instead." : "Voice did not work this time. Please type instead."; };
        rec.onend = () => { rec = null; b.textContent = "\uD83C\uDFA4 Speak"; };
        rec.start(); b.textContent = "Stop"; msg.textContent = "Listening\u2026 press Stop when you have finished.";
      } catch (e) { rec = null; msg.textContent = "Voice did not work this time. Please type instead."; }
    };
  })();
})();
