// CareerOS — domain data. Pure data, no logic.
// Built for every student, not one branch: 24 paths across engineering,
// commerce, arts, law, health, design, education, sales and public policy.

export const CIRCLES = {
  love:  { id: "love",  label: "What you LOVE",        short: "Love",       color: "#E9C46A" },
  good:  { id: "good",  label: "What you are GOOD AT", short: "Good at",    color: "#A8D86B" },
  needs: { id: "needs", label: "What the WORLD NEEDS", short: "World needs",color: "#F08A7E" },
  paid:  { id: "paid",  label: "What you can be PAID FOR", short: "Paid for", color: "#6FE3C8" }
};

// Four dead-zones from the Ikigai map, used as honest diagnostics.
export const ZONES = {
  passion:   { label: "Passion",    note: "Satisfaction, but a feeling of uselessness.",       pair: ["love", "good"] },
  mission:   { label: "Mission",    note: "Delight and fullness, but no wealth.",               pair: ["love", "needs"] },
  profession:{ label: "Profession", note: "Comfortable, but a feeling of emptiness.",           pair: ["good", "paid"] },
  vocation:  { label: "Vocation",   note: "Excitement and complacency, but a sense of uncertainty.", pair: ["needs", "paid"] }
};

export const TAGS = [
  // LOVE
  { id: "l_patterns", circle: "love", label: "Finding patterns in messy information", roles: { data_analyst: 3, business_analyst: 3, finance_analyst: 2, research_scientist: 2, product_manager: 2, ai_engineer: 2, digital_marketer: 1, security_analyst: 1, public_policy: 1 } },
  { id: "l_build",    circle: "love", label: "Building things people can use",        roles: { fullstack: 3, mechanical_engineer: 2, civil_engineer: 2, electrical_engineer: 2, product_manager: 1, ux_designer: 1 } },
  { id: "l_explain",  circle: "love", label: "Explaining hard ideas simply",          roles: { teacher: 3, content_writer: 3, data_analyst: 2, ux_designer: 1, ai_engineer: 1, hr_specialist: 1, public_policy: 1 } },
  { id: "l_aesthetic",circle: "love", label: "Making things look and feel right",     roles: { ux_designer: 3, graphic_designer: 4, content_writer: 1, fullstack: 1 } },
  { id: "l_systems",  circle: "love", label: "Tuning systems until they're reliable", roles: { cloud_devops: 3, security_analyst: 2, operations_manager: 2, civil_engineer: 1, electrical_engineer: 1, fullstack: 1 } },
  { id: "l_break",    circle: "love", label: "Taking things apart to see how they work", roles: { security_analyst: 3, mechanical_engineer: 2, electrical_engineer: 1, cloud_devops: 1 } },
  { id: "l_people",   circle: "love", label: "Working with people, not spreadsheets", roles: { hr_specialist: 4, teacher: 3, sales_executive: 3, hospitality_manager: 3, healthcare_admin: 2, public_policy: 2, product_manager: 1 } },
  { id: "l_text",     circle: "love", label: "Reading and writing for hours",         roles: { content_writer: 4, lawyer: 3, public_policy: 2, research_scientist: 2, digital_marketer: 1, teacher: 1 } },
  { id: "l_organise", circle: "love", label: "Organising events, people and plans",   roles: { operations_manager: 3, hospitality_manager: 3, hr_specialist: 2, business_analyst: 2, product_manager: 2, civil_engineer: 1 } },
  { id: "l_craft",    circle: "love", label: "Working with your hands and machines",  roles: { mechanical_engineer: 3, civil_engineer: 3, electrical_engineer: 3, graphic_designer: 2, healthcare_admin: 1 } },

  // GOOD AT
  { id: "g_math",   circle: "good", label: "Math and logic",              roles: { ai_engineer: 3, data_analyst: 2, finance_analyst: 2, research_scientist: 2, electrical_engineer: 2, mechanical_engineer: 2, civil_engineer: 1, security_analyst: 1 } },
  { id: "g_code",   circle: "good", label: "Writing code that works",     roles: { fullstack: 3, ai_engineer: 2, cloud_devops: 2, data_analyst: 1, research_scientist: 1, security_analyst: 1 } },
  { id: "g_design", circle: "good", label: "Visual taste",                roles: { ux_designer: 3, graphic_designer: 4, fullstack: 1, content_writer: 1 } },
  { id: "g_comm",   circle: "good", label: "Presenting and persuading",   roles: { sales_executive: 3, hr_specialist: 3, teacher: 3, lawyer: 3, hospitality_manager: 3, product_manager: 2, business_analyst: 2, data_analyst: 2, ux_designer: 2, public_policy: 2 } },
  { id: "g_detail", circle: "good", label: "Noticing what is off",        roles: { security_analyst: 3, finance_analyst: 3, healthcare_admin: 3, lawyer: 2, data_analyst: 2, ux_designer: 1, mechanical_engineer: 1 } },
  { id: "g_speed",  circle: "good", label: "Shipping fast under pressure",roles: { fullstack: 2, sales_executive: 2, digital_marketer: 2, hospitality_manager: 2, cloud_devops: 1, operations_manager: 1 } },
  { id: "g_write",  circle: "good", label: "Writing clearly and precisely", roles: { content_writer: 4, lawyer: 3, public_policy: 3, research_scientist: 3, digital_marketer: 2, teacher: 1 } },
  { id: "g_empathy",circle: "good", label: "Listening and reading people", roles: { healthcare_admin: 4, teacher: 3, hr_specialist: 3, hospitality_manager: 3, sales_executive: 1 } },
  { id: "g_organise",circle: "good", label: "Keeping ten things moving at once", roles: { operations_manager: 4, hospitality_manager: 3, hr_specialist: 2, civil_engineer: 2, business_analyst: 2, product_manager: 2 } },

  // WORLD NEEDS
  { id: "n_access",  circle: "needs", label: "Guidance for people who have none", roles: { teacher: 3, ux_designer: 2, data_analyst: 2, public_policy: 2, fullstack: 1, hr_specialist: 1, product_manager: 1 } },
  { id: "n_fraud",   circle: "needs", label: "Stopping fraud and exploitation",   roles: { security_analyst: 3, lawyer: 2, finance_analyst: 1, data_analyst: 1 } },
  { id: "n_health",  circle: "needs", label: "Healthcare that reaches everyone",  roles: { healthcare_admin: 4, research_scientist: 2, ai_engineer: 1, data_analyst: 1 } },
  { id: "n_climate", circle: "needs", label: "Cleaner energy and safer cities",   roles: { civil_engineer: 2, mechanical_engineer: 2, electrical_engineer: 2, cloud_devops: 1, ai_engineer: 1, public_policy: 1 } },
  { id: "n_lang",    circle: "needs", label: "Breaking language and access barriers", roles: { content_writer: 2, teacher: 2, ai_engineer: 2, ux_designer: 2, public_policy: 1, graphic_designer: 1 } },
  { id: "n_smallbiz",circle: "needs", label: "Small businesses that survive",     roles: { business_analyst: 2, fullstack: 2, data_analyst: 2, digital_marketer: 2, sales_executive: 1, finance_analyst: 1, operations_manager: 1, hospitality_manager: 1 } },
  { id: "n_education",circle: "needs", label: "Education that actually lands",    roles: { teacher: 4, content_writer: 2, public_policy: 2, research_scientist: 1 } },
  { id: "n_justice", circle: "needs", label: "Justice for people without power",  roles: { lawyer: 4, public_policy: 3, hr_specialist: 1 } },

  // PAID FOR
  { id: "p_analytics", circle: "paid", label: "Data & business analyst roles", roles: { data_analyst: 3, business_analyst: 2, ai_engineer: 1, finance_analyst: 1, product_manager: 1, digital_marketer: 1 } },
  { id: "p_web",       circle: "paid", label: "Web and product engineering",   roles: { fullstack: 4, ux_designer: 1, digital_marketer: 1 } },
  { id: "p_ai",        circle: "paid", label: "AI / ML roles",                 roles: { ai_engineer: 4, data_analyst: 1 } },
  { id: "p_design",    circle: "paid", label: "Design roles",                  roles: { ux_designer: 4, graphic_designer: 3, content_writer: 1 } },
  { id: "p_infra",     circle: "paid", label: "Cloud and platform roles",      roles: { cloud_devops: 4, security_analyst: 1 } },
  { id: "p_sec",       circle: "paid", label: "Security roles",                roles: { security_analyst: 4, cloud_devops: 1 } },
  { id: "p_marketing", circle: "paid", label: "Marketing and brand roles",     roles: { digital_marketer: 4, content_writer: 2, graphic_designer: 2, sales_executive: 1 } },
  { id: "p_content",   circle: "paid", label: "Content, copy and publishing",  roles: { content_writer: 4, digital_marketer: 2, graphic_designer: 1, teacher: 1 } },
  { id: "p_finance",   circle: "paid", label: "Finance, audit and banking",    roles: { finance_analyst: 4, business_analyst: 2, operations_manager: 1, sales_executive: 1 } },
  { id: "p_people",    circle: "paid", label: "HR and people roles",           roles: { hr_specialist: 4, teacher: 2, operations_manager: 1 } },
  { id: "p_sales",     circle: "paid", label: "Sales and business development",roles: { sales_executive: 4, digital_marketer: 1, business_analyst: 1, hospitality_manager: 1 } },
  { id: "p_education", circle: "paid", label: "Teaching and edtech roles",     roles: { teacher: 4, research_scientist: 1, content_writer: 1 } },
  { id: "p_legal",     circle: "paid", label: "Law, policy and compliance",    roles: { lawyer: 4, public_policy: 2, hr_specialist: 1, finance_analyst: 1 } },
  { id: "p_healthcare",circle: "paid", label: "Healthcare and hospital roles", roles: { healthcare_admin: 4, research_scientist: 1, ai_engineer: 1 } },
  { id: "p_engineering",circle: "paid", label: "Core engineering roles",       roles: { mechanical_engineer: 4, civil_engineer: 3, electrical_engineer: 4 } },
  { id: "p_operations",circle: "paid", label: "Operations and supply chain",   roles: { operations_manager: 4, hospitality_manager: 3, civil_engineer: 1 } },
  { id: "p_research",  circle: "paid", label: "Research and academia",         roles: { research_scientist: 4, ai_engineer: 1, public_policy: 1 } },
  { id: "p_government",circle: "paid", label: "Government and public sector",  roles: { public_policy: 4, lawyer: 1, teacher: 1 } },
  { id: "p_hospitality",circle: "paid", label: "Hospitality and tourism",      roles: { hospitality_manager: 4, sales_executive: 1, operations_manager: 1 } }
];

export const SKILLS = {
  // data & engineering
  sql: { name: "SQL", res: "Mode SQL tutorial + 30 query drills", hrs: 14 },
  python: { name: "Python", res: "Python for Everybody + 12 scripts", hrs: 20 },
  excel: { name: "Excel / Sheets", res: "Pivot tables + 2 clean datasets", hrs: 6 },
  statistics: { name: "Statistics", res: "StatQuest: inference & regression", hrs: 12 },
  dataviz: { name: "Data Visualisation", res: "Build 3 charts in Power BI / Plotly", hrs: 10 },
  storytelling: { name: "Data Storytelling", res: "Write a 1-page insight memo", hrs: 4 },
  js: { name: "JavaScript", res: "Eloquent JS + 20 DOM katas", hrs: 18 },
  react: { name: "React", res: "Official tutorial + 2 components", hrs: 16 },
  node: { name: "Node / APIs", res: "Build a REST API with 4 routes", hrs: 12 },
  css: { name: "CSS & Layout", res: "Grid + flexbox, 1 responsive clone", hrs: 8 },
  git: { name: "Git & GitHub", res: "Branch, PR, resolve a conflict", hrs: 4 },
  api: { name: "API Integration", res: "Consume 2 public APIs", hrs: 6 },
  ml: { name: "Machine Learning", res: "scikit-learn: 3 models, 1 notebook", hrs: 22 },
  deeplearning: { name: "Deep Learning", res: "PyTorch: train a small CNN", hrs: 24 },
  math: { name: "Linear Algebra & Probability", res: "3Blue1Brown + problem sets", hrs: 18 },
  cloud: { name: "Cloud (AWS/GCP)", res: "Deploy 1 app to a free tier", hrs: 14 },
  docker: { name: "Docker", res: "Containerise one project", hrs: 6 },
  linux: { name: "Linux & Shell", res: "OverTheWire Bandit 0-15", hrs: 8 },
  networking: { name: "Networking", res: "TCP/IP fundamentals + Wireshark lab", hrs: 10 },
  security: { name: "AppSec Fundamentals", res: "OWASP Top 10 + 1 CTF", hrs: 14 },
  kali: { name: "Offensive Tooling", res: "TryHackMe: 2 beginner rooms", hrs: 10 },
  figma: { name: "Figma", res: "Auto-layout + 1 full flow", hrs: 10 },
  uxresearch: { name: "User Research", res: "5 interviews + synthesis board", hrs: 8 },
  prototyping: { name: "Prototyping", res: "Clickable prototype, 2 screens", hrs: 8 },

  // marketing, writing, business
  seo: { name: "SEO & Search", res: "Keyword map + 1 optimised page", hrs: 8 },
  content: { name: "Content Writing", res: "Publish 5 posts on one theme", hrs: 10 },
  copywriting: { name: "Copywriting", res: "Rewrite 10 headlines + 1 landing page", hrs: 8 },
  social: { name: "Social Media", res: "Run one account for 30 days", hrs: 6 },
  ads: { name: "Paid Ads", res: "₹500 test campaign with a report", hrs: 8 },
  marketing_analytics: { name: "Marketing Analytics", res: "GA4 setup + funnel report", hrs: 8 },
  writing: { name: "Long-form Writing", res: "3 essays, 1200 words each", hrs: 10 },
  editing: { name: "Editing & Proofreading", res: "Edit 10 pieces to a style guide", hrs: 6 },
  research: { name: "Research Methods", res: "Literature review + 1 survey", hrs: 10 },
  product: { name: "Product Thinking", res: "Teardown 3 products + 1 PRD", hrs: 8 },
  prioritisation: { name: "Prioritisation", res: "RICE-rank a real backlog", hrs: 4 },
  process: { name: "Process Mapping", res: "Map and fix one real workflow", hrs: 6 },
  presentation: { name: "Presentation", res: "3 decks, 5 slides each", hrs: 4 },
  accounting: { name: "Accounting", res: "Post 1 mock ledger + trial balance", hrs: 12 },
  modelling: { name: "Financial Modelling", res: "Build a 3-statement model", hrs: 14 },
  valuation: { name: "Valuation", res: "Value one listed company", hrs: 10 },
  reporting: { name: "Reporting", res: "Monthly MIS pack for a mock firm", hrs: 6 },

  // people, sales, operations
  recruiting: { name: "Recruiting", res: "Source and screen 10 candidates", hrs: 8 },
  interviews: { name: "Interviewing", res: "Run 3 structured mock screens", hrs: 4 },
  hris: { name: "HR Systems", res: "Set up a free HRIS end to end", hrs: 6 },
  labourlaw: { name: "Labour Law Basics", res: "Summarise 5 key provisions", hrs: 8 },
  prospecting: { name: "Prospecting", res: "Build a 50-lead list + outreach", hrs: 6 },
  crm: { name: "CRM", res: "Run a pipeline in a free CRM", hrs: 6 },
  negotiation: { name: "Negotiation", res: "3 role-play negotiations", hrs: 6 },
  product_knowledge: { name: "Product Knowledge", res: "Demo a product unaided", hrs: 4 },
  closing: { name: "Closing", res: "Close one real small deal", hrs: 4 },
  supplychain: { name: "Supply Chain", res: "Map a real supply chain end to end", hrs: 10 },
  logistics: { name: "Logistics", res: "Plan one delivery route + cost sheet", hrs: 8 },
  lean: { name: "Lean / Six Sigma", res: "White-belt course + 1 improvement", hrs: 8 },
  coordination: { name: "Coordination", res: "Run one event or sprint", hrs: 4 },
  leadership: { name: "Team Leadership", res: "Lead a 3-person project", hrs: 6 },
  budgeting: { name: "Budgeting", res: "Build and track a real budget", hrs: 8 },

  // education, health, law, policy
  lessonplan: { name: "Lesson Design", res: "Write and teach 3 lesson plans", hrs: 8 },
  assessment: { name: "Assessment Design", res: "Build a 20-question diagnostic", hrs: 6 },
  classroom: { name: "Classroom Management", res: "Teach 5 sessions, get feedback", hrs: 8 },
  subject: { name: "Subject Mastery", res: "Teach one topic to a real class", hrs: 16 },
  mentoring: { name: "Mentoring", res: "Mentor 2 juniors for a month", hrs: 6 },
  healthrecords: { name: "Health Records", res: "Learn a hospital HIS workflow", hrs: 8 },
  patientcare: { name: "Patient Coordination", res: "Shadow 3 patient journeys", hrs: 8 },
  quality: { name: "Quality & Safety", res: "Run one audit checklist", hrs: 8 },
  legalresearch: { name: "Legal Research", res: "Brief 5 cases from SCC", hrs: 10 },
  drafting: { name: "Legal Drafting", res: "Draft 3 contracts and a notice", hrs: 10 },
  contracts: { name: "Contracts", res: "Annotate one real agreement", hrs: 10 },
  litigation: { name: "Litigation", res: "Attend and note 3 hearings", hrs: 12 },
  advocacy: { name: "Advocacy", res: "Moot court or 2 oral arguments", hrs: 8 },
  compliance: { name: "Compliance", res: "Map obligations for one company", hrs: 8 },
  policy: { name: "Policy Analysis", res: "Write a 2-page policy brief", hrs: 10 },
  economics: { name: "Economics", res: "Work through a micro + macro primer", hrs: 10 },
  stakeholder: { name: "Stakeholder Management", res: "Run 5 stakeholder interviews", hrs: 6 },

  // core engineering
  cad: { name: "CAD (SolidWorks)", res: "Model and assemble a real part", hrs: 16 },
  thermo: { name: "Thermodynamics", res: "Solve 20 problems + 1 cycle analysis", hrs: 14 },
  manufacturing: { name: "Manufacturing", res: "Document one shop-floor process", hrs: 12 },
  materials: { name: "Materials", res: "Test and report 3 material samples", hrs: 10 },
  gdt: { name: "GD&T", res: "Annotate 3 production drawings", hrs: 6 },
  autocad: { name: "AutoCAD", res: "Draft a full floor plan", hrs: 12 },
  structures: { name: "Structural Analysis", res: "Analyse and size 3 members", hrs: 16 },
  surveying: { name: "Surveying", res: "Run a level and total-station set", hrs: 8 },
  estimation: { name: "Estimation & Costing", res: "Estimate one real project", hrs: 8 },
  construction: { name: "Construction Management", res: "Plan a site schedule", hrs: 10 },
  circuits: { name: "Circuit Theory", res: "Simulate and build 5 circuits", hrs: 14 },
  power: { name: "Power Systems", res: "Load-flow study in ETAP/MATLAB", hrs: 14 },
  plc: { name: "PLC & Automation", res: "Program one ladder-logic task", hrs: 10 },
  instrumentation: { name: "Instrumentation", res: "Calibrate 3 sensors", hrs: 8 },
  matlab: { name: "MATLAB / Simulink", res: "Model one physical system", hrs: 10 },

  // design & research
  typography: { name: "Typography", res: "Set 3 layouts by hand", hrs: 8 },
  branding: { name: "Branding", res: "Build a full identity for one brand", hrs: 8 },
  adobe: { name: "Adobe Suite", res: "Photoshop + Illustrator basics", hrs: 10 },
  layout: { name: "Layout Design", res: "Design 3 posters and a deck", hrs: 8 },
  illustration: { name: "Illustration", res: "Draw a 10-piece series", hrs: 10 },
  literature: { name: "Literature Review", res: "Review 15 papers, write 2000 words", hrs: 10 },
  experiments: { name: "Experimental Design", res: "Design and run one study", hrs: 12 },
  r: { name: "R / RStudio", res: "Tidyverse + 1 analysis notebook", hrs: 12 },

  // hospitality
  guest: { name: "Guest Service", res: "Work 20 hours of front desk", hrs: 8 },
  f_and_b: { name: "F&B Operations", res: "Run one service shift", hrs: 8 }
};

export const ROLES = {
  data_analyst: {
    name: "Data Analyst", field: "Tech & data",
    blurb: "Turn raw data into decisions people act on.",
    demand: "High", pay: "₹4.5–9 LPA",
    skills: { sql: 5, python: 4, statistics: 4, dataviz: 4, excel: 3, storytelling: 3 },
    sample: ["Data Analyst Intern — Swiggy", "Business Analyst — Deloitte", "Analytics Intern — Zomato"]
  },
  fullstack: {
    name: "Full-Stack Developer", field: "Tech & data",
    blurb: "Ship complete products, front to back.",
    demand: "Very high", pay: "₹5–12 LPA",
    skills: { js: 5, react: 4, node: 4, api: 3, git: 3, css: 3, sql: 2 },
    sample: ["SDE Intern — Razorpay", "Frontend Intern — Zoho", "Full-Stack Intern — Freshworks"]
  },
  ai_engineer: {
    name: "AI / ML Engineer", field: "Tech & data",
    blurb: "Make models that work outside a notebook.",
    demand: "High", pay: "₹6–14 LPA",
    skills: { python: 5, ml: 5, math: 4, deeplearning: 4, api: 2, git: 2, cloud: 2 },
    sample: ["ML Intern — Fractal", "AI Intern — Sarvam", "Research Intern — IIIT-H"]
  },
  ux_designer: {
    name: "Product Designer", field: "Design",
    blurb: "Decide how a product feels before it is built.",
    demand: "Medium", pay: "₹4–9 LPA",
    skills: { figma: 5, uxresearch: 4, prototyping: 4, css: 3, storytelling: 3, dataviz: 2 },
    sample: ["UI/UX Intern — Zeta", "Product Design Intern — Groww", "Design Intern — Swiggy"]
  },
  cloud_devops: {
    name: "Cloud / DevOps Engineer", field: "Tech & data",
    blurb: "Keep products alive, fast and cheap to run.",
    demand: "High", pay: "₹5–11 LPA",
    skills: { cloud: 5, linux: 4, docker: 4, networking: 3, git: 3, security: 2, python: 2 },
    sample: ["Cloud Intern — TCS", "DevOps Intern — HCL", "SRE Intern — PhonePe"]
  },
  security_analyst: {
    name: "Security Analyst", field: "Tech & data",
    blurb: "Find the hole before someone else does.",
    demand: "High", pay: "₹5–10 LPA",
    skills: { security: 5, networking: 4, kali: 4, linux: 3, python: 3, cloud: 2 },
    sample: ["SOC Analyst Intern — Deloitte", "AppSec Intern — PayU", "Security Intern — TCS"]
  },
  digital_marketer: {
    name: "Digital Marketer", field: "Marketing & media",
    blurb: "Find the people who need a product and make them care.",
    demand: "High", pay: "₹3.5–8 LPA",
    skills: { seo: 5, content: 4, ads: 4, social: 3, marketing_analytics: 3, copywriting: 3 },
    sample: ["Performance Marketing Intern — Lenskart", "SEO Intern — Zomato", "Growth Intern — Zepto"]
  },
  content_writer: {
    name: "Content Writer / Copywriter", field: "Marketing & media",
    blurb: "Make complicated things readable and worth reading.",
    demand: "Medium", pay: "₹3–7 LPA",
    skills: { writing: 5, content: 4, seo: 3, editing: 4, research: 3, storytelling: 3 },
    sample: ["Content Intern — Unacademy", "Copywriting Intern — Mamaearth", "Editorial Intern — The Hindu"]
  },
  graphic_designer: {
    name: "Graphic Designer", field: "Design",
    blurb: "Build the visual identity a brand is recognised by.",
    demand: "Medium", pay: "₹3–7 LPA",
    skills: { typography: 5, branding: 5, adobe: 5, layout: 4, illustration: 4, social: 2 },
    sample: ["Design Intern — Zomato", "Brand Intern — Paper Boat", "Studio Intern — Landor"]
  },
  business_analyst: {
    name: "Business Analyst", field: "Business & finance",
    blurb: "Translate a messy business problem into a spec people can build.",
    demand: "High", pay: "₹4–9 LPA",
    skills: { excel: 5, sql: 4, process: 4, presentation: 3, statistics: 3, storytelling: 3 },
    sample: ["Business Analyst Intern — Accenture", "Ops Analyst — Meesho", "BA Intern — Cognizant"]
  },
  product_manager: {
    name: "Product Manager", field: "Business & finance",
    blurb: "Decide what gets built, for whom, and why now.",
    demand: "Medium", pay: "₹6–14 LPA",
    skills: { product: 5, prioritisation: 4, uxresearch: 3, presentation: 4, sql: 3, storytelling: 4 },
    sample: ["APM Intern — Razorpay", "Product Intern — CRED", "Associate PM — Zoho"]
  },
  finance_analyst: {
    name: "Finance / Accounts Analyst", field: "Business & finance",
    blurb: "Read the numbers well enough to tell the company what to do.",
    demand: "High", pay: "₹4–10 LPA",
    skills: { accounting: 5, excel: 5, modelling: 4, valuation: 4, reporting: 3, statistics: 3 },
    sample: ["Finance Intern — Deloitte", "FP&A Intern — Flipkart", "Audit Intern — EY"]
  },
  hr_specialist: {
    name: "HR / People Specialist", field: "People & operations",
    blurb: "Hire well, keep people, and make the workplace actually work.",
    demand: "Medium", pay: "₹3.5–8 LPA",
    skills: { recruiting: 5, interviews: 4, coordination: 4, hris: 3, labourlaw: 3, presentation: 3 },
    sample: ["HR Intern — Infosys", "Talent Intern — Swiggy", "People Ops — Razorpay"]
  },
  sales_executive: {
    name: "Sales / Business Development", field: "Sales",
    blurb: "Talk to strangers until they become customers.",
    demand: "Very high", pay: "₹3–9 LPA + incentive",
    skills: { prospecting: 5, negotiation: 5, crm: 4, closing: 4, product_knowledge: 3, presentation: 3 },
    sample: ["Sales Intern — Byju's", "BDR — Zoho", "Inside Sales — Freshworks"]
  },
  operations_manager: {
    name: "Operations / Supply Chain", field: "People & operations",
    blurb: "Keep the real world moving on time and under budget.",
    demand: "High", pay: "₹4–9 LPA",
    skills: { process: 5, supplychain: 4, logistics: 4, lean: 4, coordination: 4, excel: 3 },
    sample: ["Ops Intern — Amazon", "Supply Chain Intern — Unilever", "Warehouse Ops — Flipkart"]
  },
  teacher: {
    name: "Teacher / Educator", field: "Education",
    blurb: "Make a subject click for someone who had given up on it.",
    demand: "High", pay: "₹3–8 LPA",
    skills: { subject: 5, lessonplan: 4, assessment: 4, classroom: 4, mentoring: 3, presentation: 3 },
    sample: ["Teaching Fellow — Teach For India", "Maths Teacher — BYJU'S", "Curriculum Intern — Khan Academy"]
  },
  mechanical_engineer: {
    name: "Mechanical Engineer", field: "Core engineering",
    blurb: "Design and build the machines everything else runs on.",
    demand: "Medium", pay: "₹3.5–8 LPA",
    skills: { cad: 5, thermo: 4, manufacturing: 4, materials: 4, gdt: 3, estimation: 2 },
    sample: ["Design Intern — Tata Motors", "Graduate Trainee — L&T", "R&D Intern — Bosch"]
  },
  civil_engineer: {
    name: "Civil Engineer", field: "Core engineering",
    blurb: "Build things that have to stand for fifty years.",
    demand: "Medium", pay: "₹3.5–8 LPA",
    skills: { autocad: 5, structures: 5, surveying: 4, estimation: 4, construction: 4, materials: 3 },
    sample: ["Site Intern — L&T", "Structural Intern — AECOM", "Graduate Trainee — NCC"]
  },
  electrical_engineer: {
    name: "Electrical Engineer", field: "Core engineering",
    blurb: "Own the power, control and automation behind everything.",
    demand: "Medium", pay: "₹4–9 LPA",
    skills: { circuits: 5, power: 5, plc: 4, instrumentation: 4, matlab: 3, quality: 2 },
    sample: ["GET — Schneider Electric", "Automation Intern — Siemens", "Power Intern — Tata Power"]
  },
  lawyer: {
    name: "Lawyer / Legal Associate", field: "Law & policy",
    blurb: "Read carefully, argue precisely, protect someone's rights.",
    demand: "Medium", pay: "₹4–12 LPA",
    skills: { legalresearch: 5, drafting: 5, contracts: 4, litigation: 4, advocacy: 4, compliance: 3 },
    sample: ["Legal Intern — Khaitan & Co", "Associate — Trilegal", "Compliance Intern — HDFC"]
  },
  public_policy: {
    name: "Policy / Civil Services", field: "Law & policy",
    blurb: "Change the rule instead of complaining about it.",
    demand: "Medium", pay: "₹6–12 LPA",
    skills: { policy: 5, economics: 4, research: 4, writing: 4, stakeholder: 4, presentation: 3 },
    sample: ["Policy Intern — NITI Aayog", "Research Fellow — CPR", "UPSC track — state services"]
  },
  healthcare_admin: {
    name: "Healthcare Administrator", field: "Health",
    blurb: "Run the system that keeps patients treated on time.",
    demand: "High", pay: "₹3.5–8 LPA",
    skills: { healthrecords: 5, patientcare: 5, quality: 4, compliance: 4, coordination: 4, excel: 3 },
    sample: ["Hospital Admin Intern — Apollo", "Health Ops — Practo", "Quality Intern — Fortis"]
  },
  research_scientist: {
    name: "Research Scientist", field: "Research",
    blurb: "Ask a question nobody has answered, then answer it.",
    demand: "Medium", pay: "₹4–10 LPA",
    skills: { literature: 5, experiments: 5, statistics: 4, r: 4, writing: 4, python: 3 },
    sample: ["Research Intern — IISc", "JRF — CSIR lab", "Data Intern — ICMR"]
  },
  hospitality_manager: {
    name: "Hospitality Manager", field: "Hospitality",
    blurb: "Make a hundred small things go right for every guest.",
    demand: "Medium", pay: "₹3–7 LPA",
    skills: { guest: 5, f_and_b: 5, budgeting: 4, leadership: 4, coordination: 4, presentation: 3 },
    sample: ["Management Trainee — Taj", "F&B Intern — Marriott", "Front Office — ITC"]
  }
};

export const TYPES = {
  project: { label: "Project", icon: "box", weight: 1 },
  cert: { label: "Certificate", icon: "check", weight: 0.6 },
  hackathon: { label: "Hackathon", icon: "bolt", weight: 0.9 },
  quiz: { label: "Assessment", icon: "target", weight: 0.5 }
};

export const OPPORTUNITIES = [
  { id: "o1", title: "Smart India Hackathon 2027", org: "Ministry of Education", type: "Hackathon", mode: "Hybrid", deadline: "2027-01-18", reward: "₹1,00,000 prize", skills: ["python", "react"], year: [2, 4] },
  { id: "o2", title: "Google Girl Hackathon", org: "Google India", type: "Hackathon", mode: "Online", deadline: "2026-12-20", reward: "Internship interview", skills: ["js", "python"], year: [2, 4] },
  { id: "o3", title: "Data Analyst Intern", org: "Swiggy", type: "Internship", mode: "Bengaluru", deadline: "2026-12-28", reward: "₹35,000 / month", skills: ["sql", "python", "dataviz"], year: [3, 4] },
  { id: "o4", title: "Frontend Engineering Intern", org: "Zoho", type: "Internship", mode: "Chennai", deadline: "2027-01-05", reward: "₹25,000 / month", skills: ["js", "react", "css"], year: [2, 4] },
  { id: "o5", title: "ML Research Intern", org: "IIIT Hyderabad", type: "Internship", mode: "Hyderabad", deadline: "2026-12-22", reward: "₹30,000 / month", skills: ["python", "ml", "math"], year: [3, 4] },
  { id: "o6", title: "AWS Cloud Practitioner Grant", org: "AWS", type: "Certification", mode: "Online", deadline: "2027-02-01", reward: "Free exam voucher", skills: ["cloud", "linux"], year: [1, 6] },
  { id: "o7", title: "Product Design Challenge", org: "Zeta", type: "Competition", mode: "Online", deadline: "2026-12-30", reward: "₹50,000 + mentorship", skills: ["figma", "prototyping"], year: [2, 6] },
  { id: "o8", title: "Cyber Security Bootcamp", org: "TryHackMe", type: "Program", mode: "Online", deadline: "2027-01-10", reward: "Certificate + CTF entry", skills: ["security", "networking"], year: [1, 6] },
  { id: "o9", title: "Open Source Contribution Sprint", org: "Hacktoberfest", type: "Program", mode: "Remote", deadline: "2026-12-15", reward: "Swag + PR record", skills: ["git", "js"], year: [1, 6] },
  { id: "o10", title: "Business Analyst Trainee", org: "Deloitte", type: "Internship", mode: "Hyderabad", deadline: "2027-01-12", reward: "₹28,000 / month", skills: ["excel", "sql", "storytelling"], year: [3, 6] },
  { id: "o11", title: "Hack2skill AI Sprint", org: "Hack2skill", type: "Hackathon", mode: "Online", deadline: "2026-12-19", reward: "₹75,000 prize", skills: ["python", "api"], year: [1, 6] },
  { id: "o12", title: "Cloud DevOps Trainee", org: "HCLTech", type: "Internship", mode: "Chennai", deadline: "2027-01-20", reward: "₹22,000 / month", skills: ["linux", "docker", "git"], year: [3, 6] },

  { id: "o13", title: "Performance Marketing Intern", org: "Lenskart", type: "Internship", mode: "Gurugram", deadline: "2027-01-08", reward: "₹20,000 / month", skills: ["ads", "seo", "marketing_analytics"], year: [2, 6] },
  { id: "o14", title: "Brand Copywriting Contest", org: "Mamaearth", type: "Competition", mode: "Online", deadline: "2026-12-24", reward: "₹40,000 + internship", skills: ["copywriting", "content"], year: [1, 6] },
  { id: "o15", title: "Editorial Internship", org: "The Hindu", type: "Internship", mode: "Chennai", deadline: "2027-01-15", reward: "₹15,000 / month", skills: ["writing", "editing", "research"], year: [2, 6] },
  { id: "o16", title: "Content & Social Media Intern", org: "Zepto", type: "Internship", mode: "Mumbai", deadline: "2026-12-27", reward: "₹22,000 / month", skills: ["social", "content", "copywriting"], year: [1, 6] },
  { id: "o17", title: "Brand Identity Challenge", org: "Paper Boat", type: "Competition", mode: "Online", deadline: "2027-01-06", reward: "₹30,000 + mentorship", skills: ["branding", "typography", "layout"], year: [1, 6] },
  { id: "o18", title: "Finance & FP&A Intern", org: "Flipkart", type: "Internship", mode: "Bengaluru", deadline: "2027-01-14", reward: "₹30,000 / month", skills: ["excel", "modelling", "accounting"], year: [3, 6] },
  { id: "o19", title: "Audit Trainee Programme", org: "EY India", type: "Program", mode: "Hyderabad", deadline: "2027-01-22", reward: "₹25,000 / month + PPO", skills: ["accounting", "reporting"], year: [3, 6] },
  { id: "o20", title: "HR Talent Intern", org: "Swiggy", type: "Internship", mode: "Bengaluru", deadline: "2027-01-02", reward: "₹18,000 / month", skills: ["recruiting", "interviews", "coordination"], year: [2, 6] },
  { id: "o21", title: "Business Development Associate", org: "Zoho", type: "Internship", mode: "Chennai", deadline: "2026-12-29", reward: "₹20,000 + incentive", skills: ["prospecting", "crm", "negotiation"], year: [2, 6] },
  { id: "o22", title: "Supply Chain Trainee", org: "Unilever", type: "Internship", mode: "Mumbai", deadline: "2027-01-11", reward: "₹28,000 / month", skills: ["supplychain", "logistics", "excel"], year: [3, 6] },
  { id: "o23", title: "Teach For India Fellowship", org: "Teach For India", type: "Program", mode: "Multiple cities", deadline: "2027-02-10", reward: "₹25,000 / month stipend", skills: ["classroom", "lessonplan", "subject"], year: [4, 6] },
  { id: "o24", title: "National Teaching Olympiad", org: "IIT Bombay", type: "Competition", mode: "Online", deadline: "2027-01-09", reward: "Certificate + mentorship", skills: ["subject", "assessment"], year: [2, 6] },
  { id: "o25", title: "Design & Manufacturing Contest", org: "SAE India", type: "Competition", mode: "Hybrid", deadline: "2027-01-25", reward: "₹1,50,000 prize", skills: ["cad", "manufacturing"], year: [2, 6] },
  { id: "o26", title: "Site Engineering Intern", org: "L&T Construction", type: "Internship", mode: "Chennai", deadline: "2027-01-17", reward: "₹20,000 / month", skills: ["autocad", "structures", "construction"], year: [3, 6] },
  { id: "o27", title: "Automation Trainee", org: "Siemens", type: "Internship", mode: "Pune", deadline: "2027-01-19", reward: "₹24,000 / month", skills: ["plc", "instrumentation", "circuits"], year: [3, 6] },
  { id: "o28", title: "Legal Research Intern", org: "Khaitan & Co", type: "Internship", mode: "Mumbai", deadline: "2027-01-07", reward: "₹20,000 / month", skills: ["legalresearch", "drafting", "contracts"], year: [3, 6] },
  { id: "o29", title: "Moot Court Championship", org: "NLSIU", type: "Competition", mode: "Bengaluru", deadline: "2027-01-28", reward: "₹60,000 + clerkship", skills: ["advocacy", "litigation"], year: [1, 6] },
  { id: "o30", title: "Policy Research Fellowship", org: "NITI Aayog", type: "Program", mode: "Delhi", deadline: "2027-02-05", reward: "₹35,000 / month", skills: ["policy", "research", "writing"], year: [4, 6] },
  { id: "o31", title: "Hospital Administration Intern", org: "Apollo Hospitals", type: "Internship", mode: "Hyderabad", deadline: "2027-01-13", reward: "₹18,000 / month", skills: ["healthrecords", "patientcare", "quality"], year: [2, 6] },
  { id: "o32", title: "Undergraduate Research Fellowship", org: "IISc", type: "Program", mode: "Bengaluru", deadline: "2027-02-15", reward: "₹20,000 / month", skills: ["literature", "experiments", "statistics"], year: [2, 6] },
  { id: "o33", title: "Hospitality Management Trainee", org: "Taj Hotels", type: "Internship", mode: "Mumbai", deadline: "2027-01-21", reward: "₹18,000 + stay", skills: ["guest", "f_and_b", "budgeting"], year: [2, 6] },
  { id: "o34", title: "Business Case Competition", org: "IIM Ahmedabad", type: "Competition", mode: "Hybrid", deadline: "2027-01-04", reward: "₹1,00,000 prize", skills: ["presentation", "process", "excel"], year: [2, 6] },
  { id: "o35", title: "Google Data Analytics Certificate", org: "Coursera", type: "Certification", mode: "Online", deadline: "2027-02-20", reward: "Certificate", skills: ["excel", "sql", "dataviz"], year: [1, 6] },
  { id: "o36", title: "CFA Level 1 Scholarship", org: "CFA Institute", type: "Program", mode: "Online", deadline: "2027-02-08", reward: "Fee waiver", skills: ["accounting", "valuation", "statistics"], year: [3, 6] }
];

export const AGENT_PROMPTS = [
  "What should I do this week?",
  "Why is my readiness only {score}%?",
  "What's the fastest way to get an internship?",
  "Review my portfolio like a recruiter"
];

export const SYNONYMS = {
  // patterns / analysis
  patterns: "l_patterns", pattern: "l_patterns", data: "l_patterns", analysis: "l_patterns",
  analytics: "l_patterns", numbers: "l_patterns", trends: "l_patterns", insights: "l_patterns",
  spreadsheets: "l_patterns", spreadsheet: "l_patterns", statistics: "g_math",
  // building
  build: "l_build", building: "l_build", apps: "l_build", app: "l_build", website: "l_build",
  websites: "l_build", creating: "l_build", product: "l_build",
  // explaining
  explain: "l_explain", explaining: "l_explain", teaching: "l_people", teach: "l_explain",
  present: "l_explain", simplify: "l_explain", mentor: "l_explain",
  // design
  design: "l_aesthetic", drawing: "l_aesthetic", draw: "l_aesthetic", art: "l_aesthetic",
  aesthetics: "l_aesthetic", visuals: "l_aesthetic", beautiful: "l_aesthetic", sketching: "l_aesthetic",
  // systems
  systems: "l_systems", infrastructure: "l_systems", performance: "l_systems", servers: "l_systems",
  devops: "l_systems", scaling: "l_systems", cloud: "l_systems",
  // breaking
  hacking: "l_break", hack: "l_break", security: "l_break", exploits: "l_break", reverse: "l_break",
  ctf: "l_break", vulnerabilities: "l_break",
  // people / text / organising / craft
  people: "l_people", helping: "l_people", counselling: "l_people", counseling: "l_people",
  talking: "l_people", customers: "l_people", patients: "l_people", guests: "l_people",
  writing: "l_text", write: "l_text", essays: "l_text", essay: "l_text", reading: "l_text",
  stories: "l_text", journalism: "l_text", books: "l_text", literature: "l_text",
  organising: "l_organise", organizing: "l_organise", events: "l_organise", planning: "l_organise",
  logistics: "l_organise", schedules: "l_organise",
  machines: "l_craft", repairing: "l_craft", fixing: "l_craft", mechanical: "l_craft",
  electronics: "l_craft", hands: "l_craft", workshop: "l_craft", engines: "l_craft",
  // good at
  math: "g_math", maths: "g_math", logic: "g_math", calculus: "g_math", algebra: "g_math",
  probability: "g_math", reasoning: "g_math", accounts: "g_math",
  coding: "g_code", code: "g_code", programming: "g_code", python: "g_code", java: "g_code",
  javascript: "g_code", developing: "g_code",
  figma: "g_design", ui: "g_design", ux: "g_design", visual: "g_design",
  speaking: "g_comm", presentation: "g_comm", presenting: "g_comm", debate: "g_comm",
  communication: "g_comm", convincing: "g_comm", selling: "g_comm", "public speaking": "g_comm",
  clients: "p_sales", prospects: "p_sales",
  detail: "g_detail", debugging: "g_detail", review: "g_detail", testing: "g_detail",
  careful: "g_detail", quality: "g_detail", accuracy: "g_detail",
  fast: "g_speed", shipping: "g_speed", deadlines: "g_speed", pressure: "g_speed", hackathon: "g_speed",
  excel: "g_math", "case study": "g_math", spreadsheets_good: "g_math",
  grammar: "g_write", editing: "g_write", drafting: "g_write", precise: "g_write",
  listening: "g_empathy", empathy: "g_empathy", patient: "g_empathy", caring: "g_empathy",
  teaching_people: "g_empathy",
  organised: "g_organise", organized: "g_organise", multitasking: "g_organise", planning_work: "g_organise",
  // needs
  students: "n_access", guidance: "n_access", education: "n_education", schools: "n_education",
  literacy: "n_education", mentorship: "n_access", rural: "n_access", access: "n_access",
  fraud: "n_fraud", scams: "n_fraud", safety: "n_fraud", cybercrime: "n_fraud", phishing: "n_fraud",
  health: "n_health", healthcare: "n_health", medical: "n_health", doctors: "n_health",
  villages: "n_health", patients_need: "n_health",
  climate: "n_climate", energy: "n_climate", environment: "n_climate", sustainability: "n_climate",
  solar: "n_climate", cities: "n_climate",
  language: "n_lang", translation: "n_lang", regional: "n_lang", accessibility: "n_lang",
  telugu: "n_lang", hindi: "n_lang", tamil: "n_lang", kannada: "n_lang",
  "small businesses": "n_smallbiz", business: "n_smallbiz", kirana: "n_smallbiz",
  shops: "n_smallbiz", local: "n_smallbiz", vendors: "n_smallbiz", merchants: "n_smallbiz",
  justice: "n_justice", rights: "n_justice", inequality: "n_justice", law: "n_justice", courts: "n_justice",
  // paid
  analyst: "p_analytics", bi: "p_analytics", reporting: "p_analytics", dashboard: "p_analytics",
  web: "p_web", frontend: "p_web", fullstack: "p_web", developer: "p_web", software: "p_web",
  ai: "p_ai", ml: "p_ai", "machine learning": "p_ai", models: "p_ai", llm: "p_ai", "deep learning": "p_ai",
  designer: "p_design", "product design": "p_design",
  aws: "p_infra", sre: "p_infra", platform: "p_infra", kubernetes: "p_infra",
  cyber: "p_sec", soc: "p_sec", pentest: "p_sec", appsec: "p_sec",
  marketing: "p_marketing", brand: "p_marketing", branding: "p_marketing", "social media": "p_marketing",
  advertising: "p_marketing", seo: "p_marketing", growth: "p_marketing",
  content: "p_content", blog: "p_content", copywriting: "p_content", publishing: "p_content",
  finance: "p_finance", accounting: "p_finance", banking: "p_finance", audit: "p_finance", ca: "p_finance",
  money: "p_finance", markets: "p_finance", pricing: "p_finance", budget: "p_finance", investing: "p_finance",
  hr: "p_people", "human resources": "p_people", recruitment: "p_people", hiring: "p_people",
  teacher: "p_education", professor: "p_education", edtech: "p_education", tutor: "p_education",
  law_career: "p_legal", lawyer: "p_legal", legal: "p_legal", litigation_career: "p_legal",
  compliance: "p_legal", contracts: "p_legal",
  doctor: "p_healthcare", hospital: "p_healthcare", nursing: "p_healthcare", medicine: "p_healthcare",
  pharma: "p_healthcare",
  mechanical_career: "p_engineering", civil: "p_engineering", electrical: "p_engineering",
  core: "p_engineering", manufacturing: "p_engineering", automobile: "p_engineering",
  operations: "p_operations", supply: "p_operations", warehouse: "p_operations", ecommerce: "p_operations",
  research: "p_research", scientist: "p_research", phd: "p_research", lab: "p_research",
  government: "p_government", upsc: "p_government", policy: "p_government", "civil service": "p_government",
  hotel: "p_hospitality", hospitality: "p_hospitality", tourism: "p_hospitality", travel: "p_hospitality"
};

export const PROGRESS_QUESTIONS = [
  {
    id: "stage",
    q: "Where are you right now in this field?",
    hint: "Honest baseline, not a ceiling. This decides where the plan starts.",
    options: ["Never started", "Learning the basics", "Built something small", "Already interned", "Already earning"]
  },
  {
    id: "proof",
    q: "What can a recruiter actually click?",
    hint: "A claim with no link does not count anywhere in CareerOS.",
    options: ["Nothing public yet", "Code on GitHub", "A live project", "Portfolio + write-ups"]
  },
  {
    id: "hours",
    q: "Hours you can honestly give per week?",
    hint: "Under five is fine. A plan you keep beats an ambitious one you drop.",
    options: ["3", "5", "8", "12"],
    values: [3, 5, 8, 12]
  },
  {
    id: "horizon",
    q: "When do you need results?",
    hint: "This is what makes the plan cut scope instead of lying.",
    options: ["4 weeks", "8 weeks", "This semester"],
    values: [4, 8, 12]
  },
  {
    id: "blocker",
    q: "What has actually stopped you so far?",
    hint: "The plan answers this one specifically, not generically.",
    options: ["I don't know what to learn", "I start but never finish", "No honest feedback", "I freeze in interviews"]
  }
];
