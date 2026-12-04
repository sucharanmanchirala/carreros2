import { test, expect } from "bun:test";
import * as K from "../public/kernel.js";

const base = () => ({ ...K.emptyState(), goal: "data_analyst", claims: {}, ledger: [] });

test("a claim proves nothing on its own", () => {
  const s = base();
  s.claims.sql = 3;
  expect(K.verifiedLevel(s, "sql")).toBe(0);
});

test("a claim is capped by the strongest evidence behind it", () => {
  const s = base();
  s.claims.sql = 3;
  s.ledger = [{ id: "a", title: "t", skills: ["sql"], score: 55, type: "project" }];
  expect(K.verifiedLevel(s, "sql")).toBe(0); // Rejected (<60) ledger items remain visible but are not proof.
  expect(K.hasEvidence(s, "sql")).toBe(false);
  s.ledger = [{ id: "b", title: "t", skills: ["sql"], score: 60, type: "project" }];
  expect(K.verifiedLevel(s, "sql")).toBe(1); // The acceptance bar is inclusive at 60.
  s.ledger = [{ id: "c", title: "t", skills: ["sql"], score: 70, type: "project" }];
  expect(K.verifiedLevel(s, "sql")).toBe(2);
  s.ledger = [{ id: "d", title: "t", skills: ["sql"], score: 95, type: "project" }];
  expect(K.verifiedLevel(s, "sql")).toBe(3);
});

test("readiness never falls when evidence is added", () => {
  const s = base();
  s.claims.python = 3;
  const before = K.readiness(s).score;
  s.ledger = [{ id: "e", title: "t", skills: ["python"], score: 90, type: "project", at: new Date().toISOString() }];
  const after = K.readiness(s).score;
  expect(after).toBeGreaterThanOrEqual(before);
});

test("gaps name the reason a claim was not counted", () => {
  const s = base();
  s.claims.python = 3;
  const g = K.readiness(s).gaps.find(x => x.skill === "python");
  expect(g.reason).toBe("Claimed, but nothing proves it");
  expect(g.verified).toBe(0);
  expect(g.claimed).toBe(3);
});

test("roadmap progress is the share of verified tasks, not a hard-coded number", () => {
  const s = base();
  s.claims.python = 2;
  s.ledger = [{ id: "e", title: "t", skills: ["python"], score: 90, type: "project", at: new Date().toISOString() }];
  const phases = K.roadmap(s);
  expect(phases).toHaveLength(4);
  for (const p of phases) {
    const done = p.tasks.filter(t => t.done).length;
    expect(p.progress).toBe(p.tasks.length ? Math.round((100 * done) / p.tasks.length) : 0);
    expect(p.progress).toBeGreaterThanOrEqual(0);
    expect(p.progress).toBeLessThanOrEqual(100);
  }
});

test("the resume only prints what the ledger can defend", () => {
  const s = base();
  s.claims.python = 3;
  const m = K.resumeModel(s);
  expect(m.skills.find(x => x.id === "python")).toBeUndefined();
  s.ledger = [{ id: "e", title: "t", skills: ["python"], score: 70, type: "project", at: new Date().toISOString() }];
  const m2 = K.resumeModel(s);
  expect(m2.skills.find(x => x.id === "python").level).toBe(2);
});

test("free text is mapped to signals, and empty circles stay empty", () => {
  const s = base();
  s.notes = { love: ["I keep opening spreadsheets to find patterns"], good: [], needs: [], paid: [] };
  s.ikigai = { love: [], good: [], needs: [], paid: [] };
  expect(K.inferredTags(s, "love").length).toBeGreaterThan(0);
  expect(K.circleClarity(s, "love")).toBeGreaterThan(0);
  expect(K.circleClarity(s, "good")).toBe(0);
  expect(K.ikigaiReport(s).circles.good.state).toBe("confused");
});

test("opportunity status follows verified skills and the year gate", () => {
  const s = base();
  s.student.year = 3;
  const op = { title: "x", org: "y", skills: ["python", "sql"], year: [2, 4] };
  expect(K.matchOpportunity(s, op).status).toBe("not-yet");
  s.student.year = 1;
  expect(K.matchOpportunity(s, op).status).toBe("year");
  s.student.year = 3;
  s.claims.python = 2;
  s.claims.sql = 2;
  s.ledger = [
    { id: "1", title: "a", skills: ["python"], score: 90, type: "project", at: new Date().toISOString() },
    { id: "2", title: "b", skills: ["sql"], score: 90, type: "project", at: new Date().toISOString() }
  ];
  expect(K.matchOpportunity(s, op).status).toBe("eligible");
});
