// The email-alert service: consent, double opt-in, expiry, deletion, weekly send, limits. Uses an in-memory database and a fake network.
const assert = require("assert"), fs = require("fs"), path = require("path");
const { DatabaseSync } = require("node:sqlite");
const DAY = 86400000;
function d1() {
  const db = new DatabaseSync(":memory:"); db.exec(fs.readFileSync(path.join(__dirname, "../worker/schema.sql"), "utf8"));
  return { raw: db, prepare: (sql) => { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, run: async () => s.run(...a), first: async () => s.get(...a) || null, all: async () => ({ results: s.all(...a) }) }; return o; } };
}
(async () => {
  const W = await import("../worker/index.js");
  let now = Date.parse("2027-01-10T00:00:00Z"); const mails = []; let jobs = [];
  const deps = { now: () => now, fetch: async (url, o) => url.includes("resend") ? (mails.push(JSON.parse(o.body)), { ok: true }) : { ok: true, json: async () => jobs } };
  const env = { DB: d1(), ALERTS: "on", SITE: "https://getlanternhire.com", MAIL_FROM: "x@y.z", RESEND_API_KEY: "k", DAILY_CAP: "50" };
  const post = async (body, origin = env.SITE) => W.handle(new Request(env.SITE + "/api/subscribe", { method: "POST", headers: { origin }, body: JSON.stringify(body) }), env, deps);
  const good = { email: "A@b.co", company: "https://jobs.lever.co/acme", titles: [], countries: [], consent: true };
  assert.strictEqual((await post(good, "https://evil.example")).status, 403);
  assert.strictEqual((await post({ ...good, consent: false })).status, 400);
  assert.strictEqual((await post({ ...good, company: "https://169.254.169.254/x" })).status, 400);
  assert.strictEqual((await post({ ...good, email: "nope" })).status, 400);
  assert.strictEqual((await W.handle(new Request(env.SITE + "/api/subscribe", { method: "POST" }), { ...env, ALERTS: "off" }, deps)).status, 503);
  assert.strictEqual((await post(good)).status, 200); assert.strictEqual(mails.length, 1);
  await post(good); assert.strictEqual(mails.length, 1, "only one confirmation a day per address");
  const link = new URL(mails[0].html.match(/href="([^"]*\/api\/confirm[^"]*)"/)[1]);
  const row = () => env.DB.raw.prepare("SELECT * FROM subs").get();
  await W.handle(new Request(link), env, deps); assert.strictEqual(row().confirmed, 0, "opening the link alone does nothing");
  await W.handle(new Request(new URL(link.href.replace(/t=.*/, "t=wrong")), { method: "POST" }), env, deps); assert.strictEqual(row().confirmed, 0);
  await W.handle(new Request(link, { method: "POST" }), env, deps); assert.strictEqual(row().confirmed, 1);
  now += 2 * DAY; await post({ ...good, company: "https://jobs.lever.co/other" });
  assert(row().confirmed === 1 && row().boards.includes("acme"), "the form cannot change a running subscription"); now -= 2 * DAY;
  jobs = [{ text: "Data <Analyst>", categories: { location: "Berlin" }, hostedUrl: "https://jobs.lever.co/acme/1", createdAt: now - DAY }, { text: "Old role", hostedUrl: "https://jobs.lever.co/acme/2", createdAt: now - 30 * DAY }, { text: "Bad", hostedUrl: "javascript:alert(1)", createdAt: now }];
  assert.strictEqual((await W.daily(env, deps)).sent, 1);
  const mail = mails[mails.length - 1];
  assert(mail.html.includes("Data &lt;Analyst&gt;") && !mail.html.includes("Old role") && !mail.html.includes("javascript:"));
  assert(mail.html.includes("/api/delete"), "every email has a delete link");
  now += DAY; assert.strictEqual((await W.daily(env, deps)).sent, 0, "at most one a week");
  now += 27 * DAY; assert.strictEqual((await W.daily(env, deps)).warned, 1);
  now += 5 * DAY; await W.daily(env, deps); assert.strictEqual(row(), undefined, "deleted when the 30 days end");
  assert(W.matches({ title: "Senior Data Analyst", place: "London, United Kingdom" }, ["data analyst"], ["United Kingdom"]));
  assert(!W.matches({ title: "Data Engineer", place: "Berlin" }, ["data analyst"], []));
  env.DAILY_CAP = "0"; assert.strictEqual((await post({ ...good, email: "c@d.co" })).status, 503);
  // limits hold when many sign up at once, and the form cannot use the places kept for subscribers
  const env2 = { ...env, DB: d1(), DAILY_CAP: "5", FORM_CAP: "3" }, before = mails.length;
  const signup = (n) => W.handle(new Request(env.SITE + "/api/subscribe", { method: "POST", headers: { origin: env.SITE }, body: JSON.stringify({ ...good, email: `u${n}@d.co` }) }), env2, deps);
  const codes = (await Promise.all([...Array(10).keys()].map(signup))).map((r) => r.status);
  assert.strictEqual(mails.length - before, 3, "sign-up emails stop at FORM_CAP");
  assert.strictEqual(codes.filter((c) => c === 200).length, 3);
  assert.strictEqual(env2.DB.raw.prepare("SELECT n FROM sent WHERE day NOT LIKE '%:form'").get().n, 3, "two places stay free for subscribers");
  const failing = { ...deps, fetch: async () => { throw new Error("down"); } }, env3 = { ...env, DB: d1() };
  await W.handle(new Request(env.SITE + "/api/subscribe", { method: "POST", headers: { origin: env.SITE }, body: JSON.stringify(good) }), env3, failing);
  assert(env3.DB.raw.prepare("SELECT n FROM sent").all().every((r) => r.n === 0), "a failed send uses no place");
  // one network gets only a few sign-up emails a day; its address is never stored; the codes go the next day
  const env4 = { ...env, DB: d1(), DAILY_CAP: "60", FORM_CAP: "20" }, start = mails.length;
  const from = (ip, n) => W.handle(new Request(env.SITE + "/api/subscribe", { method: "POST", headers: { origin: env.SITE, "cf-connecting-ip": ip }, body: JSON.stringify({ ...good, email: `n${n}@d.co` }) }), env4, deps);
  const one = [];
  for (let n = 0; n < 6; n++) one.push((await from("203.0.113.7", n)).status);
  assert.deepStrictEqual(one, [200, 200, 200, 503, 503, 503]);
  assert.strictEqual(mails.length - start, 3);
  assert.strictEqual((await from("198.51.100.9", 50)).status, 200, "another network still gets through");
  assert(!JSON.stringify(env4.DB.raw.prepare("SELECT * FROM sent").all()).includes("203.0.113.7"));
  assert.strictEqual(env4.DB.raw.prepare("SELECT COUNT(*) c FROM subs").get().c, 4, "a sign-up that got no email is not kept");
  // a very large body is refused without being read to the end
  assert.strictEqual((await post({ ...good, pad: "x".repeat(20000) })).status, 413);
  // once a network is at its limit, a signed-up address answers exactly like a new one
  assert.strictEqual((await from("203.0.113.7", 0)).status, 503, "recently asked address");
  // asking again for an address uses the same places as a new one
  const env5 = { ...env, DB: d1(), DAILY_CAP: "60", FORM_CAP: "20" };
  const again = async (n) => (await W.handle(new Request(env.SITE + "/api/subscribe", { method: "POST", headers: { origin: env.SITE, "cf-connecting-ip": "192.0.2.1" }, body: JSON.stringify({ ...good, email: `r${n}@d.co` }) }), env5, deps)).status;
  assert.deepStrictEqual([await again(1), await again(1), await again(1), await again(2)], [200, 200, 200, 503]);
  // subscribers with nothing new do not hold up the queue
  const env6 = { ...env, DB: d1(), DAILY_CAP: "60" };
  const add = env6.DB.raw.prepare("INSERT INTO subs (email,titles,countries,boards,news,secret,confirmed,asked_at,expires_at,sent_at,warned) VALUES (?,'[]','[]',?,0,'s',1,0,?,?,0)");
  for (let n = 0; n < 30; n++) add.run(`e${n}@d.co`, JSON.stringify([{ kind: "greenhouse", slug: "none" }]), now + 20 * DAY, 0);
  add.run("z@d.co", JSON.stringify([{ kind: "lever", slug: "acme" }]), now + 20 * DAY, 1);
  jobs = [{ text: "Analyst", hostedUrl: "https://jobs.lever.co/acme/9", createdAt: now - 1000 }];
  const only = { now: () => now, fetch: async (url, o) => (url.includes("greenhouse") ? { ok: false } : deps.fetch(url, o)) };
  assert.strictEqual((await W.daily(env6, only)).sent, 0);
  assert.strictEqual((await W.daily(env6, only)).sent, 1, "the next run reaches the next person");
  now += 2 * DAY; await W.daily(env4, deps);
  assert.strictEqual(env4.DB.raw.prepare("SELECT COUNT(*) c FROM sent WHERE day LIKE '%:net:%'").get().c, 0);
  // a confirmation that lands between the sign-up's read and its write is never overwritten
  const env7 = { ...env, DB: d1(), DAILY_CAP: "60", FORM_CAP: "20" };
  const ask = (b) => W.handle(new Request(env.SITE + "/api/subscribe", { method: "POST", headers: { origin: env.SITE }, body: JSON.stringify(b) }), env7, deps);
  await ask(good); now += 2 * DAY;
  const real = env7.DB.prepare;
  env7.DB.prepare = (sql) => { if (sql.startsWith("INSERT INTO subs")) env7.DB.raw.exec("UPDATE subs SET confirmed = 1"); return real(sql); };
  const sentBefore = mails.length;
  assert.strictEqual((await ask({ ...good, company: "https://jobs.lever.co/other" })).status, 200);
  assert(env7.DB.raw.prepare("SELECT boards FROM subs").get().boards.includes("acme"), "preferences unchanged");
  assert.strictEqual(mails.length, sentBefore, "no email with a key that was never saved");
  // a key replaced between the link check and the confirm confirms nothing
  env7.DB.prepare = real; env7.DB.raw.exec("UPDATE subs SET confirmed = 0");
  const key = env7.DB.raw.prepare("SELECT secret FROM subs").get().secret;
  env7.DB.prepare = (sql) => { if (sql.startsWith("UPDATE subs SET confirmed = 1")) env7.DB.raw.exec("UPDATE subs SET secret = 'new'"); return real(sql); };
  await W.handle(new Request(`${env.SITE}/api/confirm?e=a%40b.co&t=${key}`, { method: "POST" }), env7, deps);
  assert.strictEqual(env7.DB.raw.prepare("SELECT confirmed FROM subs").get().confirmed, 0);
  console.log("OK alerts worker");
})().catch((e) => { console.log("FAIL", e.message); process.exit(1); });

(async () => { // rule news: only new items for the chosen countries
  const W = await import("../worker/index.js");
  const at = Date.parse("2027-01-10");
  const items = [{ country: "United Kingdom", url: "https://www.gov.uk/a", seen: "2027-01-09" }, { country: "Poland", url: "https://eli.gov.pl/a", seen: "2027-01-09" }, { country: "United Kingdom", url: "https://www.gov.uk/old", seen: "2026-12-01" }, { country: "United Kingdom", url: "javascript:x", seen: "2027-01-09" }];
  assert.deepStrictEqual(W.newsFor(items, ["UK"], at - 7 * DAY).map((i) => i.url), ["https://www.gov.uk/a"]);
  console.log("OK alerts news");
})().catch((e) => { console.log("FAIL", e.message); process.exit(1); });
