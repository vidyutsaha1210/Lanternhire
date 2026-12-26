// Lanternhire email alerts (Cloudflare Worker + D1). Stores only: email, job titles, countries, followed job boards. Never a resume.
// Double opt-in; every email has a delete link; a subscription ends after 30 days unless renewed; links only act after a button press
// (mail scanners open links on their own). Jobs are read from public job-board feeds only, at fixed hosts.
const DAY = 86400000, TERM = 30 * DAY, WEEK = 7 * DAY, MAX_LIST = 8, MAX_JOBS = 12;

// The most a posting says it pays; null when the feed gives no usable figure (most do not).
function payOf(currency, interval, max) {
  const per = /year|annual/i.test(interval || "") ? "year" : /month/i.test(interval || "") ? "month" : "";
  return per && currency && Number(max) > 0 ? { currency: String(currency), per, max: Number(max) } : null;
}

// Compares the advertised pay with the lowest published visa salary for the country named in the job's place (SITE/visa-floor.json).
export function payNote(job, floors) {
  for (const f of floors || []) {
    const place = " " + words(job.place).join(" ") + " ";
    if (!f.names.some((n) => place.includes(" " + words(n).join(" ") + " "))) continue;
    if (!job.pay || job.pay.currency !== f.currency) return "";
    const v = job.pay.max * (job.pay.per === f.period ? 1 : f.period === "year" ? 12 : 1 / 12);
    return v >= f.floor ? `Pay shown reaches the lowest published ${f.visa} salary; other conditions apply.` : `Pay shown is below the lowest published ${f.visa} salary, so a visa is unlikely to be possible at this pay.`;
  }
  return "";
}

export const FEEDS = {
  greenhouse: { host: ["boards.greenhouse.io", "job-boards.greenhouse.io"], url: (s) => `https://boards-api.greenhouse.io/v1/boards/${s}/jobs`,
    rows: (d) => (d.jobs || []).map((j) => ({ title: j.title, place: j.location?.name, url: j.absolute_url, date: j.first_published })) },
  lever: { host: ["jobs.lever.co"], url: (s) => `https://api.lever.co/v0/postings/${s}?mode=json`,
    rows: (d) => (Array.isArray(d) ? d : []).map((j) => ({ title: j.text, place: j.categories?.location, url: j.hostedUrl, date: j.createdAt, pay: payOf(j.salaryRange?.currency, j.salaryRange?.interval, j.salaryRange?.max) })) },
  ashby: { host: ["jobs.ashbyhq.com"], url: (s) => `https://api.ashbyhq.com/posting-api/job-board/${s}?includeCompensation=true`,
    rows: (d) => (d.jobs || []).map((j) => { const c = (j.compensation?.summaryComponents || []).find((x) => x.compensationType === "Salary"); return { title: j.title, place: j.location, url: j.jobUrl, date: j.publishedAt, pay: payOf(c?.currencyCode, c?.interval, c?.maxValue) }; }) },
  workable: { host: ["apply.workable.com"], url: (s) => `https://apply.workable.com/api/v1/widget/accounts/${s}`,
    rows: (d) => (d.jobs || []).map((j) => ({ title: j.title, place: [j.city, j.country].filter(Boolean).join(", "), url: j.url, date: j.published_on })) },
};

export function boardFrom(address) {
  let u; try { u = new URL(address); } catch { return null; }
  if (u.protocol !== "https:") return null;
  const slug = u.pathname.split("/").filter(Boolean)[0];
  if (!slug || !/^[A-Za-z0-9_-]{2,60}$/.test(slug) || /^(embed|api|j)$/i.test(slug)) return null;
  const kind = Object.keys(FEEDS).find((k) => FEEDS[k].host.includes(u.hostname));
  return kind ? { kind, slug } : null;
}

const clean = (v) => [...new Set((Array.isArray(v) ? v : []).map((x) => String(x).replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60)).filter((x) => x.length > 1))].slice(0, MAX_LIST);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const day = (now) => new Date(now).toISOString().slice(0, 10);

// Takes one place under a limit in a single statement, so requests arriving together cannot all pass the same check.
const take = async (env, key, cap) => cap > 0 && !!(await env.DB.prepare("INSERT INTO sent (day, n) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1 WHERE n < ? RETURNING n").bind(key, cap).first());
const giveBack = (env, key) => env.DB.prepare("UPDATE sent SET n = n - 1 WHERE day = ?").bind(key).run();

// Takes a place under every limit (shared mail plan), or none. Emails that the public form can trigger have their own smaller
// limit, so made-up sign-ups can never use up the places kept for people already subscribed.
async function reserve(env, deps, fromForm = false, network = "") {
  const d = day(deps.now()), places = [[d, Number(env.DAILY_CAP || 60)]];
  if (fromForm) places.unshift([d + ":form", Number(env.FORM_CAP || 20)]);
  if (network) places.unshift([d + ":net:" + network, Number(env.NET_CAP || 3)]);
  const held = [];
  const release = async () => { for (const k of held) await giveBack(env, k); return false; };
  for (const [key, cap] of places) { if (!(await take(env, key, cap))) return release(); held.push(key); }
  return release;
}

async function deliver(env, deps, to, subject, html) {
  try {
    const r = await deps.fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, html }) });
    return r.ok;
  } catch { return false; }
}

// Sends one email unless the day's limit is used up; a failed send uses no place.
async function send(env, deps, to, subject, html) {
  const release = await reserve(env, deps);
  if (!release) return false;
  return (await deliver(env, deps, to, subject, html)) || release();
}

// A scrambled, one-day code for the sender's network, so one sender cannot use up the sign-up emails. The address itself is never stored.
const networkCode = async (env, ip, now) => (ip ? hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(day(now) + "|" + ip + "|" + env.RESEND_API_KEY))).slice(0, 24) : "");

const changed = (r) => (r.meta || r).changes; // rows a write touched (D1 puts it under meta)

const linkFor = (env, action, email, secret) => `${env.SITE}/api/${action}?e=${encodeURIComponent(email)}&t=${secret}`;
const footer = (env, email, secret) => `<hr><p style="font-size:12px;color:#555">You asked for these emails on ${esc(env.SITE)}. <a href="${linkFor(env, "delete", email, secret)}">Stop and delete my details</a>. <a href="${env.SITE}/privacy-policy">Privacy policy</a>.</p>`;

export async function subscribe(body, env, deps, ip = "") {
  const email = String(body.email || "").trim().toLowerCase();
  const titles = clean(body.titles), countries = clean(body.countries);
  const boards = String(body.company || "").split(/[\s,]+/).filter(Boolean).slice(0, 5).map(boardFrom);
  const news = body.news === true, general = JSON.parse(env.BOARDS || "[]");
  if (!/^[^\s@<>]{1,64}@[a-z0-9.-]+\.[a-z]{2,}$/.test(email) || email.length > 200) return json(400, { error: "Please enter a valid email address." });
  if (body.consent !== true) return json(400, { error: "Please tick the box so we may email you." });
  if (boards.includes(null)) return json(400, { error: "We can follow job pages on Greenhouse, Lever, Ashby and Workable only." });
  if (!boards.length && !news && !(titles.length && general.length)) return json(400, { error: "Add a company to follow, or tick rule changes." });
  const now = deps.now(), old = await env.DB.prepare("SELECT asked_at, confirmed, secret FROM subs WHERE email = ?").bind(email).first();
  const network = await networkCode(env, ip, now);
  const ok = json(200, { message: "Check your email and press the confirm button." });
  const busy = () => json(503, { error: "We cannot send email right now. Please try again tomorrow." });
  // The places are taken before anything depends on the address, so the answer and the limits used never show who is signed up.
  const release = await reserve(env, deps, true, network);
  if (!release) return busy();
  if (old && now - old.asked_at < DAY) return ok; // one confirmation a day per address, and the same answer either way
  // Someone else could type this address, so a running subscription is never changed by the form: its owner gets an email instead.
  if (old && old.confirmed) {
    await env.DB.prepare("UPDATE subs SET asked_at = ? WHERE email = ?").bind(now, email).run();
    if (await deliver(env, deps, email, "You already have job alerts", `<p>Someone, perhaps you, asked for alerts again. Nothing has changed. To choose new titles or companies, delete your details with the link below and sign up again.</p>${footer(env, email, old.secret)}`)) return ok;
    await release();
    return busy();
  }
  const secret = hex(crypto.getRandomValues(new Uint8Array(32)));
  // The row may have been confirmed since it was read above, so the write itself refuses to touch a running subscription.
  const saved = await env.DB.prepare("INSERT INTO subs (email,titles,countries,boards,news,secret,confirmed,asked_at,expires_at,sent_at,warned) VALUES (?,?,?,?,?,?,0,?,?,0,0) "
    + "ON CONFLICT(email) DO UPDATE SET titles=excluded.titles, countries=excluded.countries, boards=excluded.boards, news=excluded.news, secret=excluded.secret, confirmed=0, asked_at=excluded.asked_at, expires_at=excluded.expires_at, warned=0 WHERE subs.confirmed = 0")
    .bind(email, JSON.stringify(titles), JSON.stringify(countries), JSON.stringify(boards), news ? 1 : 0, secret, now, now + DAY * 2).run();
  if (!changed(saved)) { await release(); return ok; }
  const sent = await deliver(env, deps, email, "Confirm your Lanternhire job alerts",
    `<p>Press the button to start your weekly job alerts for 30 days.</p><p><a href="${linkFor(env, "confirm", email, secret)}">Confirm</a></p><p>If you did not ask for this, ignore this email. Your details are deleted after 2 days.</p>${footer(env, email, secret)}`);
  // Nothing went out: forget the sign-up, so trying again later really sends an email.
  if (!sent) { await release(); await env.DB.prepare("DELETE FROM subs WHERE email = ? AND secret = ? AND confirmed = 0").bind(email, secret).run(); }
  return sent ? ok : busy();
}

// Reads at most `max` bytes of a request body; null when it is larger.
async function readText(request, max) {
  if (Number(request.headers.get("content-length")) > max) return null;
  if (!request.body) return "";
  const reader = request.body.getReader(), decoder = new TextDecoder();
  let size = 0, text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > max) { await reader.cancel(); return null; }
    text += decoder.decode(value, { stream: true });
  }
}

const ACTIONS = { confirm: "Start my alerts", renew: "Keep them for 30 more days", delete: "Stop and delete my details" };
const page = (title, inner) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Lanternhire</title><body style="font:17px system-ui;max-width:32rem;margin:10vh auto;padding:0 20px"><h1>${title}</h1>${inner}`,
  { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'" } });

export async function act(action, url, method, env, deps) {
  const email = String(url.searchParams.get("e") || "").toLowerCase(), secret = String(url.searchParams.get("t") || "");
  const row = await env.DB.prepare("SELECT secret FROM subs WHERE email = ?").bind(email).first();
  const invalid = () => page("Link not valid", "<p>This link has expired, or your details are already deleted.</p>");
  if (!row || !secret || row.secret !== secret) return invalid();
  if (method !== "POST") return page(ACTIONS[action], `<form method="post"><button style="font-size:18px;padding:12px 24px">${ACTIONS[action]}</button></form>`);
  if (action === "delete") { await env.DB.prepare("DELETE FROM subs WHERE email = ? AND secret = ?").bind(email, secret).run(); return page("Deleted", "<p>Your details are deleted. No more emails.</p>"); }
  const until = deps.now() + TERM;
  // The secret is checked again in the write: a new sign-up may have replaced it since the read.
  if (!changed(await env.DB.prepare("UPDATE subs SET confirmed = 1, expires_at = ?, warned = 0 WHERE email = ? AND secret = ?").bind(until, email, secret).run())) return invalid();
  return page("Done", `<p>Your alerts run until ${day(until)}.</p>`);
}

const words = (s) => String(s || "").toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean);
export function matches(job, titles, countries) {
  const t = words(job.title);
  if (!titles.some((x) => words(x).every((w) => t.includes(w)))) return false;
  if (!countries.length) return true;
  const place = " " + words(job.place).join(" ") + " ";
  return countries.some((c) => place.includes(" " + words(c).join(" ") + " "));
}

async function readBoard(b, cache, deps) {
  const key = b.kind + "/" + b.slug;
  if (!(key in cache)) {
    cache[key] = [];
    try {
      const r = await deps.fetch(FEEDS[b.kind].url(encodeURIComponent(b.slug)), { redirect: "manual" });
      if (r.ok) cache[key] = FEEDS[b.kind].rows(await r.json()).filter((j) => j.title && /^https:\/\//.test(j.url || "")).map((j) => ({ ...j, company: b.slug, at: Date.parse(j.date) || Number(j.date) || 0 }));
    } catch { /* one broken board never stops the run */ }
  }
  return cache[key];
}

// Rule changes and official visa news from the website's own file: only items first seen since the last email, for the chosen countries.
export function newsFor(items, countries, since) {
  const ALIAS = { uk: "united kingdom", gb: "united kingdom", us: "united states", usa: "united states" };
  const want = countries.map((c) => { const k = c.toLowerCase(); return ALIAS[k] || k; });
  return (items || []).filter((i) => /^https:\/\//.test(i.url || "") && Date.parse(i.seen) + DAY > since && (!want.length || want.includes(String(i.country).toLowerCase()))).slice(0, 8);
}
async function readNews(env, deps) {
  try { const r = await deps.fetch(env.SITE + "/news.json"); return r.ok ? (await r.json()).items || [] : []; } catch { return []; }
}

// Daily: delete what has ended, warn before the end, and send each person at most one email a week.
export async function daily(env, deps) {
  const now = deps.now(), cache = {}, result = { sent: 0, warned: 0 };
  await env.DB.prepare("DELETE FROM subs WHERE expires_at < ?").bind(now).run();
  await env.DB.prepare("DELETE FROM sent WHERE day < ?").bind(day(now - 60 * DAY)).run();
  await env.DB.prepare("DELETE FROM sent WHERE day LIKE '%:net:%' AND day < ?").bind(day(now)).run();
  const soon = (await env.DB.prepare("SELECT * FROM subs WHERE confirmed = 1 AND warned = 0 AND expires_at < ? LIMIT 30").bind(now + 3 * DAY).all()).results;
  for (const s of soon) {
    if (await send(env, deps, s.email, "Still looking? Your job alerts end soon", `<p>Your alerts end on ${day(s.expires_at)}. Your details are deleted then.</p><p><a href="${linkFor(env, "renew", s.email, s.secret)}">Keep them for 30 more days</a></p>${footer(env, s.email, s.secret)}`)) {
      await env.DB.prepare("UPDATE subs SET warned = 1 WHERE email = ?").bind(s.email).run(); result.warned++;
    }
  }
  const due = (await env.DB.prepare("SELECT * FROM subs WHERE confirmed = 1 AND sent_at < ? ORDER BY sent_at LIMIT 30").bind(now - WEEK + DAY / 2).all()).results;
  const general = JSON.parse(env.BOARDS || "[]");
  let newsItems = null, floors = null;
  try { const r = await deps.fetch(env.SITE + "/visa-floor.json"); floors = r.ok ? (await r.json()).countries : []; } catch { floors = []; }
  for (const s of due) {
    const titles = JSON.parse(s.titles), countries = JSON.parse(s.countries), followed = JSON.parse(s.boards), found = [];
    const since = Math.max(s.sent_at, now - WEEK);
    for (const b of followed) found.push(...(await readBoard(b, cache, deps)).filter((j) => j.at > since && (!titles.length || matches(j, titles, countries))));
    if (titles.length) for (const b of general) found.push(...(await readBoard(b, cache, deps)).filter((j) => j.at > since && matches(j, titles, countries)));
    const jobs = [...new Map(found.map((j) => [j.url, j])).values()].sort((a, b) => b.at - a.at).slice(0, MAX_JOBS);
    const news = s.news ? newsFor(newsItems || (newsItems = await readNews(env, deps)), countries, since) : [];
    // Nothing new: no email, but the check is recorded, so these never hold up the people behind them in the queue.
    if (!jobs.length && !news.length) { await env.DB.prepare("UPDATE subs SET sent_at = ? WHERE email = ?").bind(now, s.email).run(); continue; }
    const list = jobs.map((j) => `<li><a href="${esc(j.url)}">${esc(j.title)}</a><br><span style="color:#555">${esc(j.company)} · ${esc(j.place || "place not stated")} · posted ${day(j.at)}</span>${payNote(j, floors) ? `<br><span style="color:#8a4b00">${esc(payNote(j, floors))}</span>` : ""}</li>`).join("");
    const told = news.length ? `<h2 style="font-size:17px">Visa rule news</h2><ul>${news.map((i) => `<li><a href="${esc(i.url)}">${esc(i.title)}</a><br><span style="color:#555">${esc(i.country)} · ${esc(i.status)} · ${esc(i.date)}</span></li>`).join("")}</ul><p style="color:#555">A change being announced does not always affect an application already made. Read the official page first.</p>` : "";
    if (await send(env, deps, s.email, jobs.length ? `${jobs.length} new ${jobs.length === 1 ? "job" : "jobs"} for you` : "Visa rule news for you",
      (!jobs.length ? told : `<p>Read from employers' own job pages. Open each one to see the details, and <a href="${env.SITE}/tools/">check the pay against the visa minimum</a>.</p><ul>${list}</ul><p style="color:#555">A listing is not a promise of a job or a visa.</p>${told}`) + footer(env, s.email, s.secret))) {
      await env.DB.prepare("UPDATE subs SET sent_at = ? WHERE email = ?").bind(now, s.email).run(); result.sent++;
    }
  }
  return result;
}

const real = { now: () => Date.now(), fetch: (...a) => fetch(...a) };
export async function handle(request, env, deps = real) {
  const url = new URL(request.url), action = url.pathname.replace(/^\/api\//, "");
  if (env.ALERTS !== "on") return json(503, { error: "Email alerts are not open yet." });
  if (action === "subscribe" && request.method === "POST") {
    if (request.headers.get("origin") !== env.SITE) return json(403, { error: "Not allowed." });
    if (env.LIMIT && !(await env.LIMIT.limit({ key: request.headers.get("cf-connecting-ip") || "x" })).success) return json(429, { error: "Too many tries. Please wait a minute." });
    const text = await readText(request, 8000);
    if (text === null) return json(413, { error: "That request is too large." });
    let body; try { body = JSON.parse(text); } catch { return json(400, { error: "Bad request." }); }
    return subscribe(body || {}, env, deps, request.headers.get("cf-connecting-ip") || "");
  }
  if (ACTIONS[action] && (request.method === "GET" || request.method === "POST")) return act(action, url, request.method, env, deps);
  return json(404, { error: "Not found." });
}
export default { fetch: (request, env) => handle(request, env), scheduled: (_e, env, ctx) => { if (env.ALERTS === "on") ctx.waitUntil(daily(env, real)); } };
