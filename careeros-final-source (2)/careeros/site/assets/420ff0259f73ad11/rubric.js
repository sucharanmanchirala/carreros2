// CareerOS — the rubric. Deterministic, auditable, no model involved.
//
// A submitted piece of evidence is scored on four axes. Every axis reads only
// what the student actually wrote or linked: the wording, the tools they named,
// a clickable URL, a number that moved. Nothing is generated, nothing is random,
// so the same submission always gets the same score — and the UI can explain
// exactly which sentence earned or lost the points.

const TOOLS = [
  "sql", "python", "pandas", "numpy", "react", "javascript", "typescript", "node", "flask",
  "django", "pytorch", "tensorflow", "scikit", "plotly", "matplotlib", "power bi", "tableau",
  "excel", "figma", "docker", "aws", "gcp", "linux", "git", "streamlit", "mongodb", "postgres",
  "html", "css", "solidworks", "autocad", "matlab", "photoshop", "canva", "sheets", "api"
];
const AUDIENCE = [
  "shop", "store", "kirana", "student", "teacher", "farmer", "patient", "customer", "user",
  "team", "manager", "ngo", "school", "college", "hospital", "client", "vendor", "community"
];
const RESULT_WORDS = [
  "reduced", "cut", "improved", "faster", "saved", "increased", "accuracy", "precision",
  "recall", "latency", "error", "converted", "grew", "fewer", "doubled", "dropped"
];
const HARD_PART = [
  "failed", "didn't work", "did not work", "trade-off", "tradeoff", "tuned", "optimi",
  "refactor", "edge case", "validation", "benchmark", "measured", "iterated", "debugged",
  "tested", "constraint"
];
const PROBLEM = [
  "because", "so that", "in order to", "problem", "question", "goal", "decided",
  "instead of", "which meant", "needed"
];

const METRIC = /(?:₹|rs\.?|inr)\s?\d[\d,.]*|\d[\d,.]*\s*(?:%|percent|hours?|hrs?|minutes?|mins?|seconds?|days?|weeks?|rows?|records?|users?|students?|shops?|orders?|queries?|ms|x)\b|\b\d{2,}\b/i;

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const hits = (text, list) => list.filter(w => text.includes(w));

function sentenceCount(text) {
  return (text.match(/[^.!?]+[.!?]+/g) || []).length || (text.trim() ? 1 : 0);
}

/**
 * Grade one evidence item.
 * @param {{title?:string,url?:string,desc?:string,skills?:string[]}} p
 * @returns {{score:number,verdict:string,level:number,pass:boolean,
 *            rubric:Array<{label:string,score:number,weight:number,why:string,fix:string}>,
 *            fixes:Array<{label:string,fix:string,gain:number}>,feedback:string,source:string}}
 */
export function gradeEvidence(p = {}) {
  const title = String(p.title || "").trim();
  const url = String(p.url || "").trim();
  const desc = String(p.desc || "").trim();
  const skills = Array.isArray(p.skills) ? p.skills.filter(Boolean) : [];

  const low = (title + " " + desc).toLowerCase();
  const words = desc.split(/\s+/).filter(Boolean);
  const httpUrl = /^https?:\/\/\S+\.\S+/.test(url);
  const repo = /github\.com|gitlab\.com|bitbucket\.org/i.test(url);
  const live = /demo|live|deploy|vercel|netlify|pages\.dev|streamlit|huggingface|colab/i.test(url + " " + low);
  const tools = hits(low, TOOLS);
  const audience = hits(low, AUDIENCE);
  const results = hits(low, RESULT_WORDS);
  const hard = hits(low, HARD_PART);
  const problemWords = hits(low, PROBLEM);
  const metric = METRIC.test(title) || METRIC.test(desc);
  const owns = /\b(i|my|we)\b/i.test(desc);
  const shouting = (desc.match(/\b[A-Z]{4,}\b/g) || []).length >= 3;

  /* ---- 1. Problem clarity: is there a question and someone it was for? ---- */
  let clarity = 34;
  if (title.length >= 16) clarity += 10;
  if (title.length >= 30) clarity += 6;
  if (words.length >= 8) clarity += 8;
  if (words.length >= 20) clarity += 8;
  if (words.length >= 40) clarity += 6;
  if (audience.length) clarity += 10;
  if (problemWords.length) clarity += 8;
  clarity = clamp(clarity, 10, 97);
  const clarityWhy = [
    title ? `${title.length}-char title` : "no title",
    words.length ? `${words.length} words` : "no write-up",
    audience.length ? `names ${audience.slice(0, 2).join(", ")}` : "nobody named as the user",
    problemWords.length ? "states the question" : "never states the question"
  ].join(" · ");

  /* ---- 2. Technical depth: what was actually built, and how hard was it ---- */
  let depth = 28;
  depth += Math.min(16, Math.round(words.length / 6));
  depth += Math.min(18, tools.length * 6);
  depth += Math.min(12, skills.length * 4);
  if (repo) depth += 8;
  if (hard.length) depth += 8;
  depth = clamp(depth, 12, 97);
  const depthWhy = [
    tools.length ? `${tools.length} tool${tools.length === 1 ? "" : "s"} named (${tools.slice(0, 3).join(", ")})` : "no tool named",
    `${skills.length} skill${skills.length === 1 ? "" : "s"} attached`,
    repo ? "code is readable" : "no repository",
    hard.length ? "describes the hard part" : "no method or obstacle described"
  ].join(" · ");

  /* ---- 3. Evidence quality: can a stranger check it, and is there a result ---- */
  let evidence = 20;
  if (httpUrl) evidence += 26;
  if (repo) evidence += 10;
  if (live) evidence += 6;
  if (metric) evidence += 18;
  if (results.length) evidence += 10;
  if (skills.length >= 2) evidence += 6;
  if (!httpUrl) evidence = Math.min(evidence, 52); // unverifiable out of the box
  evidence = clamp(evidence, 8, 97);
  const evidenceWhy = [
    httpUrl ? (repo ? "repository link" : "public link") : "nothing clickable",
    metric ? "a number in the write-up" : "no number anywhere",
    results.length ? `outcome language (${results.slice(0, 2).join(", ")})` : "no stated result"
  ].join(" · ");

  /* ---- 4. Communication: three sentences a recruiter can skim ---- */
  let comm = 42;
  const sentences = sentenceCount(desc);
  if (sentences >= 2 && sentences <= 6) comm += 12;
  if (sentences === 1 && words.length < 12) comm -= 6;
  if (words.length >= 15 && words.length <= 110) comm += 14;
  if (words.length > 200) comm -= 10;
  if (owns) comm += 8;
  if (shouting) comm -= 8;
  if (desc && !/[.!?]$/.test(desc)) comm -= 4;
  if (metric) comm += 8;
  comm = clamp(comm, 15, 96);
  const commWhy = [
    `${sentences} sentence${sentences === 1 ? "" : "s"}`,
    `${words.length} words`,
    owns ? "first-person ownership" : "nobody owns the work",
    shouting ? "all-caps shouting" : "readable case"
  ].join(" · ");

  const rubric = [
    { label: "Problem clarity", score: clarity, weight: 0.28, why: clarityWhy, fix: "Name the question, who it was for, and why it mattered." },
    { label: "Technical depth", score: depth, weight: 0.30, why: depthWhy, fix: "Name the hard part: the method, the tool, the thing that nearly broke." },
    { label: "Evidence quality", score: evidence, weight: 0.26, why: evidenceWhy, fix: "Add a public link and one number that changed because of this work." },
    { label: "Communication", score: comm, weight: 0.16, why: commWhy, fix: "Three sentences: the problem, what you did, the result." }
  ];

  const score = Math.round(rubric.reduce((sum, a) => sum + a.score * a.weight, 0));
  const verdict = score >= 85 ? "Strong evidence"
    : score >= 72 ? "Solid — usable"
    : score >= 60 ? "Acceptable, thin in places"
    : "Not yet evidence";

  const fixes = rubric
    .filter(a => a.score < 82)
    .map(a => ({ label: a.label, fix: a.fix, gain: Math.max(1, Math.round((82 - a.score) * a.weight)) }))
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 3);

  const weakest = [...rubric].sort((a, b) => a.score - b.score)[0];
  const strongest = [...rubric].sort((a, b) => b.score - a.score)[0];
  const feedback = score >= 60
    ? `Counted toward your verified level at ${score}/100. Strongest axis: ${strongest.label.toLowerCase()}. Weakest: ${weakest.label.toLowerCase()} — ${weakest.fix.toLowerCase()}`
    : `Below the 60 bar, so it does not count yet. ${weakest.fix} That alone is usually worth ${fixes[0] ? fixes[0].gain + " points" : "the whole gap"}.`;

  return {
    score,
    verdict,
    level: score >= 82 ? 3 : score >= 65 ? 2 : score >= 60 ? 1 : 0,
    pass: score >= 60,
    rubric,
    fixes,
    feedback,
    source: "rubric"
  };
}
