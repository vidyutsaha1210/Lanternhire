// Only hiring-system frames may be offered for filling. Look-alike hosts, other schemes and ad/chat frames must not match.
const fs = require("fs"); const src = fs.readFileSync(__dirname + "/../extension/popup.js", "utf8");
const m = src.match(/const ATS_FRAME = (\/.*\/i);/); if (!m) { console.log("FAIL ATS_FRAME not found"); process.exit(1); }
const re = eval(m[1]); let bad = 0; const t = (u, want) => { const got = re.test(u); if (got !== want) { bad++; console.log("FAIL " + u + " expected " + want); } };
["https://job-boards.greenhouse.io", "https://boards.greenhouse.io", "https://jobs.lever.co", "https://jobs.ashbyhq.com", "https://apply.workable.com", "https://jobs.smartrecruiters.com", "https://careers-x.icims.com", "https://acme.wd5.myworkdayjobs.com", "https://acme.bamboohr.com", "https://acme.recruitee.com"].forEach((u) => t(u, true));
["http://boards.greenhouse.io", "https://greenhouse.io.evil.com", "https://evilgreenhouse.io", "https://greenhouse.io@evil.com", "https://example.com", "https://www.googletagmanager.com", "https://js.stripe.com", "https://lever.co.attacker.net", "https://boards.greenhouse.io.example.com"].forEach((u) => t(u, false));
if (!bad) console.log("ok atsframe"); process.exit(bad ? 1 : 0);
