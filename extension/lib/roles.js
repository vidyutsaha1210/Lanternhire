// "Roles to try": turns the skills named in a resume into job titles to search. Runs on the device; no AI, no network.
// The table is our own, hand-written. It suggests searches; it does not say a person will be hired.
(function (root) {
  const S = {}; const sk = (id, label, re) => { S[id] = { label, re }; };
  sk("tws", "TWS", /\b(tws|iws|iwsz|opc|workload scheduler)\b/i); sk("ca7", "CA-7", /\bca[- ]?7\b/i); sk("autosys", "AutoSys", /\bautosys\b/i); sk("controlm", "Control-M", /\bcontrol[- ]?m\b/i);
  sk("cmod", "Content Manager OnDemand", /\b(cmod|ondemand|content manager on ?demand|ca view|ca deliver)\b/i); sk("mainframe", "mainframe", /\b(mainframe|z\/os|zos)\b/i); sk("zsys", "z/OS systems work", /\b(smp\/e|ipl|system programm(er|ing)|sysplex)\b/i); sk("appdev", "application development", /\b(cobol (developer|programm\w+|development)|mainframe developer|application developer|software (developer|engineer))\b/i);
  sk("cobol", "COBOL", /\bcobol\b/i); sk("java", "Java", /\bjava\b(?!script)/i); sk("python", "Python", /\bpython\b/i); sk("js", "JavaScript", /\b(javascript|typescript|react|node\.?js)\b/i); sk("sql", "SQL", /\bsql\b/i);
  sk("cloud", "cloud platforms", /\b(aws|azure|gcp|google cloud)\b/i); sk("devops", "DevOps tools", /\b(jenkins|ansible|terraform|kubernetes|docker|ci\/cd)\b/i); sk("linux", "Linux", /\b(linux|unix|aix)\b/i);
  sk("ops", "24×7 operations", /\b(24\s?[x×\/]\s?7|command cent(er|re)|production support|incident management|major incident)\b/i); sk("itil", "service management", /\b(itil|service management|sla)\b/i);
  sk("risk", "risk and controls", /\b(technology risk|operational risk|cyber|audit|controls|compliance|sox)\b/i); sk("vendor", "vendor management", /\b(vendors?|suppliers?)\b/i); sk("programme", "programme delivery", /\b(program(me)? (management|delivery|manager)|project (management|delivery|manager)|pmp|prince2|scrum master)\b/i);
  sk("product", "product ownership", /\b(product (owner|ownership|manager|management)|roadmap)\b/i); sk("people", "leading people", /\b(people management|team lead(er)?|led (a )?(global )?teams?|managed (a )?teams?|line manag\w+|direct reports|head of|director|vice president|manager)\b/i);
  sk("training", "training people", /\b(train(ed|ing|er)|mentor\w*|coach\w*|instructor|curriculum)\b/i);
  sk("accounts", "accounting", /\b(account(ing|ant|s payable|s receivable)|bookkeep\w+|general ledger|month[- ]end|reconciliation)\b/i); sk("finance", "financial analysis", /\b(financial (analysis|model\w*|planning|statements|reporting)|forecast\w*|fp&a)\b/i); sk("excel", "Excel", /\b(excel|spreadsheets?)\b/i); sk("bi", "dashboards", /\b(power ?bi|tableau|looker|dashboards?)\b/i);
  sk("sales", "sales", /\b(sales(?!force)|quota|sales pipeline|business development|account executive)\b/i); sk("crm", "CRM tools", /\b(salesforce|hubspot|crm)\b/i); sk("marketing", "marketing", /\b(marketing|seo|campaigns?|social media|content strategy)\b/i); sk("writing", "writing", /\b(copywrit\w+|editing|editor|content writ\w+|technical writ\w+)\b/i);
  sk("support", "customer support", /\b(customer (support|service|success)|help ?desk|call cent(er|re))\b/i); sk("hr", "HR work", /\b(recruit\w+|talent acquisition|human resources|onboarding|payroll)\b/i);
  sk("nursing", "nursing", /\b(nurs(e|ing)|patient care|ward|icu)\b/i); sk("teaching", "teaching", /\b(teach(er|ing)|classroom|lesson plan\w*|pupils|students)\b/i); sk("logistics", "logistics", /\b(logistics|warehouse|supply chain|inventory|procurement)\b/i); sk("hospitality", "hospitality", /\b(hotel|restaurant|barista|front of house|kitchen|hospitality)\b/i);

  sk("qa", "software testing", /\b(qa engineer|test cases?|selenium|regression testing|automated testing|quality assurance)\b/i); sk("network", "networking", /\b(cisco|routing|switching|network engineer|ccna|ccnp)\b/i);
  sk("security", "security work", /\b(siem|soc analyst|vulnerabilit(y|ies)|penetration test\w*|cyber ?security|firewalls?|cyber incident)\b/i); sk("dba", "database administration", /\b(database administrat\w+|dba)\b/i);
  sk("design", "design work", /\b(figma|wireframes?|ux|user research|photoshop|illustrator)\b/i); sk("civil", "civil engineering", /\b(civil engineer\w*|structural engineer\w*|site supervision)\b/i); sk("mech", "mechanical engineering", /\b(mechanical engineer\w*|solidworks)\b/i);
  sk("legal", "legal work", /\b(legal counsel|litigation|lawyer|solicitor|paralegal|contract drafting)\b/i); sk("admin", "office administration", /\b(administrative assistant|office assistant|diary management|data entry|secretary|receptionist)\b/i);
  sk("electrical", "electrical work", /\b(electrician|electrical installation|wiring)\b/i); sk("driving", "driving", /\b((delivery|truck|van|bus|taxi|forklift) driver|driving licen[cs]e)\b/i); sk("budget", "budgets", /\b(budget\w*|p&l|cost (control|management|optimi[sz]ation))\b/i);
  sk("bizops", "operations", /\boperations\b/i); sk("pharmacy", "pharmacy", /\b(pharmacist|pharmacy|dispensing)\b/i); sk("retail", "retail work", /\b(retail|shop assistant|store manager|stock shelves|cashier)\b/i); sk("coord", "coordination", /\b(project coordinator|coordinat(ed|ing|or) (projects?|schedules?|events?))\b/i);
  sk("analytics", "analytics", /\b(data analy\w+|analytics (manager|lead|team)|team of analysts|business intelligence)\b/i);
  const TECH = "mainframe zsys tws ca7 autosys controlm cmod cloud devops linux java python js network security dba".split(" ");

  // title, skills that count, how many are needed, familiar (same) or different title, needs leading people, gap to check.
  const R = [];
  const role = (title, any, min, kind, o) => R.push(Object.assign({ title, any: o && o.key ? [o.key] : any.split(" "), min, kind }, o || {}));
  role("Workload Automation Lead", "tws ca7 autosys controlm", 1, "same", { lead: true });
  role("Workload Scheduling Specialist", "tws ca7 autosys controlm", 1, "same", { notLead: true });
  role("Mainframe Operations Manager", "mainframe ops", 2, "same", { lead: true, must: "mainframe" });
  role("Mainframe Service Delivery Manager", "mainframe itil ops vendor", 3, "same", { lead: true, must: "mainframe" });
  role("Mainframe Systems Programmer", "mainframe zsys", 2, "same", { must: "zsys" });
  role("Mainframe Developer", "mainframe cobol appdev", 2, "same", { must: "appdev", gap: "cobol" });
  role("Content Management Specialist", "cmod", 1, "same");
  role("Technology Risk Manager", "risk mainframe ops people", 2, "other", { must: "risk", note: "Banks often hire operations people for this." });
  role("Production Operations Manager", "ops itil linux people", 2, "other", { lead: true, must: "ops" });
  role("IT Service Delivery Manager", "itil ops vendor people programme", 3, "other", { lead: true });
  role("Technical Program Manager", "programme product people devops mainframe", 2, "other", { must: "programme" });
  role("Vendor Manager", "vendor itil finance", 1, "other", { must: "vendor" });
  role("Technical Trainer", "training mainframe cloud linux devops", 2, "other", { must: "training" });
  role("Operations Architect", "ops mainframe itil devops linux", 3, "other");
  role("DevOps Engineer", "devops linux cloud python", 2, "same", { notLead: true, must: "devops", gap: "cloud" });
  role("Platform Engineering Manager", "devops linux cloud people", 2, "other", { lead: true, must: "devops", gap: "cloud" });
  role("Mainframe Modernisation Lead", "mainframe cloud devops java", 1, "other", { must: "mainframe", gap: "java" });
  role("Site Reliability Engineer", "linux devops cloud python ops", 3, "other", { notLead: true, gap: "python" });
  role("Software Engineer", "java python js sql", 2, "same", { notLead: true });
  role("Engineering Manager", "java python js cloud devops people", 3, "same", { lead: true });
  role("Data Analyst", "sql excel bi python", 2, "same", { notLead: true });
  role("Business Intelligence Developer", "bi sql", 2, "same", { notLead: true });
  role("Business Analyst", "sql excel product programme", 2, "other");
  role("Product Owner", "product programme people", 2, "same", { must: "product" });
  role("Project Manager", "programme people vendor finance", 1, "same", { must: "programme" });
  role("Accountant", "accounts excel finance", 2, "same", { must: "accounts" });
  role("Accounts Payable Specialist", "accounts excel", 1, "same", { must: "accounts", notLead: true });
  role("Financial Analyst", "finance excel sql bi accounts", 2, "other", { must: "finance" });
  role("Internal Auditor", "accounts risk", 2, "other", { must: "accounts", gap: "risk" });
  role("Account Executive", "sales crm", 1, "same", { must: "sales" });
  role("Customer Success Manager", "support sales crm training", 2, "other");
  role("Sales Operations Analyst", "sales crm excel bi", 2, "other", { must: "sales" });
  role("Marketing Specialist", "marketing writing crm bi", 1, "same", { must: "marketing" });
  role("Content Writer", "writing marketing", 1, "same", { must: "writing" });
  role("Customer Support Team Lead", "support people crm", 2, "same", { lead: true, must: "support" });
  role("Customer Support Specialist", "support crm", 1, "same", { notLead: true, must: "support" });
  role("Recruiter", "hr sales", 1, "same", { must: "hr" });
  role("HR Generalist", "hr excel people", 2, "same", { must: "hr" });
  role("Staff Nurse", "nursing", 1, "same", { notLead: true, must: "nursing" });
  role("Clinical Nurse Educator", "nursing training teaching", 2, "other", { must: "nursing", gap: "training" });
  role("Teacher", "teaching", 1, "same", { must: "teaching" });
  role("Warehouse Supervisor", "logistics", 1, "same", { lead: true, only: /\b(warehouse|loading dock|pickers|packers)\b/i });
  role("Communications Manager", "marketing writing", 1, "same", { lead: true, only: /\b(internal|corporate|external) communications\b|\bcommunications (manager|lead|officer|strategy)\b/i });
  role("Backend Developer", "python java js", 1, "same", { only: /\bback[- ]?end\b/i });
  role("Instructional Designer", "teaching training writing", 2, "other");
  role("Supply Chain Coordinator", "logistics excel vendor", 1, "same", { must: "logistics" });
  role("Operations Manager", "logistics hospitality support people ops", 2, "other", { lead: true });
  role("Restaurant or Hotel Supervisor", "hospitality people", 1, "same", { must: "hospitality" });

  // What to type into a job site, where the title itself finds too little or the wrong things.
  const SEARCH = {"Workload Automation Lead": "Workload Automation", "Workload Scheduling Specialist": "Workload Automation", "Mainframe Operations Manager": "Mainframe Operations", "Mainframe Service Delivery Manager": "Mainframe Delivery", "Content Management Specialist": "Content Manager OnDemand", "Platform Engineering Manager": "Platform Engineering", "Mainframe Modernisation Lead": "Mainframe Modernization"};
  // Broader senior roles: for people who have led, across one or several streams of work.
  const step = (title, any, min, o) => role(title, any, min, "step", Object.assign({ senior: true }, o));
  step("Head of Technology Operations", "ops itil mainframe linux network devops tws controlm", 3, { must: "ops", tech: true });
  step("Head of Infrastructure", "mainframe linux network cloud devops zsys dba", 2, { tech: true });
  step("Technology Delivery Director", "programme vendor itil product devops people budget", 3, { tech: true });
  step("Head of Technology Risk", "risk ops mainframe cloud linux security", 2, { must: "risk", tech: true });
  step("Engineering Director", "java python js cloud devops product", 2, { tech: true, mustAny: "java python js" });
  step("Head of Engineering", "java python js cloud devops product", 3, { tech: true, mustAny: "java python js" });
  step("Finance Director", "finance accounts budget risk", 2, { must: "finance" });
  step("Sales Director", "sales crm marketing", 1, { must: "sales" });
  step("Head of Marketing", "marketing writing budget", 1, { must: "marketing" });
  step("Head of HR", "hr budget", 1, { must: "hr" });
  step("Operations Director", "logistics hospitality support ops vendor budget", 2, { mustAny: "logistics hospitality support" });
  role("Infrastructure Architect", "mainframe zsys linux network cloud devops", 2, "step", { veteran: true, tech: true });

  role("Data and Analytics Manager", "analytics bi sql python excel", 2, "same", { lead: true, must: "analytics" });
  role("Finance Manager", "finance accounts budget", 2, "same", { lead: true, mustAny: "finance accounts" });
  role("Sales Manager", "sales crm", 1, "same", { lead: true, must: "sales" });
  role("Marketing Manager", "marketing writing", 1, "same", { lead: true, must: "marketing" });
  role("HR Manager", "hr", 1, "same", { lead: true, must: "hr" });
  role("Nurse Manager", "nursing", 1, "same", { lead: true, must: "nursing" });
  role("Academic Coordinator", "teaching training", 1, "same", { lead: true, must: "teaching" });
  role("Supply Chain Manager", "logistics", 1, "same", { lead: true, must: "logistics" });
  role("Customer Service Manager", "support crm", 1, "same", { lead: true, must: "support" });
  role("Restaurant or Hotel Manager", "hospitality", 1, "same", { lead: true, must: "hospitality" });
  role("QA Engineer", "qa sql devops", 1, "same", { notLead: true, must: "qa" });
  role("QA Lead", "qa devops", 1, "same", { lead: true, must: "qa", only: /\b(qa|quality assurance|tester|test (lead|manager|engineer|analyst|automation))\b/i });
  role("Network Engineer", "network linux security", 1, "same", { notLead: true, must: "network" });
  role("Cybersecurity Analyst", "security risk network", 1, "same", { notLead: true, must: "security" });
  role("Cybersecurity Manager", "security risk", 1, "same", { lead: true, must: "security" });
  role("Database Administrator", "dba sql linux", 1, "same", { must: "dba" });
  role("UX Designer", "design", 1, "same", { must: "design" });
  role("Civil Engineer", "civil", 1, "same", { must: "civil" });
  role("Mechanical Engineer", "mech", 1, "same", { must: "mech" });
  role("Legal Counsel", "legal", 1, "same", { must: "legal" });
  role("Administrative Assistant", "admin excel", 1, "same", { notLead: true, must: "admin" });
  role("Electrician", "electrical", 1, "same", { must: "electrical" });
  role("Driver", "driving", 1, "same", { must: "driving" });

  step("Operations Director", "bizops risk vendor people budget", 3, { must: "bizops", notTech: true });
  role("Operations Manager", "bizops risk vendor people", 2, "same", { lead: true, must: "bizops", notTech: true });
  role("Pharmacist", "pharmacy", 1, "same", { must: "pharmacy", only: /\bpharmacist\b/i });
  role("Retail Sales Assistant", "retail", 1, "same", { notLead: true, must: "retail" });
  role("Store Manager", "retail", 1, "same", { lead: true, must: "retail" });
  role("Project Coordinator", "coord", 1, "same", { notLead: true, must: "coord" });

  // Single-line trades and professions: the resume has to name the work itself.
  [
    ["Doctor", /\b(general practitioner|mbbs|physician|medical doctor)\b/i],
    ["Physiotherapist", /\b(physiotherap\w*)\b/i],
    ["Care Assistant", /\b(care assistant|care home|caregiver|personal care)\b/i],
    ["Social Worker", /\b(social worker|safeguarding)\b/i],
    ["Dentist", /(?<!\b(?:the|a|for|with) )\b(dentist)\b/i],
    ["Laboratory Technician", /\b(laboratory technician|lab technician|assays)\b/i],
    ["Research Scientist", /\b(research scientist|peer[- ]reviewed|postdoc\w*)\b/i],
    ["Data Scientist", /\b(data scientist|machine learning)\b/i],
    ["Procurement Specialist", /\b(procurement|purchasing|tenders)\b/i],
    ["Bank Teller", /\b(bank teller|branch counter|cash handling)\b/i],
    ["Credit Analyst", /\b(credit (analyst|risk))\b/i],
    ["Insurance Claims Handler", /\b(claims handler|insurance claims|underwrit\w+)\b/i],
    ["Real Estate Agent", /\b(estate agent|real estate|lettings)\b/i],
    ["Plumber", /\b(plumb(er|ing))\b/i],
    ["Welder", /\b(weld(er|ing))\b/i],
    ["Carpenter", /\b(carpent(er|ry)|joinery)\b/i],
    ["Vehicle Mechanic", /\b((vehicle|car|auto) mechanic|car servicing)\b/i],
    ["Security Guard", /\b(security (guard|officer)|cctv|patrols)\b/i],
    ["Cleaner", /\b(cleaner|cleaning|housekeeping)\b/i],
    ["Cook", /\b(line cook|food preparation|kitchen assistant|sous chef)\b/i],
    ["Translator", /\b(translat(or|ion)|interpret(er|ing))\b/i],
    ["Construction Manager", /\b(construction (project )?manage\w+|site manager)\b/i],
    ["Production Operator", /\b(production operator|assembly line|machine operator)\b/i],
    ["Warehouse Operative", /\b(warehouse (operative|associate|worker)|picking|forklift)\b/i],
    ["Cabin Crew", /\b(cabin crew|flight attendant)\b/i],
    ["Farm Worker", /\b(farm (worker|hand)|livestock)\b/i],
    ["Childcare Worker", /\b(childcare|early years|nursery practitioner)\b/i],
    ["Video Editor", /\b(video edit\w+|motion graphics)\b/i],
    ["Event Coordinator", /\b(event (coordinator|planning|manager))\b/i],
    ["Executive Assistant", /\b(executive assistant)\b/i],
  ].forEach(([title, re]) => { sk(title, title.toLowerCase(), re); role(title, title, 1, "same", { must: title, key: title }); });

  // Job families found missing by test resumes: again, the resume has to name the work.
  [
    ["Sales Negotiator", /(lettings|property viewings|estate agency|house sales)/i],
    ["Market Research Executive", /(market research|consumer research|focus groups|survey design|survey analysis)/i],
    ["3D Artist", /(3d (model\w*|art\w*)|blender|zbrush|maya|substance painter)/i],
    ["Game Artist", /(game (art\w*|asset\w*)|environment art\w*)/i],
    ["Wind Turbine Technician", /(wind turbines?|offshore wind|onshore wind)/i],
    ["Architectural Technologist", /(architectural technolog\w+|architectural technician|building regulations drawings|housing architect\w*)/i],
    ["BIM Coordinator", /(\bbim\b|revit)/i],
    ["Painter and Decorator", /(painting and decorating|decorator|spray(ing)? paint\w*|wallpaper\w*)/i],
    ["Garment Technologist", /(garment (tech\w+|fit\w*)|fit sessions|tech packs|sample machinist)/i],
    ["Delivery Driver", /(deliver(y|ies|ing) (driver|rider|parcels|orders|food)|courier|parcel rounds?)/i],
    ["Freight Forwarder", /(freight (forward\w*|booking\w*|documentation|agent)|shipping agent|customs (entries|declarations|clearance)|bills? of lading)/i],
    ["Transport Manager", /((bus|coach|haulage|fleet|depot|transport) (operator|operations|depot|manager|supervisor|scheduling))/i],
    ["Nanny", /(nanny|childmind\w+|babysit\w+|childcare)/i],
    ["Nursery Assistant", /(nursery|early years|childcare)/i],
    ["Deputy Headteacher", /(safeguarding lead|head of (year|department)|assistant head|deputy head|phase leader)/i],
    ["Police Officer", /(police|community support officer|detective|constable)/i],
    ["Drama Facilitator", /(drama (workshops?|facilitat\w+)|youth theatre)/i],
    ["Arts Workshop Leader", /((arts?|drama|music|dance) workshops?)/i],
    ["Livestock Manager", /(livestock|lambing|calving|herd|flock)/i],
    ["Stockperson", /(livestock|lambing|calving|herd|flock)/i],
    ["Biostatistician", /(biostatisti\w+|statistical programm\w+|clinical trials? statisti\w+|\bsas\b.{0,40}clinical)/i],
    ["Dietitian", /(dietiti?an|dietetic|nutrition(al)? (support|assessment|plans?))/i],
    ["Legal Secretary", /(legal secretar\w+|law firm|solicitors?'? (office|firm)|court bundles)/i],
    ["Records Assistant", /(archiv\w+|records management|cataloguing)/i],
    ["Radiographer", /(radiograph(er|y))/i],
    ["Paramedic", /(paramedic|ambulance)/i],
    ["Optician", /(optician|optical|dispensing spectacles)/i],
    ["Veterinary Nurse", /(veterinary nurs\w+|vet nurs\w+|veterinary practice)/i],
    ["Firefighter", /(firefight\w+|fire service|fire and rescue)/i],
    ["Librarian", /(librar(y|ian))/i],
    ["Social Media Executive", /(social media (executive|manager|assistant|content|accounts?)|community manager)/i],
    ["Florist", /(florist|floristry|bouquets)/i],
    ["Hairdresser", /(hairdress\w+|hair salon|colouring and cutting)/i],
    ["Beauty Therapist", /(beauty therap\w+|facials|waxing|manicures?)/i],
    ["Personal Trainer", /(personal train\w+|fitness instruct\w+|gym instruct\w+)/i],
    ["Zookeeper", /(zoo\w*|animal keeper)/i],
    ["Dog Groomer", /(dog groom\w+|pet groom\w+|grooming salon)/i],
    ["Refuse Collector", /(refuse|bin (round|lorry)|waste collection|kerbside|recycling (round|centre|operative))/i],
    ["Recycling Operative", /(recycling|refuse)/i],
    ["Roofer", /(roof(ing|er)|slates?|slating)/i],
    ["Locksmith", /(locksmith\w*|lock (picking|fitting)|rekey\w*)/i],
    ["Telecoms Engineer", /(telecom\w*|fibre splic\w+|broadband install\w+)/i],
    ["Air Traffic Controller", /(air traffic control\w*)/i],
    ["Deckhand", /(deckhand|trawler|fishing (vessel|boat)|seafar\w+)/i],
    ["Postal Worker", /(mailroom|postal|mail sorting|sorting office|letter delivery)/i],
    ["Customs Broker", /(customs (declarations?|broker\w*|entries|clearance))/i],
    ["Fishmonger", /(fishmonger|fish counter|filleting fish)/i],
    ["Operating Department Practitioner", /(operating (theatre|department)|theatre support|anaesthetic practitioner|scrub practitioner)/i],
    ["Cardiac Physiologist", /(\becg\b|cardiac physiolog\w+|cardiograph\w+)/i],
    ["SEN Coordinator", /(\bsen(co|d)?\b|special educational needs)/i],
    ["Actor", /(\bactor|acting|stage productions|voice[- ]?over)/i],
    ["Conservator", /(conservator|conservation of (paintings|objects|textiles|artworks))/i],
    ["News Reporter", /(journalis\w+|news (reporter|editor|stories)|student newspaper)/i],
    ["Injection Moulding Setter", /(injection mould\w+)/i],
    ["Geologist", /(geolog\w+|borehole|core logging)/i],
    ["Meteorologist", /(meteorolog\w+|weather forecast\w*)/i],
    ["Accounts Assistant", /(bookkeep\w+|purchase ledger|sales ledger|accounts assistant)/i],
    ["Conveyancer", /(conveyanc\w+)/i],
    ["Court Clerk", /(court (usher|clerk|room support)|courtroom)/i],
    ["Auctioneer", /(auction\w*|saleroom)/i],
    ["Funeral Director", /(funeral\w*)/i],
    ["Learning Technologist", /(learning technolog\w+|e-?learning|\bmoodle\b|\blms\b)/i],
    ["Procurement Assistant", /(purchase orders?|procurement|purchasing)/i],
    ["Wall and Floor Tiler", /(tiling|tiler|grout\w*)/i],
  ].forEach(([title, re]) => { const key = "w:" + title; sk(key, title.toLowerCase(), re); role(title, title, 1, "same", { key }); });

  const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
  // A whole field of work (nursing, accounting, HR...) needs more than a passing word in a long resume.
  const FIELD = new Set("security analytics accounts finance sales marketing writing support hr nursing teaching logistics hospitality legal driving electrical".split(" "));
  // Words that name someone else's job, or a product, must not make the person a manager or give them a skill.
  const clean = (text) => String(text || "").slice(0, 400000)
    .replace(/\b(report(ed|s|ing)? to|supported|assisted)\b[^.\n]*/gi, " ").replace(/\bserv(ed|ing) (guests|customers|clients|visitors)\b[^.\n]*/gi, " ").replace(/\bcontent manager on ?demand\b/gi, "cmod");
  function found(text) {
    const t = clean(tidy(text)), need = Math.min(4, 1 + Math.floor(t.split(/\s+/).length / 500));
    return Object.keys(S).filter((k) => (FIELD.has(k) || k.startsWith("w:") ? (t.match(new RegExp(S[k].re.source, "gi")) || []).length >= need : S[k].re.test(t)));
  }
  // How senior the resume reads: has the person led, at what level, and for how long.
  function level(text, now) {
    const t = clean(text).replace(/\b(product|account|relationship|case|package|task|credential|password|queue|resource) managers?\b/gi, " ");
    const exec = /\b(director|head of|vice president|vp|chief \w+ officer)\b/i.test(t);
    const lead = exec || /\b(manager|team lead(er)?|charge nurse|head chef|supervisor|line manag\w+|staff of \d+|(i )?(run|running|head up) the|direct reports|(led|managed|leading|managing) (a |the )?(\w+ ){0,3}(team|teams)( of)?)\b/i.test(t);
    const year = now || new Date().getFullYear(); let first = year, m, years = 0;
    const span = /\b((?:19|20)\d{2})\s*(?:-|–|—|to)\s*(?:[a-z]{3,9}\.?\s+)?(?:(?:19|20)\d{2}|present|current|now|today)/gi;
    while ((m = span.exec(t))) first = Math.min(first, +m[1]);
    const said = /\b(\d{1,2})\+?\s*years/gi; while ((m = said.exec(t))) years = Math.max(years, +m[1]);
    years = Math.max(years, Math.min(45, year - first));
    return { lead, senior: exec || (lead && years >= 8), years };
  }
  // The job titles the person has already held: a safety net for any kind of work, including work the table does not know.
  const NOUN = /\b(manager|engineer|developer|analyst|consultant|specialist|officer|assistant|associate|coordinator|administrator|director|lead|leader|head|supervisor|technician|nurse|teacher|lecturer|tutor|instructor|trainer|designer|architect|scientist|researcher|accountant|auditor|advisor|adviser|agent|representative|executive|clerk|operator|operative|driver|chef|cook|baker|butcher|waiter|waitress|bartender|barista|receptionist|cleaner|guard|warden|mechanic|electrician|plumber|welder|carpenter|joiner|painter|roofer|bricklayer|fitter|installer|machinist|labou?rer|worker|carer|caregiver|therapist|physiotherapist|pharmacist|dentist|doctor|physician|surgeon|midwife|paramedic|radiographer|optometrist|veterinarian|psychologist|counsell?or|lawyer|solicitor|paralegal|recruiter|planner|buyer|controller|inspector|surveyor|estimator|writer|editor|journalist|photographer|videographer|producer|animator|illustrator|stylist|barber|beautician|coach|librarian|curator|firefighter|steward|porter|gardener|farmer|translator|interpreter|broker|underwriter|actuary|economist|statistician|intern|apprentice|trainee|programmer|tester|strategist|merchandiser|cashier|handler|packer|picker|dispatcher|pilot|attendant|host|owner|founder|president|groundsperson|groundskeeper|salesperson|chairperson|foreman|keeper|ranger|clerical|sister|matron)\b/i;
  const HEADING = /^(work |professional )?(experience|employment|history|summary|profile)$/i;
  // Job titles from the O*NET database (lib/jobtitles.js): recognises titles our own word list does not.
  const J = typeof module !== "undefined" && module.exports ? require("./jobtitles.js") : root.JC_jobtitles;
  // Occupations named by a two or three word job title anywhere in the resume. Single words are left out: "model" is rarely a job.
  // Everyday titles that the database files under a different job.
  const AMBIGUOUS = new Set(["communications officer", "forklift operator"]);
  function named(text) {
    const out = new Map(); if (!J) return out;
    String(text).toLowerCase().replace(/[^a-z0-9 \n-]+/g, "\n").split("\n").forEach((line) => {
      const w = line.split(/\s+/).filter(Boolean);
      for (let k = 3; k >= 2; k--) for (let i = 0; i + k <= w.length; i++) { const g = w.slice(i, i + k).join(" "), name = J.occupation(g); if (name && !AMBIGUOUS.has(g) && !out.has(name)) out.set(name, g); }
    });
    return out;
  }
  const DATES = /(?:\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+|\b\d{1,2}[\/.])?\b(?:19|20)\d{2}\s*(?:-|–|—|\bto\b)\s*(?:(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+|\d{1,2}[\/.])?(?:19|20)\d{2}|present|current|now|today)/i;
  const tidy = (t) => String(t || "").replace(/\r/g, "").replace(/(\S)  (?=\S)/g, "$1 ");
  const SHORT = /^(it|hr|qa|ui|ux|bi|cnc|hgv|sql|sap|ecg|bim|seo|ii|iii)$/i;
  const calm = (t) => (/[a-z]/.test(t) ? t : t.toLowerCase().replace(/[a-z]+/g, (w) => (SHORT.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))));
  function ownTitles(text) {
    const flat = tidy(text).length / (tidy(text).split("\n").length) > 160;
    const lines = tidy(text).split(/\n|(?<=[a-z]{3}\.)\s+/).flatMap((l) => (l.length > 160 ? l.replace(new RegExp(DATES.source, "gi"), "\n$&\n").split(/\n|[•▪●]/) : l)).map((x) => x.trim()).filter(Boolean), out = [];
    // Text that arrives as one long line: the title is the run of capitalised words next to the date.
    const near = (chunk, last) => { const all = chunk.match(/(?:[A-Z][A-Za-z+#\/&-]*\s+){0,3}[A-Z][A-Za-z+#\/&-]*/g) || [], hit = all.filter((x) => NOUN.test(x.split(/\s+/).pop()) && !HEADING.test(x)); return hit.length ? (last ? hit[hit.length - 1] : hit[0]).replace(/^.*\b(?:EXPERIENCE|Experience|Employment|History)\s+/, "").replace(/^(?:Summary|Profile|SUMMARY|PROFILE)\s+/, "") : ""; };
    const pick = (line) => line.replace(DATES, " | ").split(/\s*(?:\||,|;|:|\(|\)|•|·|\t|\s[-–—]\s|\bat\b|\bfor\b|\s{2,})\s*/)
      .map((x) => x.replace(/^[^A-Za-z]+|[^A-Za-z+#)]+$/g, "")).find((x) => x && x.length <= 50 && !/^same\b/i.test(x) && !/\b(experience|employment|history)\b/i.test(x) && x.split(/\s+/).length <= 5 && /^[A-Z]/.test(x) && (NOUN.test(x.split(/\s+/).slice(-2).join(" ")) || (J && x.includes(" ") && J.has(x))));
    lines.forEach((line, i) => {
      if (!DATES.test(line)) return;
      const title = pick(line) || (i > 0 && lines[i - 1].length <= 60 && pick(lines[i - 1])) || (i + 1 < lines.length && lines[i + 1].length <= 60 && pick(lines[i + 1]))
        || (flat && i > 0 && near(lines[i - 1].slice(-60), true)) || (flat && i + 1 < lines.length && near(lines[i + 1].slice(0, 50), false));
      const years = (line.match(DATES)[0].match(/(?:19|20)\d{2}/g) || []).map(Number), now = /present|current|now|today/i.test(line.match(DATES)[0]);
      if (title) out.push({ title: calm(title), from: years[0], to: now ? 9999 : years[years.length - 1], now: /present|current|now|today/i.test(line.match(DATES)[0]), end: Math.max(...(line.match(DATES)[0].match(/(?:19|20)\d{2}/g) || []).map(Number)) });
    });
    const year = new Date().getFullYear(), span = {};
    out.forEach((x) => { const k = x.title.toLowerCase(); span[k] = Math.max(span[k] || 0, Math.min(x.to, year) - x.from); });
    const titles = out.sort((a, b) => b.now - a.now || b.end - a.end).map((x) => x.title).filter((t, i, a) => a.findIndex((y) => y.toLowerCase() === t.toLowerCase()) === i);
    titles.span = span; // years held, by title
    return titles;
  }
  function suggest(raw, opts) {
    const text = tidy(raw);
    const has = new Set(found(text)), me = level(text, opts && opts.now);
    const out = [];
    R.forEach((r) => {
      if ((r.lead && !me.lead) || (r.notLead && me.lead) || (r.senior && !me.senior) || (r.veteran && me.years < 10)) return;
      if (r.must && !has.has(r.must)) return;
      if (r.only && !r.only.test(text)) return;
      if (r.mustAny && !r.mustAny.split(" ").some((k) => has.has(k))) return;
      if ((r.tech && !TECH.some((k) => has.has(k))) || (r.notTech && TECH.some((k) => has.has(k)))) return;
      const hit = r.any.filter((k) => has.has(k)); if (hit.length < r.min) return;
      const gap = r.gap && !has.has(r.gap) ? S[r.gap].label : "";
      const tier = gap ? "stretch" : r.kind === "same" ? "first" : r.kind === "step" ? "step" : "also";
      const shown = hit.filter((k) => k !== "people").slice(0, 4).map((k) => S[k].label);
      const why = "Your resume mentions " + list(shown.length ? shown : ["leading people"]) + (r.senior ? ", and reads as " + (me.years >= 8 ? me.years + " years with leadership." : "senior leadership.") : ".") + (r.note ? " " + r.note : "");
      const check = gap ? "Your resume does not mention " + gap + ". Read the ad for it." : r.senior && !has.has("budget") ? "Broader roles often ask for budget ownership. Add it to your resume if you have it." : "";
      out.push({ title: r.title, search: SEARCH[r.title] || r.title, tier, why, check, score: hit.reduce((a, k) => a + (/^(tws|ca7|autosys|controlm|cmod)$/.test(k) ? 2 : 1), r.must ? 1 : 0) });
    });
    const BOSS = /\b(senior|lead|leader|head|chief|principal|director|manager|supervisor|president|owner|founder|charge)\b/i;
    const RANK = /^((assistant |senior )?vice president|president|director|manager|senior manager|associate|senior associate|analyst|consultant|officer|assistant|owner|founder|intern|apprentice|trainee)$/i;
    const latestHeld = ownTitles(text)[0] || "";
    let own = ownTitles(text).map((t) => t.replace(/^(trainee|apprentice)\s+|\s+(trainee|apprentice)$/i, "").replace(/^(.*?)\s*\bintern(ship)?$/i, (x, w) => (!w ? x : /^engineering$/i.test(w) ? "Graduate Engineer" : NOUN.test(w) ? "Graduate " + w : w + " Assistant")).replace(/Graduate Engineer$/i, "Graduate Engineer")).filter((t) => !RANK.test(t) && !/\bintern\b/i.test(t));
    if (/\b(manager|director|head|chief|president)\b/i.test(latestHeld)) own = own.filter((t) => /\b(manager|director|head|chief)\b/i.test(t)); // a leader is not pointed back to the job they were promoted from
    own = own.slice(0, 2);
    // New to the work: a fresh degree or a course into a new field has no job title yet.
    const extra = (title, why) => { if (!out.some((r) => r.title === title)) out.unshift({ title, search: title, tier: "first", why, check: "", score: 50 }); };
    const degree = /\b(electronics|electrical|mechanical|civil|chemical|biomedical|aerospace|software) (engineering )?graduate\b/i.exec(text);
    if (degree) extra("Graduate " + degree[1][0].toUpperCase() + degree[1].slice(1).toLowerCase() + " Engineer", "Your resume says you are a graduate in this subject.");
    if (/\b(bootcamp|retraining|career[- ]chang\w*)\b/i.test(text) && ["js", "python", "java"].some((k) => has.has(k))) { extra("Junior Software Developer", "Your resume shows a move into software."); if (has.has("js")) extra("Junior Web Developer", "Your resume shows a move into web work."); }
    own.reverse().forEach((t) => {
      const same = out.findIndex((r) => r.title.toLowerCase() === t.toLowerCase()); if (same >= 0) out.splice(same, 1);
      out.unshift({ title: t, search: SEARCH[t] || t, tier: "first", why: "You have held this title.", check: "", score: 99 });
    });
    const latest = own[own.length - 1];
    const held = latest && ownTitles(text).span[latest.toLowerCase()];
    if (held >= 4 && !/\b(senior|lead|leader|head|chief|principal|director|manager|supervisor|president|owner|founder)\b/i.test(latest)) out.push({ title: "Senior " + latest, search: "Senior " + latest, tier: "step", why: "You have held this title for " + held + " years.", check: "", score: 98 });
    [...named(clean(text))].slice(0, 2).forEach(([name, said]) => {
      if (!out.some((r) => r.title.toLowerCase() === name.toLowerCase())) out.push({ title: name, search: name, tier: "also", why: "Your resume mentions " + said + ".", check: "", score: 1 });
    });
    const order = { first: 0, step: 1, also: 2, stretch: 3 };
    return out.filter((r, i) => out.findIndex((x) => x.title === r.title) === i).sort((a, b) => order[a.tier] - order[b.tier] || b.score - a.score);
  }
  const api = { suggest, found, level, ownTitles };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.JC_roles = api;
})(typeof self !== "undefined" ? self : this);
