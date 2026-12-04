import { describe, expect, test } from "bun:test";
import * as K from "../public/kernel.js";
import { PROGRESS_QUESTIONS, ROLES } from "../public/data.js";

const base = () => ({ ...K.emptyState(), goal: "data_analyst", claims: {}, ledger: [] });
const evidence = (id, score, skills) => ({
  id,
  title: `Proof ${id}`,
  type: "project",
  skills,
  score,
  at: new Date().toISOString()
});

const bounded = n => {
  expect(n).toBeGreaterThanOrEqual(0);
  expect(n).toBeLessThanOrEqual(100);
};

describe("evidence boundaries", () => {
  test("rejected evidence stays in the ledger but earns no level; accepted thresholds are inclusive", () => {
    const state = base();
    state.claims.sql = 3;
    for (const [score, expected] of [
      [59, 0], [60, 1], [61, 1],
      [64, 1], [65, 2], [66, 2],
      [81, 2], [82, 3], [83, 3]
    ]) {
      state.ledger = [evidence(`sql-${score}`, score, ["sql"])];
      expect(K.verifiedLevel(state, "sql")).toBe(expected);
      expect(K.hasEvidence(state, "sql")).toBe(score >= 60);
      expect(K.evidenceFor(state, "sql")).toHaveLength(1);
    }
  });

  test("claims cannot exceed the level earned from qualifying evidence", () => {
    const state = base();
    state.claims.python = 1;
    state.ledger = [evidence("high", 97, ["python"])];
    expect(K.verifiedLevel(state, "python")).toBe(1);

    state.claims.python = 3;
    state.ledger = [evidence("mid", 65, ["python"])];
    expect(K.verifiedLevel(state, "python")).toBe(2);

    state.claims.python = 1;
    expect(K.verifiedLevel(state, "python")).toBe(1);
    state.claims.python = 0;
    expect(K.verifiedLevel(state, "python")).toBe(0);
  });

  test("the exported index maps each skill to all items and its best accepted score", () => {
    const state = base();
    state.ledger = [
      evidence("rejected", 59, ["sql"]),
      evidence("accepted", 65, ["sql", "python"]),
      evidence("best", 82, ["sql"])
    ];
    const index = K.evidenceIndex(state);
    expect(index.get("sql").items).toHaveLength(3);
    expect(index.get("sql").accepted).toHaveLength(2);
    expect(index.get("sql").bestScore).toBe(82);
    expect(index.get("python").bestScore).toBe(65);
  });
});

describe("fresh per-calculation evidence", () => {
  test("ledger and claim edits are visible to readiness, matching, employers, paths, and resume", () => {
    const state = base();
    state.student.year = 3;
    state.claims.sql = 3;
    state.ledger = [evidence("sql", 90, ["sql"] )];
    const opportunity = { title: "SQL role", org: "Example", skills: ["sql"], year: [2, 4] };
    const employer = { name: "Example", roles: ["data_analyst"] };

    const readinessWithProof = K.readiness(state).score;
    expect(K.verifiedLevel(state, "sql")).toBe(3);
    expect(K.matchOpportunity(state, opportunity).match).toBe(100);
    expect(K.resumeModel(state).skills.some(skill => skill.id === "sql")).toBe(true);
    const withProof = K.pathOptions(state).find(path => path.id === "data_analyst");
    expect(withProof.gaps).toBe(5);
    expect(K.employerBoard(state, [employer])[0].fit.match).toBeGreaterThan(0);

    state.ledger[0].score = 59;
    expect(K.readiness(state).score).toBeLessThan(readinessWithProof);
    expect(K.verifiedLevel(state, "sql")).toBe(0);
    expect(K.hasEvidence(state, "sql")).toBe(false);
    expect(K.matchOpportunity(state, opportunity).match).toBe(40);
    expect(K.resumeModel(state).skills.some(skill => skill.id === "sql")).toBe(false);
    expect(K.pathOptions(state).find(path => path.id === "data_analyst").gaps).toBe(6);
    expect(K.employerBoard(state, [employer])[0].fit.match).toBeLessThan(25);

    state.ledger[0].score = 65;
    state.claims.sql = 1;
    const readinessWithLimitedClaim = K.readiness(state).score;
    expect(K.verifiedLevel(state, "sql")).toBe(1);
    expect(K.resumeModel(state).skills.find(skill => skill.id === "sql").level).toBe(1);
    state.claims.sql = 0;
    expect(K.readiness(state).score).toBeLessThan(readinessWithLimitedClaim);
    expect(K.verifiedLevel(state, "sql")).toBe(0);
    expect(K.matchOpportunity(state, opportunity).match).toBe(0);
  });
});

describe("opportunity match bounds", () => {
  test("a fully verified claimed skill is counted once, never as both met and partial", () => {
    const state = base();
    state.student.year = 3;
    state.claims.python = 3;
    state.claims.sql = 3;
    state.ledger = [evidence("python", 90, ["python"]), evidence("sql", 90, ["sql"])];
    const result = K.matchOpportunity(state, { title: "Analyst", skills: ["python", "sql"], year: [2, 4] });
    expect(result.match).toBe(100);
    expect(result.status).toBe("eligible");
    expect(result.met).toEqual(["python", "sql"]);
    expect(result.partial).toEqual([]);
    expect(result.missing).toEqual([]);
    bounded(result.match);
  });

  test("unproven claims can be partial but cannot overlap with met skills", () => {
    const state = base();
    state.student.year = 3;
    state.claims.python = 3;
    state.claims.sql = 2;
    state.ledger = [evidence("python", 82, ["python"])];
    const result = K.matchOpportunity(state, { title: "Analyst", skills: ["python", "sql"], year: [2, 4] });
    expect(result.met).toEqual(["python"]);
    expect(result.partial).toEqual(["sql"]);
    expect(result.match).toBe(70);
    bounded(result.match);
  });
});

describe("readiness boundaries", () => {
  test("every role stays in range both before and after every skill is proven", () => {
    for (const [roleId, role] of Object.entries(ROLES)) {
      const empty = base();
      empty.goal = roleId;
      const emptyResult = K.readiness(empty);
      bounded(emptyResult.score);
      for (const value of Object.values(emptyResult.parts)) bounded(value);

      const full = base();
      full.goal = roleId;
      full.student.name = "Test Student";
      full.claims = Object.fromEntries(Object.keys(role.skills).map(skill => [skill, 3]));
      full.ledger = Object.keys(role.skills).map((skill, i) => evidence(`${roleId}-${i}`, 90, [skill]));
      const fullResult = K.readiness(full);
      bounded(fullResult.score);
      for (const value of Object.values(fullResult.parts)) bounded(value);
      expect(fullResult.verifiedSkills).toBe(fullResult.totalSkills);
    }
  });

  test("next-action impacts are explicitly estimates, not promised gains", () => {
    const state = base();
    const action = K.readiness(state).next.find(item => item.impact > 0);
    expect(action.impactNote).toContain("static estimate");
    expect(action.impactNote).toContain("not a guaranteed");
    expect(action.detail).toContain(action.impactNote);
  });
});

describe("progress plan answers", () => {
  const answers = () => Object.fromEntries(PROGRESS_QUESTIONS.map(question => [question.id, 0]));

  test("every choice in every registration question produces valid, role-specific plan data", () => {
    const state = base();
    state.goal = "data_analyst";
    state.path = { roleId: "fullstack", answers: answers() };

    for (const question of PROGRESS_QUESTIONS) {
      for (let choice = 0; choice < question.options.length; choice++) {
        state.path.answers[question.id] = choice;
        const plan = K.progressPlan(state);
        expect(plan.roleId).toBe("fullstack");
        expect(plan.roleName).toBe(ROLES.fullstack.name);
        expect(Number.isFinite(plan.weeks)).toBe(true);
        expect(plan.weeks).toBeGreaterThanOrEqual(2);
        expect(plan.gaps).toBe(Object.keys(ROLES.fullstack.skills).length);

        if (question.id === "stage") {
          expect(plan.stageLabel).toBe(["Starting from zero", "Learning the basics", "Built something small", "Already interned", "Already earning"][choice]);
          expect(plan.phase).toBe(["Foundation", "Foundation", "Building", "Proving", "Proving"][choice]);
        } else if (question.id === "proof") {
          expect(plan.truth).toContain(choice === 0 ? "Nothing of yours is public yet" : "clickable");
        } else if (question.id === "hours") {
          expect(plan.hours).toBe(question.values[choice]);
        } else if (question.id === "horizon") {
          expect(plan.horizon).toBe(question.values[choice]);
          expect(plan.expectation).toContain(`${question.values[choice]}-week window`);
        } else if (question.id === "blocker") {
          expect(plan.blocker.title).toBe([
            "Stop browsing, follow the order",
            "One artefact, one deadline",
            "Get a number on it",
            "Rehearse three stories"
          ][choice]);
          if (choice === 1) expect(plan.firstThree[0].title).toBe("Set one deadline you cannot move");
        }
      }
    }
  });

  test("low available hours take at least as long as high hours, and horizon changes the estimate context", () => {
    const state = base();
    state.path = { roleId: "data_analyst", answers: answers() };
    state.path.answers.hours = 0;
    state.path.answers.horizon = 0;
    const low = K.progressPlan(state);
    state.path.answers.hours = 3;
    const high = K.progressPlan(state);
    expect(low.hours).toBe(3);
    expect(high.hours).toBe(12);
    expect(low.weeks).toBeGreaterThanOrEqual(high.weeks);

    state.path.answers.horizon = 2;
    const longerWindow = K.progressPlan(state);
    expect(longerWindow.weeks).toBe(high.weeks);
    expect(longerWindow.horizon).toBe(12);
    expect(longerWindow.expectation).not.toBe(high.expectation);
  });

  test("unknown role IDs and out-of-range answers use safe defaults", () => {
    const state = base();
    state.path = { roleId: "missing-role", answers: { stage: 99, proof: -1, hours: 99, horizon: 99, blocker: 99 } };
    state.goal = "fullstack";
    const validGoalPlan = K.progressPlan(state);
    expect(validGoalPlan.roleId).toBe("fullstack");
    state.goal = "missing-role";
    const plan = K.progressPlan(state);
    expect(plan.roleId).toBe("data_analyst");
    expect(plan.stageLabel).toBe("Starting from zero");
    expect(plan.hours).toBe(5);
    expect(plan.horizon).toBe(8);
    expect(plan.blocker.title).toBe("Stop browsing, follow the order");
  });
});
