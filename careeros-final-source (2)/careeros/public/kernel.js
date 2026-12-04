// CareerOS — the kernel. Deterministic, explainable career math.
// Everything the UI shows about readiness comes from here, not from an LLM.

import { ROLES, SKILLS, TAGS, ZONES, CIRCLES, OPPORTUNITIES, SYNONYMS, PROGRESS_QUESTIONS } from "./data.js";
import { HYDERABAD, HYDERABAD_SOURCE } from "./hyderabad.js";

export const MAX_LEVEL = 3;

export function emptyState() {
  return {
    student: { name: "", branch: "", year: 2, college: "", city: "" },
    goal: "",
    ikigai: { love: [], good: [], needs: [], paid: [] },
    claims: {},          // skillId -> claimed level 1..3
    ledger: [],          // evidence items
    seen: {},            // ui flags (tour, agent intro)
    createdAt: new Date().toISOString()
  };
}

/* ---------------- evidence ---------------- */

export function evidenceFor(state, skillId) {
  return state.ledger.filter(e => (e.skills || []).includes(skillId));
}

/** Build a disposable index for one calculation; never retain it across state edits. */
export function evidenceIndex(state) {
  const index = new Map();
  for (const item of state.ledger || []) {
    if (!item || !Array.isArray(item.skills)) continue;
    const score = Number(item.score);
    for (const skillId of new Set(item.skills.filter(Boolean))) {
      let entry = index.get(skillId);
      if (!entry) {
        entry = { items: [], accepted: [], bestScore: 0 };
        index.set(skillId, entry);
      }
      entry.items.push(item);
      if (Number.isFinite(score) && score >= 60) {
        entry.accepted.push(item);
        entry.bestScore = Math.max(entry.bestScore, score);
      }
    }
  }
  return index;
}

function verifiedLevelFromIndex(state, skillId, index) {
  const claimed = state.claims[skillId] || 0;
  if (!claimed) return 0;
  const best = index.get(skillId)?.bestScore || 0;
  if (best < 60) return 0;
  const earned = best >= 82 ? 3 : best >= 65 ? 2 : 1;
  return Math.min(claimed, earned);
}

/** Verified level: a claim only counts if something proves it. */
export function verifiedLevel(state, skillId) {
  return verifiedLevelFromIndex(state, skillId, evidenceIndex(state));
}

export function hasEvidence(state, skillId) {
  return (evidenceIndex(state).get(skillId)?.accepted.length || 0) > 0;
}

/* ---------------- ikigai ---------------- */

const tagById = Object.fromEntries(TAGS.map(t => [t.id, t]));

export function circleScores(state, roleId) {
  const out = {};
  for (const circle of ["love", "good", "needs", "paid"]) {
    const picked = effectiveTags(state, circle);
    const possible = TAGS.filter(t => t.circle === circle);
    let hit = 0, total = 0;
    possible.forEach(t => {
      const w = (t.roles[roleId] || 0);
      total += w;
      if (picked.includes(t.id)) hit += w;
    });
    out[circle] = { picked: picked.length, score: total ? Math.min(1, hit / Math.max(6, total * 0.55)) : 0 };
  }
  return out;
}

export function ikigaiFit(state, roleId) {
  const c = circleScores(state, roleId);
  const avg = (c.love.score + c.good.score + c.needs.score + c.paid.score) / 4;
  return { circles: c, fit: Math.round(avg * 100) };
}

/** Which of the four Ikigai zones the student currently sits in. */
export function ikigaiDiagnosis(state) {
  const picked = Object.fromEntries(["love", "good", "needs", "paid"].map(k => [k, effectiveTags(state, k).length > 0]));
  const count = Object.values(picked).filter(Boolean).length;
  if (count === 4) return { key: "ikigai", label: "Ikigai", note: "All four circles are answered. This is a direction worth testing, not a guarantee." };
  if (count === 0) return { key: "empty", label: "Unmapped", note: "Answer the four circles. Guessing here is what makes roadmaps useless." };

  const strongPairs = Object.entries(ZONES).filter(([, z]) => picked[z.pair[0]] && picked[z.pair[1]]);
  const missing = ["love", "good", "needs", "paid"].find(k => !picked[k]);
  if (count === 2 && strongPairs.length === 1) {
    const [key, z] = strongPairs[0];
    return { key, label: z.label, note: z.note };
  }
  if (count === 3 && strongPairs.length >= 1) {
    const [key, z] = strongPairs[0];
    return { key, label: z.label + " (almost)", note: z.note + ` Missing: ${missing}.` };
  }
  return { key: "partial", label: "Partial picture", note: `Answer ${missing ? `"${missing}"` : "all four circles"} to see where you actually sit.` };
}

export function roleFromIkigai(state) {
  const rows = Object.entries(ROLES).map(([id, r]) => ({ id, name: r.name, ...ikigaiFit(state, id) }));
  rows.sort((a, b) => b.fit - a.fit);
  return rows;
}

/* ---------------- readiness ---------------- */

function readinessFromIndex(state, opts, index) {
  const roleId = ROLES[state.goal] ? state.goal : "data_analyst";
  const role = ROLES[roleId];
  const skills = Object.entries(role.skills);
  const totalW = skills.reduce((s, [, w]) => s + w, 0);

  let earnedW = 0, verifiedSkills = 0;
  const gaps = [];
  skills.forEach(([id, w]) => {
    const v = verifiedLevelFromIndex(state, id, index);
    earnedW += w * (v / MAX_LEVEL);
    if (v > 0) verifiedSkills++;
    const claimed = state.claims[id] || 0;
    if (v < MAX_LEVEL) {
      gaps.push({
        skill: id, name: SKILLS[id].name, weight: w, claimed, verified: v,
        deficit: w * (MAX_LEVEL - v),
        reason: claimed && v === 0 ? "Claimed, but nothing proves it"
              : claimed > v ? `Claimed level ${claimed}, evidence supports ${v}`
              : v > 0 ? `Level ${v} of ${MAX_LEVEL} — needs harder proof`
              : "Not started"
      });
    }
  });
  gaps.sort((a, b) => b.deficit - a.deficit);

  const skillPart = totalW ? earnedW / totalW : 0;
  const evidencePart = skills.length ? verifiedSkills / skills.length : 0;

  const acceptedLedger = (state.ledger || []).filter(e => Number.isFinite(e.score) && e.score >= 60);
  const identityBits = [
    (acceptedLedger.filter(e => e.type !== "quiz").length >= 3) ? 1 : 0,
    state.ikigai.love.length > 0 && state.ikigai.paid.length > 0 ? 1 : 0,
    state.student.name && state.goal ? 1 : 0,
    (state.ikigai.needs.length > 0) ? 1 : 0
  ];
  const identityPart = identityBits.reduce((a, b) => a + b, 0) / identityBits.length;

  const now = Date.now(), month = 1000 * 60 * 60 * 24 * 30;
  const recent = acceptedLedger.filter(e => { const age = now - new Date(e.at).getTime(); return age >= 0 && age < month; }).length;
  const momentumPart = Math.min(1, recent / 3);

  const score = Math.max(0, Math.min(100, Math.round(100 * (0.55 * skillPart + 0.20 * evidencePart + 0.15 * identityPart + 0.10 * momentumPart))));

  return {
    score,
    roleId,
    roleName: role.name,
    parts: {
      skill: Math.round(skillPart * 100),
      evidence: Math.round(evidencePart * 100),
      identity: Math.round(identityPart * 100),
      momentum: Math.round(momentumPart * 100)
    },
    gaps,
    verifiedSkills,
    totalSkills: skills.length,
    next: opts.light ? [] : nextActions(state, gaps, index)
  };
}

export function readiness(state, opts = {}) {
  return readinessFromIndex(state, opts, evidenceIndex(state));
}

const IMPACT_NOTE = "Illustrative static estimate only; not a guaranteed readiness-score gain.";

export function nextActions(state, gaps, index) {
  const role = ROLES[state.goal] || ROLES.data_analyst;
  const currentIndex = index || evidenceIndex(state);
  const g = gaps || readinessFromIndex(state, { light: true }, currentIndex).gaps;
  const actions = [];

  const top = g[0];
  if (top) {
    const s = SKILLS[top.skill];
    actions.push({
      kind: "skill", skill: top.skill,
      title: top.verified === 0 && top.claimed > 0 ? `Prove ${top.name} — or drop the claim` : `Close the ${top.name} gap`,
      detail: `${s.res}. One deliverable, reviewed against a rubric. ${IMPACT_NOTE}`,
      impactNote: IMPACT_NOTE,
      impact: Math.round(top.deficit * 100 / Object.values(role.skills).reduce((a, b) => a + b, 0) / MAX_LEVEL * 1.4),
      eta: `${s.hrs}h`, to: "verify"
    });
  }
  if (g[1]) {
    actions.push({
      kind: "build", skill: g[1].skill,
      title: `Build one artefact that uses ${SKILLS[g[1].skill].name}`,
      detail: `A project with a public link beats six certificates with none. ${IMPACT_NOTE}`,
      impactNote: IMPACT_NOTE,
      impact: 6, eta: "1 weekend", to: "showcase"
    });
  }
  const eligible = OPPORTUNITIES.filter(o => (state.student.year >= o.year[0] && state.student.year <= o.year[1]));
  if (eligible.length) {
    actions.push({
      kind: "apply",
      title: `${eligible.length} sample opportunities match your year`,
      detail: `Sample to check: ${eligible[0].title} (${eligible[0].org}). Verify the official listing and deadline. ${IMPACT_NOTE}`,
      impactNote: IMPACT_NOTE,
      impact: 3, eta: "20 min", to: "opportunities"
    });
  }
  if (!state.student.name) {
    actions.unshift({ kind: "setup", title: "Set your goal and Ikigai map", detail: "Everything below is computed from these two things.", impact: 0, eta: "4 min", to: "discover" });
  }
  return actions;
}

/* ---------------- roadmap ---------------- */

export function roadmap(state) {
  const r = readiness(state);
  const gaps = r.gaps.slice(0, 6);
  const role = ROLES[r.roleId];
  const chunks = [[], [], [], []];
  gaps.forEach((g, i) => chunks[Math.min(3, Math.floor(i / 1.6))].push(g));

  const phases = [
    { id: "p1", weeks: "Weeks 1–2", title: "Close the base gaps", intent: "Remove claims you cannot defend, then earn the two cheapest proofs." },
    { id: "p2", weeks: "Weeks 3–4", title: "Ship one real artefact", intent: `One project that uses at least three ${role.name} skills, with a public link.` },
    { id: "p3", weeks: "Weeks 5–6", title: "Make it visible", intent: "Portfolio page, verified-only resume, one mock interview." },
    { id: "p4", weeks: "Weeks 7–8", title: "Convert", intent: "Apply to matched roles. Every rejection becomes a gap update." }
  ];
  return phases.map((p, i) => ({
    ...p,
    progress: chunks[i].length ? Math.round(100 * chunks[i].filter(g => g.verified >= MAX_LEVEL).length / chunks[i].length) : 0,
    tasks: chunks[i].map(g => ({
      skill: g.skill, name: SKILLS[g.skill].name, reason: g.reason,
      done: g.verified >= MAX_LEVEL
    }))
  }));
}

/* ---------------- matching ---------------- */

function matchOpportunityFromIndex(state, op, index) {
  const skills = op.skills || [];
  const levels = new Map(skills.map(s => [s, verifiedLevelFromIndex(state, s, index)]));
  const met = skills.filter(s => levels.get(s) >= 2);
  const partial = skills.filter(s => !met.includes(s) && (levels.get(s) === 1 || state.claims[s]));
  const yearOk = state.student.year >= op.year[0] && state.student.year <= op.year[1];
  const pct = Math.max(0, Math.min(100, Math.round(100 * (met.length + 0.4 * partial.length) / Math.max(1, skills.length))));
  let status = "not-yet";
  if (!yearOk) status = "year";
  else if (met.length >= Math.ceil(skills.length * 0.66)) status = "eligible";
  else if (met.length + partial.length >= Math.ceil(skills.length * 0.66)) status = "close";
  return { ...op, match: pct, status, met, partial, missing: skills.filter(s => !met.includes(s)) };
}

export function matchOpportunity(state, op) {
  return matchOpportunityFromIndex(state, op, evidenceIndex(state));
}

/* ---------------- local employers ---------------- */

/**
 * How close the student is to a specific Hyderabad employer's hiring bar:
 * the four heaviest skills of that employer's main role, scored off verified
 * evidence only. Same maths as matchOpportunity, no invented keywords.
 */
function employerFitFromIndex(state, emp, index) {
  const roleId = (emp.roles || []).find(r => ROLES[r]) || "data_analyst";
  const role = ROLES[roleId];
  const skills = Object.entries(role.skills).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([s]) => s);
  const levels = new Map(skills.map(s => [s, verifiedLevelFromIndex(state, s, index)]));
  const met = skills.filter(s => levels.get(s) >= 2);
  const partial = skills.filter(s => !met.includes(s) && (levels.get(s) === 1 || (state.claims[s] || 0) > 0));
  const pct = Math.round(100 * (met.length + 0.4 * partial.length) / Math.max(1, skills.length));
  return {
    roleId, roleName: role.name,
    match: Math.max(0, Math.min(100, pct)),
    met,
    partial,
    missing: skills.filter(s => !met.includes(s))
  };
}

export function employerFit(state, emp) {
  return employerFitFromIndex(state, emp, evidenceIndex(state));
}

/** The whole directory, ranked by what this student can actually prove. */
export function employerBoard(state, list = HYDERABAD) {
  const index = evidenceIndex(state);
  return list
    .map(e => ({ ...e, fit: employerFitFromIndex(state, e, index) }))
    .sort((a, b) => b.fit.match - a.fit.match || (b.openings || 0) - (a.openings || 0) || a.name.localeCompare(b.name));
}

export { HYDERABAD, HYDERABAD_SOURCE };

/* ---------------- identity ---------------- */

export function resumeModel(state) {
  const index = evidenceIndex(state);
  const r = readinessFromIndex(state, {}, index);
  const role = ROLES[r.roleId];
  const ledger = state.ledger || [];
  const verified = ledger.filter(e => Number.isFinite(Number(e.score)) && Number(e.score) >= 60);
  const rejected = ledger.filter(e => !Number.isFinite(Number(e.score)) || Number(e.score) < 60);
  const skills = Object.entries(role.skills)
    .map(([id]) => ({ id, name: SKILLS[id].name, level: verifiedLevelFromIndex(state, id, index), claimed: state.claims[id] || 0 }))
    .filter(s => s.level > 0)
    .sort((a, b) => b.level - a.level);
  return { student: state.student, role, score: r.score, verified, rejected, skills };
}

/* ---------------- misc ---------------- */

export function uid(prefix = "e") {
  return prefix + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}

export function fmtDate(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "—";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

export function daysLeft(iso) {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
}

/* ---------------- discover flow ---------------- */

const CIRCLE_ORDER = ["love", "good", "needs", "paid"];
const normText = s => " " + String(s || "").toLowerCase().replace(/[^a-z0-9+# ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function hitKeyword(norm, kw) {
  if (kw.includes(" ")) return norm.includes(" " + kw + " ");
  return new RegExp("(^| )" + escapeRe(kw) + "( |$)").test(norm);
}

/** Free-text answers typed into a circle. */
export function notes(state, circle) {
  return (state.notes && state.notes[circle]) || [];
}

/** Tags implied by the words the student actually typed. */
export function inferredTags(state, circle) {
  const found = new Set();
  for (const entry of notes(state, circle)) {
    const n = normText(entry);
    for (const [kw, tagId] of Object.entries(SYNONYMS)) {
      if (found.has(tagId)) continue;
      const t = tagById[tagId];
      if (!t || t.circle !== circle) continue;
      if (hitKeyword(n, kw)) found.add(tagId);
    }
  }
  return [...found];
}

/** Tapped chips plus everything inferred from typed answers. */
export function effectiveTags(state, circle) {
  return [...new Set([...(state.ikigai[circle] || []), ...inferredTags(state, circle)])];
}

/** How much real substance one circle has: 0-100. */
export function circleClarity(state, circle) {
  const n = notes(state, circle);
  const picked = (state.ikigai[circle] || []).length;
  const inferred = inferredTags(state, circle).length;
  const words = n.join(" ").split(/\s+/).filter(Boolean).length;
  const raw = Math.min(2, n.length) * 30
    + Math.max(0, Math.min(1, n.length - 2)) * 8
    + Math.min(3, picked) * 16
    + Math.min(3, inferred) * 11
    + Math.min(18, Math.round(words * 1.1));
  return Math.min(100, Math.round(raw));
}

/** Cumulative read of all four circles: clear, forming, confused. */
export function ikigaiReport(state) {
  const circles = {};
  CIRCLE_ORDER.forEach(k => {
    const entries = notes(state, k);
    const tags = effectiveTags(state, k);
    const clarity = circleClarity(state, k);
    circles[k] = {
      key: k, label: CIRCLES[k].label, short: CIRCLES[k].short, color: CIRCLES[k].color,
      entries, tags, picked: (state.ikigai[k] || []).length, inferred: inferredTags(state, k).length,
      clarity, state: clarity >= 70 ? "clear" : clarity >= 40 ? "forming" : "confused"
    };
  });
  CIRCLE_ORDER.forEach(k => {
    const c = circles[k];
    c.diagnosis = c.entries.length === 0 && c.picked === 0 ? "You have not said anything here yet."
      : c.entries.length === 0 ? "You tapped options but never said why — the reason is the actual signal."
      : c.entries.length === 1 ? "One sentence is a start. Add a second, different example."
      : c.tags.length === 0 ? "We could not map these words to a field. Name a task or a role."
      : c.state === "clear" ? "Enough here to build on."
      : "Close, but the examples are still generic.";
  });

  const mapped = CIRCLE_ORDER.filter(k => circles[k].clarity >= 40);
  const confused = CIRCLE_ORDER.filter(k => circles[k].state !== "clear").sort((a, b) => circles[a].clarity - circles[b].clarity);
  const clarity = Math.min(...CIRCLE_ORDER.map(k => circles[k].clarity));

  const pairs = Object.entries(ZONES).map(([key, z]) => ({
    key, label: z.label, note: z.note, pair: z.pair,
    score: Math.min(circles[z.pair[0]].clarity, circles[z.pair[1]].clarity)
  })).filter(p => p.score >= 35).sort((a, b) => b.score - a.score);

  let verdict;
  if (mapped.length === 0) {
    verdict = { key: "empty", tone: "warn", label: "Nothing mapped yet", note: "Click a circle and say it in your own words. One honest sentence per circle is enough to start." };
  } else if (clarity >= 70) {
    verdict = { key: "ikigai", tone: "ok", label: "Convergent", note: "All four circles have real substance. Your direction is coherent — the work now is proving it, not more thinking." };
  } else if (clarity >= 40) {
    verdict = { key: "partial", tone: "warn", label: "Mostly clear, one soft spot", note: `${circles[confused[0]].short} is the thinnest circle. That one gap is usually where career confusion actually lives.` };
  } else {
    verdict = { key: "confused", tone: "bad", label: "Genuinely unclear", note: `${circles[confused[0]].short} has almost nothing behind it. Fill that before choosing a path — a roadmap built on a guess is a guess with dates.` };
  }

  return { circles, order: CIRCLE_ORDER, mapped, confused, pairs, verdict, clarity, ready: clarity >= 40 };
}

/** Concrete paths, ranked from the cumulative read. */
export function pathOptions(state) {
  const rep = ikigaiReport(state);
  const index = evidenceIndex(state);
  return Object.entries(ROLES).map(([id, role]) => {
    const fit = ikigaiFit(state, id);
    const matched = CIRCLE_ORDER
      .map(k => ({ k, hits: rep.circles[k].tags.filter(t => ((tagById[t] || {}).roles || {})[id] >= 2).length }))
      .filter(x => x.hits > 0).map(x => CIRCLES[x.k].short);
    const top = Object.entries(role.skills).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([s]) => SKILLS[s].name);
    const gaps = Object.keys(role.skills).filter(s => verifiedLevelFromIndex(state, s, index) < 2).length;
    return {
      id, name: role.name, blurb: role.blurb, fit: fit.fit, circles: fit.circles,
      why: matched.length ? `Matches your ${matched.join(" + ").toLowerCase()} answers` : "Only a weak match on the four circles",
      firstStep: `Start with ${top.join(" and ")} — one deliverable each.`,
      pay: role.pay, demand: role.demand, gaps
    };
  }).sort((a, b) => b.fit - a.fit);
}

const PLAN_STAGES = ["Starting from zero", "Learning the basics", "Built something small", "Already interned", "Already earning"];
const PLAN_PHASES = ["Foundation", "Foundation", "Building", "Proving", "Proving"];
const BLOCKER_FIX = [
  { title: "Stop browsing, follow the order", detail: "Your roadmap already sorts gaps by weight ÷ effort. Do week 1 only — no new course, no new tab." },
  { title: "One artefact, one deadline", detail: "Scope it down until finishing is the only possible outcome, then commit the link before it feels ready." },
  { title: "Get a number on it", detail: "Submit the artefact for rubric scoring. A score with no audience still beats silence." },
  { title: "Rehearse three stories", detail: "Pick three evidence items and write a STAR answer for each. Interviews reward specifics, not vocabulary." }
];

/** Registration answers -> an honest, scoped plan. */
export function progressPlan(state) {
  const path = state.path || {};
  const roleId = ROLES[path.roleId] ? path.roleId : ROLES[state.goal] ? state.goal : "data_analyst";
  const role = ROLES[roleId];
  const ans = path.answers || {};
  const pick = (id, fallback) => {
    const q = PROGRESS_QUESTIONS.find(x => x.id === id);
    if (!q || !Number.isInteger(ans[id]) || ans[id] < 0 || ans[id] >= q.options.length) return fallback;
    return q.values ? q.values[ans[id]] : ans[id];
  };
  const stageIdx = pick("stage", 0);
  const proofIdx = pick("proof", 0);
  const blockerIdx = pick("blocker", 0);
  const hours = Math.max(2, Number(pick("hours", 5)) || 5);
  const horizon = Math.max(2, Number(pick("horizon", 8)) || 8);

  const r = readiness({ ...state, goal: roleId });
  let needed = 0;
  // Full study/build time for each open gap — not a weighted share, or the estimate lies.
  r.gaps.slice(0, 5).forEach(g => { needed += (SKILLS[g.skill].hrs + 4) * ((MAX_LEVEL - g.verified) / MAX_LEVEL); });
  if (proofIdx === 0) needed += 6;
  const weeks = Math.max(2, Math.ceil(needed / hours));

  const firstThree = r.gaps.slice(0, 3).map(g => ({
    title: g.verified === 0 && g.claimed > 0 ? `Prove or drop ${g.name}` : `Take ${g.name} to level 2`,
    detail: `${SKILLS[g.skill].res} · about ${SKILLS[g.skill].hrs}h`,
    to: "verify"
  }));
  if (firstThree.length === 0) firstThree.push({ title: `Apply to ${role.name} roles this week`, detail: "Every listed skill is already proven. The bottleneck is applications, not learning.", to: "opportunities" });
  if (blockerIdx === 1) firstThree.unshift({ title: "Set one deadline you cannot move", detail: `Ship a single artefact in ${Math.max(7, Math.round(hours * 2))} days — small enough that finishing is the only option.`, to: "verify" });

  return {
    roleId, roleName: role.name,
    stageLabel: PLAN_STAGES[stageIdx] || PLAN_STAGES[0],
    phase: PLAN_PHASES[stageIdx] || "Foundation",
    weeks, hours, horizon, gaps: r.gaps.length,
    firstThree: firstThree.slice(0, 3),
    blocker: BLOCKER_FIX[blockerIdx] || BLOCKER_FIX[0],
    expectation: `At ${hours}h a week this path closes in about ${weeks} weeks${weeks <= horizon ? ` — inside your ${horizon}-week window.` : `, which is ${weeks - horizon} week${weeks - horizon === 1 ? "" : "s"} past your ${horizon}-week window. Trim scope or extend the timeline; this estimate does not assume either.`}`,
    truth: proofIdx === 0
      ? "Nothing of yours is public yet. That single fact outranks every line of this plan: publish one artefact before week three."
      : "You already have something clickable. Keep it current instead of starting a fifth project."
  };
}
