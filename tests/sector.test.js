// Resume tailoring must find sensible gaps for non-tech jobs too (nursing, accounting, teaching, trades, hospitality).
const assert = require("assert");
const T = require("../extension/lib/tailor.js");
let pass = 0, fail = 0;
function t(name, fn) { try { fn(); pass++; } catch (e) { fail++; console.log("FAIL", name, e.message); } }
const missing = (r, j, title) => T.analyze(r, j, { title }).missing.map((x) => x.term);
const present = (r, j, title) => T.analyze(r, j, { title }).present.map((x) => x.term);
t("nurse gaps", () => { const m = missing("Registered nurse, acute ward, wound care.", "Registered Nurse. Requirements: BLS and ACLS, Epic charting, IV therapy, triage, infection control.", "Registered Nurse"); ["life support", "health records", "iv therapy", "triage", "infection control"].forEach((x) => assert(m.includes(x), x)); });
t("accountant gaps and matches", () => { const j = "Senior Accountant. Requirements: CPA or ACCA, accounts receivable, payroll, Xero, audit support."; const m = missing("Accountant, month-end close, Xero.", j, "Senior Accountant"); assert(m.includes("accounts receivable") && m.includes("payroll") && m.includes("accounting qualification")); assert(present("Accountant, month-end close, Xero.", j, "Senior Accountant").includes("accounting software")); });
t("teacher gaps", () => { const m = missing("Primary teacher, lesson planning.", "Maths Teacher. Requirements: QTS, safeguarding, SEN support, curriculum planning, differentiation.", "Maths Teacher"); ["teaching qualification", "safeguarding", "special needs", "curriculum", "differentiation"].forEach((x) => assert(m.includes(x), x)); });
t("electrician gaps", () => { const m = missing("Electrician, wiring.", "Electrician. Requirements: NVQ Level 3, inspection and testing, health and safety.", "Electrician"); ["trade card", "inspection and testing", "health and safety"].forEach((x) => assert(m.includes(x), x)); });
t("chef gaps", () => { const m = missing("Line cook.", "Sous Chef. Requirements: HACCP, allergen management, stock control, menu costing.", "Sous Chef"); ["food safety", "allergens", "stock control", "menu costing"].forEach((x) => assert(m.includes(x), x)); });
t("no false match on the verb send", () => { assert(!missing("x", "Please send your CV to apply. Teacher role.", "Teacher").includes("special needs")); });
t("every new skill has a known learning category", () => { Object.keys(T.SKILLS).forEach((k) => assert(T.learningFor(k), k)); });
console.log("sector: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
