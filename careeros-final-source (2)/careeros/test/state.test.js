import { test, expect } from "bun:test";
import { emptyState, progressPlan } from "../public/kernel.js";
import {
  STATE_KEY,
  decodeShareToken,
  hydrateShare,
  hydrateState,
  loadState,
  saveState
} from "../public/state.js";

const iso = "2026-11-30T12:34:56.000Z";
const baseState = () => ({
  ...emptyState(),
  student: { name: "", branch: "", year: 2, college: "", city: "" },
  goal: "",
  ikigai: { love: [], good: [], needs: [], paid: [] },
  notes: { love: [], good: [], needs: [], paid: [] },
  claims: {},
  ledger: [],
  seen: {}
});

const validEvidence = (overrides = {}) => ({
  id: "e-test",
  title: "Unicode café dashboard",
  type: "project",
  url: "https://example.com/work",
  skills: ["sql", "python"],
  score: 78,
  at: iso,
  verdict: "Solid",
  rubric: [["Problem clarity", 82], ["Technical depth", 74]],
  ...overrides
});

function tokenFor(payload) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

test("unversioned legacy state migrates while preserving valid user data", () => {
  const legacy = {
    student: { name: "Ananya Reddy", branch: "B.Tech CSE", year: 3, college: "ACE Engineering College", city: "Hyderabad" },
    goal: "data_analyst",
    ikigai: { love: ["l_patterns", "l_explain"], good: ["g_math"], needs: ["n_access"], paid: ["p_analytics"] },
    notes: { love: ["Patterns in messy data"], good: ["Math and logic"], needs: [], paid: ["Data roles"] },
    claims: { sql: 3, python: 2, invalid_skill: 3 },
    ledger: [validEvidence()],
    seen: { onboarded: true, published: true, discoverStep: "register", focus: "good", focusInput: true, oppFilter: "internship" },
    path: { roleId: "data_analyst", answers: { stage: 2, proof: 1, hours: 2, horizon: 1, blocker: 0 }, plan: { roleName: "FORGED", weeks: 9999 } },
    createdAt: iso
  };
  const state = hydrateState(legacy, baseState());

  expect(state.schemaVersion).toBe(2);
  expect(state.student).toEqual(legacy.student);
  expect(state.goal).toBe("data_analyst");
  expect(state.ikigai.love).toEqual(["l_patterns", "l_explain"]);
  expect(state.notes.love).toEqual(["Patterns in messy data"]);
  expect(state.claims.sql).toBe(3);
  expect(state.claims.invalid_skill).toBeUndefined();
  expect(state.ledger).toEqual([validEvidence()]);
  expect(state.seen).toEqual(legacy.seen);
  expect(state.path.roleId).toBe("data_analyst");
  expect(state.path.answers).toEqual({ stage: 2, proof: 1, hours: 2, horizon: 1, blocker: 0 });
  expect(state.path.plan.roleName).not.toBe("FORGED");
  expect(state.path.plan.weeks).not.toBe(9999);
  expect(state.path.plan).toEqual(progressPlan(state));
  expect(state.createdAt).toBe(iso);
});

test("explicit empty arrays stay empty instead of reviving fallback demo evidence", () => {
  const fallback = baseState();
  fallback.ledger = [validEvidence({ id: "demo" })];
  fallback.ikigai.love = ["l_patterns"];
  fallback.notes.love = ["Fallback note"];
  const migrated = hydrateState({
    student: fallback.student,
    ikigai: { love: [], good: [], needs: [], paid: [] },
    notes: { love: [], good: [], needs: [], paid: [] },
    claims: {},
    ledger: []
  }, fallback);

  expect(migrated.ledger).toEqual([]);
  expect(migrated.ikigai.love).toEqual([]);
  expect(migrated.notes.love).toEqual([]);
});

test("malformed nested fields are dropped or replaced with safe defaults", () => {
  const damaged = {
    schemaVersion: 2,
    student: { name: { html: "<img>" }, branch: 17, year: 99, college: null, city: ["x"] },
    goal: "__proto__",
    ikigai: { love: ["l_patterns", "p_ai", {}, "l_patterns"], good: "bad", needs: ["n_access", 1], paid: null },
    notes: { love: ["valid note", 17, "", "x".repeat(1000)], good: { 0: "not an array" }, needs: null, paid: ["valid"] },
    claims: { sql: "3", python: 4, statistics: -1, dataviz: 0, excel: 1.5, toString: 2 },
    ledger: [
      validEvidence(),
      validEvidence({ id: "duplicate", type: "not-a-type" }),
      validEvidence({ id: "bad-url", url: "javascript:alert(1)" }),
      validEvidence({ id: "credentials", url: "https://user:pass@example.com" }),
      validEvidence({ id: "bad-score", score: Infinity }),
      validEvidence({ id: "bad-date", at: "yesterday" }),
      validEvidence({ id: "duplicate" }),
      validEvidence({ id: "bad-title", title: "   " })
    ],
    seen: { onboarded: "yes", intro: false, published: 1, focusInput: true, focus: "__proto__", discoverStep: "unknown", oppFilter: "data:image" },
    path: { roleId: "missing_role", answers: { stage: 999 } },
    createdAt: "not a date"
  };
  const state = hydrateState(damaged, baseState());

  expect(state.student).toEqual({ name: "", branch: "", year: 2, college: "", city: "" });
  expect(state.goal).toBe("");
  expect(state.ikigai).toEqual({ love: ["l_patterns"], good: [], needs: ["n_access"], paid: [] });
  expect(state.notes.love).toHaveLength(2);
  expect(state.notes.love[1]).toHaveLength(140);
  expect(state.notes.good).toEqual([]);
  expect(state.claims).toEqual({ dataviz: 0 });
  expect(state.ledger).toHaveLength(2);
  expect(state.ledger[0].id).toBe("e-test");
  expect(state.ledger[1].id).toBe("duplicate");
  expect(state.seen).toEqual({ intro: false, focusInput: true });
  expect(state.path).toBeNull();
  expect(state.createdAt).not.toBe("not a date");
});

test("prototype-pollution and unknown nested keys do not enter the hydrated state", () => {
  const parsed = JSON.parse(`{
    "schemaVersion":2,
    "__proto__":{"polluted":true},
    "student":{"name":"Safe","__proto__":{"admin":true}},
    "claims":{"sql":2,"__proto__":{"polluted":true},"constructor":3},
    "seen":{"onboarded":true,"__proto__":{"published":true},"admin":true},
    "ikigai":{"love":["l_patterns","__proto__"],"good":[],"needs":[],"paid":[]}
  }`);
  const state = hydrateState(parsed, baseState());

  expect(({}).polluted).toBeUndefined();
  expect(state.student.admin).toBeUndefined();
  expect(state.claims.sql).toBe(2);
  expect(state.claims.__proto__).toBeUndefined();
  expect(Object.getPrototypeOf(state.claims)).toBeNull();
  expect(state.seen).toEqual({ onboarded: true });
  expect(state.ikigai.love).toEqual(["l_patterns"]);
});

test("root shape and unsupported schema versions fail safely to the fallback", () => {
  const fallback = baseState();
  fallback.student.name = "Fallback student";
  for (const root of [null, [], "state", 12, false]) {
    expect(hydrateState(root, fallback).student.name).toBe("Fallback student");
  }
  expect(hydrateState({ schemaVersion: 3, student: { name: "Future" } }, fallback).student.name).toBe("Fallback student");
  expect(hydrateState({ schemaVersion: "2", student: { name: "Wrong type" } }, fallback).student.name).toBe("Fallback student");
  expect(hydrateState({ schemaVersion: 1, student: { name: "Legacy v1" } }, fallback).student.name).toBe("Legacy v1");
});

test("path plans are rederived from validated role and answers, and absent legacy plans stay null", () => {
  const source = {
    ...baseState(),
    goal: "data_analyst",
    path: { roleId: "fullstack", answers: { stage: 4, proof: 2, hours: 0, horizon: 9, blocker: 1, extra: 3 }, plan: { roleId: "admin", stageLabel: "TRUST ME", weeks: -400 } }
  };
  const state = hydrateState(source, baseState());
  expect(state.path.answers).toEqual({ stage: 4, proof: 2, hours: 0, blocker: 1 });
  expect(state.path.plan.roleId).toBe("fullstack");
  expect(state.path.plan.stageLabel).not.toBe("TRUST ME");
  expect(state.path.plan).toEqual(progressPlan(state));

  const withoutPlan = hydrateState({ ...source, path: { roleId: "fullstack", answers: { stage: 1 } } }, baseState());
  expect(withoutPlan.path.plan).toBeNull();
});

test("storage load/save use the versioned key and tolerate missing, huge, inaccessible, and quota-limited storage", () => {
  const fallback = baseState();
  fallback.student.name = "Fallback";
  expect(STATE_KEY).toBe("careeros.v1");
  expect(loadState(null, fallback).student.name).toBe("Fallback");
  expect(loadState({ getItem: () => "x".repeat(128 * 1024 + 1) }, fallback).student.name).toBe("Fallback");
  expect(loadState({ getItem: () => { throw new Error("denied"); } }, fallback).student.name).toBe("Fallback");

  let key;
  let raw;
  const storage = { setItem: (nextKey, value) => { key = nextKey; raw = value; }, getItem: () => raw };
  const state = baseState();
  state.student.name = "Saved";
  expect(saveState(storage, state)).toBe(true);
  expect(key).toBe(STATE_KEY);
  expect(JSON.parse(raw).schemaVersion).toBe(2);
  expect(loadState(storage, fallback).student.name).toBe("Saved");
  expect(saveState({ setItem: () => { throw new Error("quota"); } }, state)).toBe(false);
  expect(saveState(null, state)).toBe(false);
  expect(saveState(storage, { ...state, schemaVersion: 3 })).toBe(false);
});

test("share hydration and token decode preserve Unicode and return renderer-safe shapes", () => {
  const snapshot = {
    v: 1,
    n: "अनन्या 🌱",
    b: "B.Tech CSE",
    y: 3,
    c: "विश्वविद्यालय",
    ct: "हैदराबाद",
    r: "Data Analyst",
    s: 72,
    p: { skill: 81, evidence: 50, identity: 75, momentum: 33 },
    vs: 3,
    ts: 6,
    sk: [["डेटा विश्लेषण", 2], ["SQL", 3]],
    it: [{ t: "मेरा प्रोजेक्ट 🚀", s: 78, u: "https://example.com/portfolio", k: ["SQL", "डेटा"] }],
    d: "2026-12-03"
  };
  const decoded = decodeShareToken(tokenFor(snapshot));
  expect(decoded).toEqual(snapshot);
  expect(decoded.sk.every(item => Array.isArray(item) && item.length === 2 && typeof item[0] === "string")).toBe(true);
  expect(decoded.it.every(item => typeof item.t === "string" && Array.isArray(item.k))).toBe(true);
});

test("poisoned share structures are sanitized and unsafe URLs or tuples are not rendered", () => {
  const data = {
    v: 1,
    n: "<script>candidate</script>",
    y: 1000,
    s: NaN,
    p: { skill: { toString: "boom" }, evidence: Infinity, identity: -1, momentum: 25 },
    vs: 99999,
    ts: 2,
    sk: [["SQL", 2], ["bad", "3"], ["", 1], {}, ["SQL", 3]],
    it: [
      { t: "Safe title", s: 90, u: "https://user:pass@example.com/private", k: ["SQL", 3, {}, "<b>"] },
      { t: "No URL", s: 60, u: "javascript:alert(1)", k: "not-array" },
      { t: "Valid", s: 60, u: "https://example.org/", k: ["Works"] }
    ],
    d: "2026-02-31"
  };
  const safe = hydrateShare(data);
  expect(safe.broken).toBeUndefined();
  expect(safe.y).toBe(0);
  expect(safe.s).toBe(0);
  expect(safe.p).toEqual({ skill: 0, evidence: 0, identity: 0, momentum: 25 });
  expect(safe.vs).toBe(0);
  expect(safe.sk).toEqual([["SQL", 2]]);
  expect(safe.it).toEqual([{ t: "Valid", s: 60, u: "https://example.org/", k: ["Works"] }]);
  expect(safe.d).toBe("");
  expect(hydrateShare([])).toEqual({ broken: true });
  expect(hydrateShare({ ...data, v: 2 })).toEqual({ broken: true });
  expect(decodeShareToken("!not-base64!")).toEqual({ broken: true });
  expect(decodeShareToken("a".repeat(16 * 1024 + 1))).toEqual({ broken: true });
});
