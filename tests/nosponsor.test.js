const n = require("../extension/lib/nosponsor.js"); let ok = 0, bad = 0;
const t = (name, d, st) => { const r = n.check({ description: d }).status; if (r === st) ok++; else { bad++; console.log("FAIL", name, r); } };
t("no1", "We are unable to provide visa sponsorship.", "no"); t("no2", "No sponsorship available for this role.", "no"); t("no3", "Company does not sponsor work visas.", "no");
t("no4", "Applicants must work without sponsorship now or in the future", "no"); t("no5", "Sponsorship is not available.", "no");
t("yes1", "Visa sponsorship is available for the right candidate.", "yes"); t("yes2", "We can sponsor work visas.", "yes");
t("auth1", "You must be legally authorized to work in the US.", "auth"); t("auth2", "Right to work in the UK is required: right to work in the UK", "auth");
t("none1", "Great team, free lunch, sponsor of local football club.", "none"); t("none2", "", "none"); t("none3", "We sponsor community events.", "none");
t("order", "Must be authorized to work. We do not provide sponsorship.", "no");
console.log(ok + " passed, " + bad + " failed"); process.exit(bad ? 1 : 0);
