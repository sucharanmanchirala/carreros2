// Pure local career guidance extracted from the application shell.
import * as K from "./kernel.js";
import { ROLES, SKILLS, OPPORTUNITIES } from "./data.js";

/** Build the weekly brief from an already-computed readiness result. */
export function localBrief(readiness) {
  const g = readiness.gaps[0];
  if (!g) return "Every role skill is proven. This week: apply to three matched roles and prepare two project walkthroughs.";
  return `Your top weighted proof gap this week is ${g.name}. ${g.reason}. Start with ${SKILLS[g.skill].res}, then submit one inspectable artefact. Any readiness change depends on its rubric result and your claim level; it is not a promised point gain.`;
}

/** Return the first open roadmap task and highest-priority sample internship for state. */
export function agentNextSteps(state) {
  const phases = K.roadmap(state);
  const phase = phases.find(item => item.tasks.some(task => !task.done));
  const task = phase?.tasks.find(item => !item.done);
  const rank = { eligible: 0, close: 1, "not-yet": 2, year: 3 };
  const sampleInternship = OPPORTUNITIES.filter(item => item.type === "Internship")
    .map(item => K.matchOpportunity(state, item))
    .sort((a, b) => (rank[a.status] ?? 9) - (rank[b.status] ?? 9) || b.match - a.match)[0];
  return {
    nextRoadmapTask: task ? { phase: phase.weeks, title: task.name, skill: task.skill, resource: SKILLS[task.skill]?.res || "" } : null,
    sampleInternship: sampleInternship ? { title: sampleInternship.title, org: sampleInternship.org, match: Math.min(100, sampleInternship.match), status: sampleInternship.status, deadline: sampleInternship.deadline } : null
  };
}

/** Return the same career-agent context shape used by the application shell. */
export function agentContext(state) {
  const r = K.readiness(state);
  return {
    name: state.student.name, goal: ROLES[r.roleId].name, score: r.score, parts: r.parts,
    gaps: r.gaps.slice(0, 4).map(g => ({ skill: g.name, claimed: g.claimed, verified: g.verified, reason: g.reason })),
    verifiedSkills: r.verifiedSkills, totalSkills: r.totalSkills, evidence: state.ledger.length,
    ikigai: K.ikigaiDiagnosis(state).label,
    ...agentNextSteps(state)
  };
}

/** Produce deterministic local guidance without changing the supplied career state. */
export function localReply(state, question) {
  const r = K.readiness(state);
  const g = r.gaps[0];
  const ql = question.toLowerCase();
  const nextSteps = agentNextSteps(state);
  if (/why|score|ready|readiness/.test(ql)) {
    return `You are at ${r.score}%. The breakdown: skills ${r.parts.skill}%, evidence ${r.parts.evidence}%, identity ${r.parts.identity}%, momentum ${r.parts.momentum}%.\n\nThe bottleneck is ${g ? g.name : "nothing"} — ${g ? g.reason.toLowerCase() : ""}. Skills carry 55% of the score, so an unproven skill costs you twice: once in the skill term, once in evidence coverage.`;
  }
  if (/week|plan|next|do/.test(ql)) {
    const task = nextSteps.nextRoadmapTask;
    return `${task ? `Roadmap ${task.phase}: ${task.title}.` : g ? `This week: ${g.name}.` : "This week: apply."}\n\n1. ${task?.resource || (g ? SKILLS[g.skill].res : "Shortlist three roles")}\n2. Ship one artefact and submit the link for verification\n3. Update the claim matrix honestly — drop anything you cannot defend\n\nThe roadmap reorders itself the moment a new item is verified.`;
  }
  if (/intern|job|apply|select/.test(ql)) {
    const task = nextSteps.nextRoadmapTask;
    const lead = nextSteps.sampleInternship;
    return `Recruiters do not read claims, they click links. Right now ${r.verifiedSkills} of ${r.totalSkills} role skills are backed by evidence.\n\nNext roadmap step: ${task ? `${task.title} — ${task.resource}` : "build one inspectable artefact for your largest gap"}. ${lead ? `One sample internship to verify: ${lead.title} at ${lead.org}, ${lead.match}% CareerOS skill match, sample deadline ${lead.deadline}. This is not a confirmed vacancy; check the official listing and its eligibility rules.` : "Confirm current listings and eligibility directly with employers."}`;
  }
  if (/portfolio|recruiter|review/.test(ql)) {
    const items = state.ledger.filter(e => e.score >= 60).length;
    return `As a recruiter I see ${items} rubric-scored evidence item${items === 1 ? "" : "s"} and a ${r.score}% readiness claim I can audit.\n\nWhat is missing: a one-line problem statement per project, and a result with a number in it. "Built a dashboard" is a task. "Cut a shop's stock-out checks from 2 hours to 10 minutes" is evidence.`;
  }
  return `Here is your career readout: ${r.score}% ready for ${ROLES[r.roleId].name}, ${r.verifiedSkills}/${r.totalSkills} skills proven.\n\nBiggest lever: ${g ? `${g.name} (${g.reason.toLowerCase()})` : "apply to the matched roles"}. Ask me "what should I do this week" for the concrete plan.`;
}
