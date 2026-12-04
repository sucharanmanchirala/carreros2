// Hyderabad employer directory.
// Source: hyderabadstartupsmap.lol (independent startup directory, Aug–Dec 2026).
// Only company names, sectors and hiring counts come from that map; the fit score
// is computed locally in kernel.js from the student's verified evidence.
// `domain` is the company's own public site and is null when not confidently known —
// we never invent a link. `openings` is the count the map displayed, else null.

export const HYDERABAD_SOURCE = {
  label: "Hyderabad Startup Map",
  url: "https://hyderabadstartupsmap.lol/",
  jobs: "https://hyderabadstartupsmap.lol/jobs",
  note: "Company list and hiring counts are theirs. Readiness fit is computed here."
};

export const HYDERABAD = [
  { name: "Skyroot Aerospace", sector: "SpaceTech", roles: ["mechanical_engineer", "electrical_engineer", "research_scientist"], domain: "skyroot.in" },
  { name: "TakeMe2Space", sector: "SpaceTech", roles: ["mechanical_engineer", "research_scientist"], domain: null },
  { name: "Raghu Vamsi Aerospace Group", sector: "SpaceTech", roles: ["mechanical_engineer", "electrical_engineer"], domain: null },
  { name: "Nucon Aerospace", sector: "SpaceTech", roles: ["mechanical_engineer", "operations_manager"], domain: null },
  { name: "Marut Drones", sector: "Drones", roles: ["mechanical_engineer", "electrical_engineer"], domain: "marutdrones.com" },
  { name: "Olectra Greentech", sector: "EV & mobility", roles: ["mechanical_engineer", "electrical_engineer"], domain: "olectra.com" },
  { name: "Hala Mobility", sector: "EV & mobility", roles: ["operations_manager", "fullstack"], domain: null },
  { name: "Grene Robotics", sector: "Defence tech", roles: ["ai_engineer", "fullstack", "electrical_engineer"], domain: "grenerobotics.com" },
  { name: "Indrajaal", sector: "Defence tech", roles: ["ai_engineer", "research_scientist"], domain: null },
  { name: "Seven Robotics (ProtonX)", sector: "Robotics", roles: ["mechanical_engineer", "ai_engineer"], domain: null },
  { name: "Coresonant Systems", sector: "Robotics", roles: ["electrical_engineer", "mechanical_engineer"], domain: null },
  { name: "HYLENR", sector: "Clean energy", roles: ["electrical_engineer", "research_scientist"], domain: null },
  { name: "Fourth Partner Energy", sector: "Clean energy", roles: ["finance_analyst", "operations_manager", "electrical_engineer"], domain: "fourthpartnerenergy.com" },
  { name: "Freyr Energy", sector: "Clean energy", roles: ["finance_analyst", "sales_executive", "electrical_engineer"], domain: "freyrenergy.com" },
  { name: "Greenko Group", sector: "Clean energy", roles: ["operations_manager", "finance_analyst", "electrical_engineer"], domain: "greenko.com" },
  { name: "T-Works", sector: "Hardware", roles: ["mechanical_engineer", "electrical_engineer"], domain: null },

  { name: "HighRadius", sector: "Fintech SaaS", roles: ["fullstack", "data_analyst", "product_manager"], domain: "highradius.com", openings: 61 },
  { name: "Paytm", sector: "Fintech", roles: ["fullstack", "data_analyst", "product_manager"], domain: "paytm.com", openings: 4 },
  { name: "KFin Technologies", sector: "Fintech", roles: ["fullstack", "operations_manager", "data_analyst"], domain: "kfintech.com" },
  { name: "Lentra", sector: "Fintech SaaS", roles: ["fullstack", "ai_engineer"], domain: "lentra.ai" },
  { name: "Jocata", sector: "Fintech SaaS", roles: ["fullstack", "business_analyst"], domain: "jocata.com" },
  { name: "Zenwork", sector: "Fintech SaaS", roles: ["fullstack", "finance_analyst"], domain: null },
  { name: "Vivifi India", sector: "Fintech", roles: ["finance_analyst", "data_analyst"], domain: null },
  { name: "GrabOn", sector: "Marketing tech", roles: ["digital_marketer", "content_writer"], domain: "grabon.in", openings: 9 },

  { name: "Innovaccer", sector: "HealthTech", roles: ["fullstack", "data_analyst", "product_manager"], domain: "innovaccer.com" },
  { name: "Dozee", sector: "HealthTech", roles: ["ai_engineer", "research_scientist"], domain: null, openings: 1 },
  { name: "Docturnal", sector: "HealthTech", roles: ["ai_engineer", "research_scientist"], domain: "docturnal.com", openings: 1 },
  { name: "Portea Medical", sector: "HealthTech", roles: ["healthcare_admin", "operations_manager"], domain: "portea.com" },
  { name: "CallHealth", sector: "HealthTech", roles: ["healthcare_admin", "operations_manager"], domain: "callhealth.com" },
  { name: "RED.Health", sector: "HealthTech", roles: ["operations_manager", "healthcare_admin"], domain: "red.health" },
  { name: "HealthSignz", sector: "HealthTech", roles: ["healthcare_admin", "fullstack"], domain: "healthsignz.com" },
  { name: "Rainbow Children's Hospital", sector: "Health", roles: ["healthcare_admin", "operations_manager"], domain: "rainbowhospitals.in" },
  { name: "Oliva Skin & Hair Clinic", sector: "Health", roles: ["healthcare_admin", "digital_marketer"], domain: "olivaclinic.com" },
  { name: "Litemed", sector: "HealthTech", roles: ["ai_engineer", "product_manager"], domain: null },

  { name: "Zscaler", sector: "Cybersecurity", roles: ["security_analyst", "cloud_devops"], domain: "zscaler.com", openings: 188 },
  { name: "Cyrrup", sector: "Cybersecurity", roles: ["security_analyst", "fullstack"], domain: null },
  { name: "Progress Software", sector: "SaaS", roles: ["fullstack", "cloud_devops"], domain: "progress.com" },
  { name: "PurpleTalk", sector: "SaaS", roles: ["fullstack", "product_manager"], domain: null },
  { name: "WebileApps", sector: "SaaS", roles: ["fullstack", "ux_designer"], domain: "webileapps.com" },
  { name: "Kanerika", sector: "Data & analytics", roles: ["data_analyst", "ai_engineer", "cloud_devops"], domain: "kanerika.com", openings: 24 },
  { name: "TensorGo", sector: "AI", roles: ["ai_engineer", "fullstack"], domain: "tensorgo.com" },
  { name: "Observe.AI", sector: "AI", roles: ["ai_engineer", "data_analyst"], domain: "observe.ai" },
  { name: "Uniphore", sector: "AI", roles: ["ai_engineer", "product_manager"], domain: "uniphore.com" },
  { name: "Skit.ai", sector: "AI", roles: ["ai_engineer", "fullstack"], domain: "skit.ai" },
  { name: "Logy.AI", sector: "AI", roles: ["ai_engineer", "healthcare_admin"], domain: null },
  { name: "Vymo", sector: "SaaS", roles: ["fullstack", "sales_executive"], domain: "vymo.com" },
  { name: "Ozonetel Communications", sector: "Cloud telephony", roles: ["fullstack", "cloud_devops"], domain: "ozonetel.com" },
  { name: "IMImobile", sector: "Messaging", roles: ["fullstack", "cloud_devops"], domain: "imimobile.com" },
  { name: "NowFloats", sector: "SaaS", roles: ["fullstack", "digital_marketer"], domain: "nowfloats.com" },
  { name: "Freehand", sector: "SaaS", roles: ["fullstack", "ux_designer"], domain: null, openings: 3 },
  { name: "Cusmat Technologies", sector: "Industrial XR", roles: ["fullstack", "ux_designer"], domain: "cusmat.com" },
  { name: "Gradious Technologies", sector: "IT services", roles: ["fullstack", "data_analyst"], domain: "gradious.com" },

  { name: "Bhanzu", sector: "EdTech", roles: ["teacher", "sales_executive"], domain: "bhanzu.com" },
  { name: "BrightCHAMPS", sector: "EdTech", roles: ["teacher", "content_writer"], domain: "brightchamps.com" },
  { name: "Tutorac", sector: "EdTech", roles: ["teacher", "content_writer"], domain: null },
  { name: "WeMakeScholars", sector: "EdTech", roles: ["content_writer", "digital_marketer"], domain: null },
  { name: "Frontlines EduTech (FLM)", sector: "EdTech", roles: ["teacher", "operations_manager"], domain: null },
  { name: "Steps AI", sector: "AI", roles: ["ai_engineer", "data_analyst"], domain: null },

  { name: "Recykal", sector: "Climate tech", roles: ["operations_manager", "fullstack"], domain: "recykal.com" },
  { name: "UrbanKisaan", sector: "AgriTech", roles: ["operations_manager", "research_scientist"], domain: null },
  { name: "NaPanta", sector: "AgriTech", roles: ["operations_manager", "data_analyst"], domain: null },
  { name: "Sid's Farm", sector: "D2C food", roles: ["operations_manager", "digital_marketer"], domain: "sidsfarm.com" },
  { name: "Dodla Dairy", sector: "FMCG", roles: ["operations_manager", "finance_analyst"], domain: "dodladairy.com" },
  { name: "Leap India Food and Logistics", sector: "Logistics", roles: ["operations_manager", "business_analyst"], domain: "leapindia.com" },
  { name: "Material Depot", sector: "Commerce", roles: ["operations_manager", "fullstack"], domain: "materialdepot.in" },
  { name: "AdOnMo", sector: "AdTech", roles: ["digital_marketer", "fullstack"], domain: "adonmo.com" },
  { name: "Pixelvide", sector: "GovTech", roles: ["fullstack", "data_analyst"], domain: null },
  { name: "iSpatial Techno Solutions", sector: "Geospatial", roles: ["data_analyst", "fullstack"], domain: null },
  { name: "Truveta", sector: "Health data", roles: ["data_analyst", "ai_engineer"], domain: "truveta.com", openings: 22 },
  { name: "Asset Telematics", sector: "IoT", roles: ["fullstack", "operations_manager"], domain: null },
  { name: "CloudEvolve", sector: "Cloud", roles: ["cloud_devops", "fullstack"], domain: null },
  { name: "CynoHub", sector: "SaaS", roles: ["fullstack", "product_manager"], domain: null },
  { name: "IncNut Digital", sector: "Media", roles: ["content_writer", "digital_marketer"], domain: "incnut.com" },
  { name: "Oliva", sector: "Health", roles: ["healthcare_admin"], domain: null }
];
