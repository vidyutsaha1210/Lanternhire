// 1.8: the resume reader (extension/lib/profile.js). Dummy people only.
const P = require("../extension/lib/profile.js");
let ok = 0, n = 0; const t = (name, cond, d) => { n++; if (cond) ok++; console.log((cond ? "PASS " : "FAIL ") + name + (!cond && d !== undefined ? " - " + JSON.stringify(d) : "")); };

const A = P.parse(`ASHA RAO
Berlin, Germany | +49 151 2345 6789 | asha.rao@example.com | linkedin.com/in/asharao | asharao.dev

SUMMARY
Data analyst.

EXPERIENCE
Senior Analyst, Northwind Ltd
Mar 2022 - Present
• Built dashboards for finance
Analyst | Contoso GmbH | Jun 2019 – Feb 2022
• Wrote SQL
Intern at Fabrikam
2018 - 2019

EDUCATION
MSc Data Science, TU Berlin University 2017 – 2019
BSc Statistics
Delhi University, 2014 - 2017

SKILLS
SQL, Python, Tableau

LANGUAGES
English (fluent), German (B2)`);
t("A name from capitals", A.name === "Asha Rao", A.name);
t("A contact", A.email === "asha.rao@example.com" && A.phone === "+49 151 2345 6789" && A.linkedin === "https://linkedin.com/in/asharao" && A.portfolio === "https://asharao.dev/", A);
t("A city and country", A.city === "Berlin" && A.country === "Germany", [A.city, A.country]);
t("A three jobs", A.jobs.length === 3 && A.jobs[0].title === "Senior Analyst" && A.jobs[0].company === "Northwind Ltd" && A.jobs[0].current && A.jobs[0].end === "Present", A.jobs);
t("A job on one line with bars", A.jobs[1].title === "Analyst" && A.jobs[1].company === "Contoso GmbH" && A.jobs[1].start === "Jun 2019" && A.jobs[1].end === "Feb 2022", A.jobs[1]);
t("A 'Intern at Fabrikam'", A.jobs[2].title === "Intern" && A.jobs[2].company === "Fabrikam" && A.jobs[2].start === "2018", A.jobs[2]);
t("A two schools, none doubled", A.schools.length === 2 && A.schools[0].school === "TU Berlin University" && A.schools[1].school === "Delhi University" && A.schools[1].degree === "BSc Statistics" && A.schools[1].start === "2014", A.schools);
t("A skills and languages", A.skills.join() === "SQL,Python,Tableau" && A.languages.join() === "English,German", [A.skills, A.languages]);
t("A not reviewed yet", A.reviewed === false);

const B = P.parse(`John Smith
London, United Kingdom
john.smith@example.org | 07700 900123 | github.com/jsmith

Work Experience
Northwind Ltd
Software Engineer
January 2021 - Present
Worked on backend services.
Contoso
Support Engineer
2018 - 2020

Education
University of Leeds
BSc Computer Science, 2014 - 2017`);
t("B company above title", B.jobs.length === 2 && B.jobs[0].title === "Software Engineer" && B.jobs[0].company === "Northwind Ltd" && B.jobs[1].company === "Contoso", B.jobs);
t("B github and UK number", B.github === "https://github.com/jsmith" && B.phone === "07700 900123", [B.github, B.phone]);
t("B school above degree", B.schools.length === 1 && B.schools[0].school === "University of Leeds" && B.schools[0].degree === "BSc Computer Science", B.schools);

const C = P.parse(`Maria Gonzalez
maria@example.com
Employment History
Project Manager - Fabrikam Inc. (2019 - 2023)
Coordinator, Adventure Works, 2016 – 2019
Academic Background
Bachelor of Arts, Universidad de Salamanca, 2012-2016`);
t("C date in brackets", C.jobs.length === 2 && C.jobs[0].title === "Project Manager" && C.jobs[0].company === "Fabrikam Inc." && C.jobs[0].start === "2019" && C.jobs[0].end === "2023", C.jobs);
t("C second job", C.jobs[1].title === "Coordinator" && C.jobs[1].company === "Adventure Works", C.jobs[1]);
t("C degree with school", C.schools.length === 1 && /Bachelor/.test(C.schools[0].degree) && /Salamanca/.test(C.schools[0].school), C.schools);

const D = P.parse(`Li Wei
li.wei@example.com
Experience
Acme Corp
2020 - 2022`);
t("D a job with no title is flagged for the person to fix", D.jobs.length === 1 && D.jobs[0].flag === true && D.jobs[0].company === "Acme Corp" && D.jobs[0].title === "", D.jobs);

const E = P.parse("just some text with no structure at all, no dates and nothing useful");
t("E nothing found, nothing invented", E.name === "" && E.email === "" && E.jobs.length === 0 && E.schools.length === 0 && E.skills.length >= 0, E);
t("E empty input", P.parse("").jobs.length === 0 && P.parse(null).name === "" && P.parse(undefined).email === "");

const F = P.parse("Name Surname\nCall me 2019 - 2020 or 1234 or 20192020\nx@y.zz\nExperience\nManager at Corp 2019-2020");
t("F year range is not read as a phone number", F.phone === "", F.phone);
t("F bad addresses are dropped", P.clean({ email: "not an email", linkedin: "javascript:alert(1)", github: "ftp://x.y", portfolio: "evil" }).email === "" && P.clean({ linkedin: "javascript:alert(1)" }).linkedin === "" && P.clean({ github: "ftp://x.y/z" }).github === "");

const G = P.clean({ name: "x".repeat(500), jobs: new Array(30).fill({ title: "Eng", company: "Co" }), schools: new Array(30).fill({ degree: "BSc", school: "Univ" }), skills: new Array(200).fill("sql"), reviewed: 1 });
t("G everything is capped", G.name.length === 120 && G.jobs.length === 8 && G.schools.length === 6 && G.skills.length === 40 && G.reviewed === true, [G.name.length, G.jobs.length, G.schools.length, G.skills.length]);
t("G control characters removed", P.clean({ name: "A\u0000B\u0007C" }).name === "ABC");

const t0 = Date.now(); P.parse("Experience\n" + "a".repeat(50000) + "\n" + "2019 - ".repeat(5000) + "\n" + ("-".repeat(80) + "\n").repeat(500)); P.parse("Name\n" + "1 ".repeat(20000)); P.parse("Education\n" + "University ".repeat(5000) + "\n" + "Experience\n" + ", ".repeat(20000));
t("H long hostile text is read quickly", Date.now() - t0 < 1500, Date.now() - t0);

const I = P.parse("Education\nHigh School Diploma\nSt. Mary's School, 2010");
t("I a school with a single year", I.schools.length === 1 && I.schools[0].end === "2010", I.schools);

const J = P.parse("Experience\nSenior Analyst, Northwind Ltd\n03/2022 - Present\nAnalyst | Contoso GmbH | 06.2019 - 02.2022\nIntern, Fabrikam\n2018-07 – 2018-12\nDeveloper, Acme\n7/2015 - 8/2016");
t("J numeric dates (03/2022, 06.2019, 2018-07, 7/2015) are read", J.jobs.length === 4 && J.jobs[0].start === "Mar 2022" && J.jobs[0].current === true && J.jobs[1].start === "Jun 2019" && J.jobs[1].end === "Feb 2022" && J.jobs[2].start === "Jul 2018" && J.jobs[3].end === "Aug 2016", J.jobs);
const K = P.parse("Experience\nAnalyst at Zed AG, Zurich\n01.03.2019 – 31.12.2021");
t("K day.month.year dates keep month and year", K.jobs.length === 1 && K.jobs[0].start === "Mar 2019" && K.jobs[0].end === "Dec 2021", K.jobs);
const L = P.parse("Education\nBSc Physics, Uni Wien 2012-2015\nMSc Informatics\nPolitechnika Warszawska 2015 – 2017");
t("L schools written in other languages and short forms", L.schools.length === 2 && L.schools[0].school === "Uni Wien" && L.schools[1].school === "Politechnika Warszawska", L.schools);
const M2 = P.parse("Experience\nDev, Foo\n2019-2021");
t("M plain year ranges still work", M2.jobs.length === 1 && M2.jobs[0].start === "2019" && M2.jobs[0].end === "2021", M2.jobs);
const N2 = P.parse("Jane Doe\n+49 151 2345 6789 | jane@example.com\nExperience\nDev, Foo\n2019-2021");
t("N phone numbers are not turned into dates", N2.phone === "+49 151 2345 6789", N2.phone);

const Q1 = P.parse("Priya Nair\npriya@example.com\nWORK EXPERIENCE\nSoftware Engineer\nGlobex Corporation, Pune, India\nJan 2021 – Present\n• Built APIs\nJunior Developer\nInitech\nJul 2018 – Dec 2020\nEDUCATION\nB.Tech Computer Science\nPune University\n2014 – 2018");
t("O title, then Company City Country, then dates", Q1.jobs.length === 2 && Q1.jobs[0].title === "Software Engineer" && Q1.jobs[0].company === "Globex Corporation" && Q1.jobs[1].company === "Initech", Q1.jobs);
const Q2 = P.parse("Tom Berg\nPROFESSIONAL EXPERIENCE\nAcme Corp — Product Manager (2020 – 2024)\nBeta LLC — Associate PM (2017 – 2020)\nEDUCATION\nMBA, INSEAD, 2016");
t("P Company - Title (dates), and a school without a usual keyword", Q2.jobs.length === 2 && Q2.jobs[0].title === "Product Manager" && Q2.schools[0].school === "INSEAD" && Q2.schools[0].degree === "MBA", [Q2.jobs, Q2.schools]);
const Q3 = P.parse("Li Wei\nExperience\nSiemens AG   2019 - 2023\nSenior Engineer\nBosch GmbH   2015 - 2019\nEngineer");
t("Q company and dates first, title below", Q3.jobs.length === 2 && Q3.jobs[0].title === "Senior Engineer" && Q3.jobs[1].title === "Engineer", Q3.jobs);
const Q4 = P.parse("A B\nExperience\nSenior Engineer\nSiemens AG   2019 - 2023\nEngineer\nBosch GmbH   2015 - 2019");
t("R title above company still works", Q4.jobs[0].title === "Senior Engineer" && Q4.jobs[1].company === "Bosch GmbH", Q4.jobs);
const Q5 = P.parse("Max Mustermann\nBerufserfahrung\nProjektleiter, SAP SE, Walldorf\n03/2018 – heute\nEntwickler, Zalando SE\n2014 – 2018\nAusbildung\nMSc Informatik, TU Berlin, 2012 – 2014");
t("S German headings and 'heute'", Q5.jobs.length === 2 && Q5.jobs[0].current === true && Q5.jobs[0].company === "SAP SE" && Q5.schools[0].school === "TU Berlin", [Q5.jobs, Q5.schools]);
console.log(ok + " of " + n); process.exit(ok === n ? 0 : 1);
