import { expect, test } from "bun:test";
import * as K from "../public/kernel.js";
import { SKILLS } from "../public/data.js";
import { agentContext, agentNextSteps, localBrief, localReply } from "../public/career-agent.js";

function emptyState() {
  const state = K.emptyState();
  state.student = { name: "", branch: "", year: 2, college: "", city: "" };
  state.goal = "";
  state.ikigai = { love: [], good: [], needs: [], paid: [] };
  state.claims = {};
  state.ledger = [];
  return state;
}

function seededLikeState() {
  const state = K.emptyState();
  const daysAgo = days => new Date(Date.now() - days * 86400000).toISOString();
  state.student = { name: "Ananya Reddy", branch: "B.Tech CSE", year: 3, college: "ACE Engineering College", city: "Hyderabad" };
  state.goal = "data_analyst";
  state.ikigai = { love: ["l_patterns", "l_explain"], good: ["g_math", "g_comm"], needs: ["n_access", "n_smallbiz"], paid: ["p_analytics"] };
  state.notes = {
    love: ["I keep opening spreadsheets to find patterns in college attendance data", "Explaining a chart to a friend until it finally clicks for them"],
    good: ["Math and logic were never the problem — probability is my strongest paper"],
    needs: ["Students in my college have nobody to tell them what to actually learn"],
    paid: ["Data and analytics roles are the ones I keep applying to"]
  };
  state.claims = { sql: 3, python: 2, statistics: 1, dataviz: 2, excel: 2, storytelling: 1 };
  state.ledger = [
    { id: "e1", title: "Kirana sales dashboard", type: "project", skills: ["dataviz", "excel"], score: 78, at: daysAgo(22) },
    { id: "e2", title: "Attendance data cleanup scripts", type: "project", skills: ["python"], score: 66, at: daysAgo(14) },
    { id: "e3", title: "SQL 50-query challenge", type: "quiz", skills: ["sql"], score: 58, at: daysAgo(6) }
  ];
  return state;
}

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

test("localBrief preserves both the top-gap and no-gap messages", () => {
  const gap = { name: "SQL", reason: "Not started", skill: "sql" };
  expect(localBrief({ gaps: [gap] })).toBe(
    `Your top weighted proof gap this week is SQL. Not started. Start with ${SKILLS.sql.res}, then submit one inspectable artefact. Any readiness change depends on its rubric result and your claim level; it is not a promised point gain.`
  );
  expect(localBrief({ gaps: [] })).toBe("Every role skill is proven. This week: apply to three matched roles and prepare two project walkthroughs.");
});

test("next steps use the first open roadmap task and rank sample internships by status then match", () => {
  const state = seededLikeState();
  expect(agentNextSteps(state)).toEqual({
    nextRoadmapTask: { phase: "Weeks 1–2", title: "SQL", skill: "sql", resource: SKILLS.sql.res },
    sampleInternship: { title: "Data Analyst Intern", org: "Swiggy", match: 80, status: "eligible", deadline: "2026-12-28" }
  });
});

test("agentContext keeps the existing output shape and every pure function leaves state unchanged", () => {
  const state = deepFreeze(seededLikeState());
  const before = structuredClone(state);
  const readiness = K.readiness(state);
  const context = agentContext(state);
  expect(Object.keys(context)).toEqual([
    "name", "goal", "score", "parts", "gaps", "verifiedSkills", "totalSkills", "evidence", "ikigai", "nextRoadmapTask", "sampleInternship"
  ]);
  expect(context).toEqual({
    name: "Ananya Reddy",
    goal: "Data Analyst",
    score: readiness.score,
    parts: readiness.parts,
    gaps: readiness.gaps.slice(0, 4).map(g => ({ skill: g.name, claimed: g.claimed, verified: g.verified, reason: g.reason })),
    verifiedSkills: readiness.verifiedSkills,
    totalSkills: readiness.totalSkills,
    evidence: 3,
    ikigai: K.ikigaiDiagnosis(state).label,
    ...agentNextSteps(state)
  });
  localBrief(readiness);
  agentNextSteps(state);
  localReply(state, "Why is my readiness low?");
  expect(state).toEqual(before);
});

test("localReply preserves exact text for every reply branch", () => {
  const state = seededLikeState();
  const readiness = K.readiness(state);
  const steps = agentNextSteps(state);

  expect(localReply(state, "Why is my readiness low?")).toBe(
    `You are at ${readiness.score}%. The breakdown: skills ${readiness.parts.skill}%, evidence ${readiness.parts.evidence}%, identity ${readiness.parts.identity}%, momentum ${readiness.parts.momentum}%.\n\nThe bottleneck is ${readiness.gaps[0].name} — ${readiness.gaps[0].reason.toLowerCase()}. Skills carry 55% of the score, so an unproven skill costs you twice: once in the skill term, once in evidence coverage.`
  );
  expect(localReply(state, "What should I do this week?")).toBe(
    `Roadmap ${steps.nextRoadmapTask.phase}: ${steps.nextRoadmapTask.title}.\n\n1. ${steps.nextRoadmapTask.resource}\n2. Ship one artefact and submit the link for verification\n3. Update the claim matrix honestly — drop anything you cannot defend\n\nThe roadmap reorders itself the moment a new item is verified.`
  );
  expect(localReply(state, "internship")).toBe(
    `Recruiters do not read claims, they click links. Right now ${readiness.verifiedSkills} of ${readiness.totalSkills} role skills are backed by evidence.\n\nNext roadmap step: ${steps.nextRoadmapTask.title} — ${steps.nextRoadmapTask.resource}. One sample internship to verify: ${steps.sampleInternship.title} at ${steps.sampleInternship.org}, ${steps.sampleInternship.match}% CareerOS skill match, sample deadline ${steps.sampleInternship.deadline}. This is not a confirmed vacancy; check the official listing and its eligibility rules.`
  );
  expect(localReply(state, "Review my portfolio like a recruiter")).toBe(
    `As a recruiter I see 2 rubric-scored evidence items and a ${readiness.score}% readiness claim I can audit.\n\nWhat is missing: a one-line problem statement per project, and a result with a number in it. "Built a dashboard" is a task. "Cut a shop's stock-out checks from 2 hours to 10 minutes" is evidence.`
  );
  expect(localReply(state, "Give me a career overview")).toBe(
    `Here is your career readout: ${readiness.score}% ready for Data Analyst, ${readiness.verifiedSkills}/${readiness.totalSkills} skills proven.\n\nBiggest lever: ${readiness.gaps[0].name} (${readiness.gaps[0].reason.toLowerCase()}). Ask me "what should I do this week" for the concrete plan.`
  );
});

test("reply branch priority stays why, week, internship, portfolio, then fallback", () => {
  const state = seededLikeState();
  const readiness = K.readiness(state);
  expect(localReply(state, "Why should I plan an internship portfolio review?")).toStartWith(`You are at ${readiness.score}%.`);
  expect(localReply(state, "Plan an internship portfolio review")).toStartWith("Roadmap Weeks 1–2: SQL.");
  expect(localReply(state, "Internship portfolio review")).toStartWith("Recruiters do not read claims");
  expect(localReply(state, "A portfolio review")).toStartWith("As a recruiter I see");
  expect(localReply(state, "Tell me something unusual")).toStartWith("Here is your career readout:");
});

test("an empty no-goal state still uses the kernel's default role and deterministic fallback roadmap", () => {
  const state = emptyState();
  const readiness = K.readiness(state);
  expect(agentContext(state).goal).toBe("Data Analyst");
  expect(localBrief(readiness)).toContain("Your top weighted proof gap this week is SQL.");
  expect(localReply(state, "What should I do this week?")).toContain("Roadmap Weeks 1–2: SQL.");
  expect(localReply(state, "Tell me something unusual")).toContain("0% ready for Data Analyst, 0/6 skills proven.");
});

test("existing unanchored prompt matching and uppercase handling remain unchanged", () => {
  const state = seededLikeState();
  expect(localReply(state, "readout")).toStartWith("Roadmap Weeks 1–2: SQL.");
  expect(localReply(state, "WHY IS MY SCORE LOW?")).toBe(localReply(state, "why is my score low?"));
  expect(localReply(state, "")).toStartWith("Here is your career readout:");
});

test("fully evidenced skills retain the existing no-gap guidance", () => {
  const state = seededLikeState();
  state.claims = { sql: 3, python: 3, statistics: 3, dataviz: 3, excel: 3, storytelling: 3 };
  state.ledger = [{ id: "complete", title: "Complete work", type: "project", skills: Object.keys(state.claims), score: 85, at: new Date().toISOString() }];
  expect(localBrief(K.readiness(state))).toBe("Every role skill is proven. This week: apply to three matched roles and prepare two project walkthroughs.");
  expect(localReply(state, "Tell me something unusual")).toContain("Biggest lever: apply to the matched roles.");
});
