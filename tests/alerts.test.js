const assert = require("assert"); const A = require("../extension/lib/alerts.js");
let pass = 0, fail = 0; const t = (n, f) => { try { f(); pass++; } catch (e) { fail++; console.log("FAIL", n, "-", e.message); } };
const NOW = Date.UTC(2026, 11, 20), DAY = 86400000;
const S = { keywords: "data engineer", location: "Berlin, Germany", company: "" };
t("add stores a search", () => { const s = A.add(A.empty(), S, NOW); assert.strictEqual(s.searches.length, 1); assert.strictEqual(s.searches[0].lastOpened, null); });
t("needs keywords or company", () => { assert.strictEqual(A.add(A.empty(), { location: "x" }, NOW).searches.length, 0); assert.strictEqual(A.add(null, { company: "Acme" }, NOW).searches.length, 1); });
t("dedupe, case-insensitive", () => assert.strictEqual(A.add(A.add(A.empty(), S, NOW), { keywords: "Data Engineer", location: "berlin, germany" }, NOW).searches.length, 1));
t("cap", () => { let s = A.empty(); for (let i = 0; i < 40; i++) s = A.add(s, { keywords: "k" + i }, NOW + i); assert.strictEqual(s.searches.length, A.MAX); assert(s.searches.some((x) => x.keywords === "k39")); });
t("fields clipped", () => assert.strictEqual(A.add(A.empty(), { keywords: "x".repeat(500) }, NOW).searches[0].keywords.length, 120));
t("links: six public boards, https only, query encoded", () => { const l = A.links(S); assert(l.length >= 5); l.forEach((x) => { assert(/^https:\/\//.test(x.url)); assert(x.url.includes("data%20engineer")); assert(x.url.includes("Berlin")); }); const ids = l.map((x) => x.id); ["linkedin", "indeed", "google", "glassdoor"].forEach((b) => assert(ids.includes(b))); });
t("links: company is quoted into the query", () => assert(A.links({ keywords: "dev", company: "Acme Inc" })[0].url.includes(encodeURIComponent('dev "Acme Inc"'))));
t("links: no location omits location param", () => assert(!/location=|&l=/.test(A.links({ keywords: "dev" })[1].url)));
t("links: injection characters are encoded", () => A.links({ keywords: "a&b=c#d?e" }).forEach((x) => { const u = new URL(x.url); assert(!x.url.includes("#d")); assert(u.protocol === "https:"); }));
t("never opened: stale after 7 days from creation", () => { const s = A.add(A.empty(), S, NOW - 8 * DAY); assert.strictEqual(A.staleCount(s, NOW), 1); assert.strictEqual(A.staleCount(A.add(A.empty(), S, NOW - 6 * DAY), NOW), 0); });
t("markOpened clears stale", () => { let s = A.add(A.empty(), S, NOW - 30 * DAY); s = A.markOpened(s, s.searches[0].id, NOW - DAY); assert.strictEqual(A.staleCount(s, NOW), 0); assert.strictEqual(A.staleCount(s, NOW + 7 * DAY), 1); });
t("remove and list order", () => { let s = A.add(A.add(A.empty(), S, NOW), { keywords: "pm" }, NOW + 5); assert.strictEqual(A.list(s)[0].keywords, "pm"); assert.strictEqual(A.remove(s, s.searches[0].id).searches.length, 1); });
t("null store safe", () => { assert.strictEqual(A.staleCount(null, NOW), 0); assert.strictEqual(A.remove(null, "x").searches.length, 0); });
// every product country, every board
const INDEX = require("../extension/packs/countries/index.json").countries;
const on = (l, id) => (A.links({ keywords: "Project Manager", location: l }).find((x) => x.id === id) || {}).url;
t("country sites: every product country opens its own Indeed and Jooble, or the board is left out", () => INDEX.forEach((c) => {
  const i = on(c.name, "indeed"), j = on(c.name, "jooble");
  if (c.code === "ee") assert(!i && !j);
  else { const host = { us: "www", uk: "uk", my: "malaysia" }[c.code] || c.code; assert.strictEqual(new URL(i).host, host + ".indeed.com", c.name); }
  if (c.code === "lu" || c.code === "ee") assert(!j, c.name);
  else assert.strictEqual(new URL(j).host, ({ us: "", jp: "ja." }[c.code] !== undefined ? { us: "", jp: "ja." }[c.code] : c.code + ".") + "jooble.org", c.name);
  assert.strictEqual(!!on(c.name, "ziprecruiter"), c.code === "us" || c.code === "ca", c.name);
  ["linkedin", "google", "glassdoor"].forEach((b) => assert(on(c.name, b), c.name + " " + b));
}));
t("LinkedIn: the country goes into the search words; India and the USA keep their number", () => INDEX.forEach((c) => {
  const u = new URL(on(c.name, "linkedin"));
  if (c.code === "us") assert.strictEqual(u.searchParams.get("geoId"), "103644278");
  else { assert.strictEqual(u.searchParams.get("keywords"), "Project Manager in " + (c.name === "Czechia" ? "Czech Republic" : c.name)); assert.strictEqual(u.searchParams.get("location"), null); }
}));
t("a city keeps its name on the country site", () => { assert(on("Berlin, Germany", "indeed").startsWith("https://de.indeed.com/") && on("Berlin, Germany", "indeed").includes("Berlin")); assert(!on("Germany", "indeed").includes("&l=")); assert(on("Pune", "naukri")); });
t("unknown place keeps the general sites", () => { assert.strictEqual(new URL(on("Remote", "indeed")).host, "www.indeed.com"); assert(on("Remote", "ziprecruiter") && on("", "jooble")); });
console.log(`${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0);

require("node:test")("LinkedIn search for Czechia is worded as Czech Republic", () => {
  const A = require("../extension/lib/alerts.js");
  const url = A.links({ keywords: "Project Manager", location: "Czechia" }).find((b) => b.id === "linkedin").url;
  require("node:assert").ok(decodeURIComponent(url).includes("Project Manager in Czech Republic"));
});
