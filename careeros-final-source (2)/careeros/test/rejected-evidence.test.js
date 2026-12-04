import { expect, test } from "bun:test";
import { emptyState, readiness, verifiedLevel } from "../public/kernel.js";
test("flagged evidence cannot inflate any readiness component", () => {
  const state = emptyState();
  state.goal = "data_analyst";
  state.student.name = "Student";
  state.claims.sql = 3;
  const before = readiness(state);
  state.ledger = Array.from({ length: 3 }, (_, i) => ({ id: `flag${i}`, title: "Flagged", type: "project", skills: ["sql"], score: 59, at: new Date().toISOString() }));
  expect(readiness(state).score).toBe(before.score);
  expect(readiness(state).parts).toEqual(before.parts);
  expect(verifiedLevel(state, "sql")).toBe(0);
});
