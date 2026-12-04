import { describe, expect, test } from "bun:test";
import { HYDERABAD, HYDERABAD_SOURCE } from "../public/hyderabad.js";
import { ROLES } from "../public/data.js";
import { employerBoard, employerFit, emptyState } from "../public/kernel.js";

const at = new Date().toISOString();

describe("Hyderabad directory", () => {
  test("is a real list, not a placeholder", () => {
    expect(HYDERABAD.length).toBeGreaterThanOrEqual(40);
  });

  test("every row has a name and a sector", () => {
    for (const e of HYDERABAD) {
      expect(typeof e.name).toBe("string");
      expect(e.name.length).toBeGreaterThan(1);
      expect(typeof e.sector).toBe("string");
      expect(e.sector.length).toBeGreaterThan(1);
    }
  });

  test("every role id exists in the role taxonomy", () => {
    for (const e of HYDERABAD) {
      expect(Array.isArray(e.roles)).toBe(true);
      expect(e.roles.length).toBeGreaterThan(0);
      for (const r of e.roles) expect(Object.keys(ROLES)).toContain(r);
    }
  });

  test("names are unique", () => {
    expect(new Set(HYDERABAD.map(e => e.name)).size).toBe(HYDERABAD.length);
  });

  test("domains are bare hosts, never invented schemes", () => {
    for (const e of HYDERABAD) {
      if (e.domain === null || e.domain === undefined) continue;
      expect(e.domain).toMatch(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/);
      expect(e.domain).not.toContain("://");
      expect(e.domain).not.toContain("/");
    }
  });

  test("opening counts, when present, are positive integers", () => {
    for (const e of HYDERABAD) {
      if (e.openings === undefined || e.openings === null) continue;
      expect(Number.isInteger(e.openings)).toBe(true);
      expect(e.openings).toBeGreaterThan(0);
    }
  });

  test("attributes the source honestly", () => {
    expect(HYDERABAD_SOURCE.url.startsWith("https://")).toBe(true);
    expect(HYDERABAD_SOURCE.url).toContain("hyderabadstartupsmap");
  });
});

describe("employerFit", () => {
  test("a brand new student scores low and has misses", () => {
    const s = emptyState();
    const fit = employerFit(s, HYDERABAD[0]);
    expect(fit.match).toBeGreaterThanOrEqual(0);
    expect(fit.match).toBeLessThan(60);
    expect(fit.missing.length).toBeGreaterThan(0);
  });

  test("claims alone cannot buy a fit score", () => {
    const s = emptyState();
    const emp = HYDERABAD.find(e => e.roles[0] === "fullstack");
    const role = ROLES.fullstack;
    s.goal = "fullstack";
    for (const id of Object.keys(role.skills)) s.claims[id] = 3;
    expect(employerFit(s, emp).match).toBeLessThan(45);
  });

  test("verified evidence lifts the score to the top of the range", () => {
    const emp = HYDERABAD.find(e => e.roles[0] === "fullstack");
    const role = ROLES.fullstack;
    const top = Object.entries(role.skills).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([s]) => s);
    const s = emptyState();
    s.goal = "fullstack";
    for (const id of top) {
      s.claims[id] = 3;
      s.ledger.push({ id: "e-" + id, title: "Proof for " + id, type: "project", skills: [id], score: 90, at });
    }
    const fit = employerFit(s, emp);
    expect(fit.match).toBe(100);
    expect(fit.missing).toEqual([]);
  });

  test("never invents skills outside the role", () => {
    const s = emptyState();
    for (const e of HYDERABAD.slice(0, 10)) {
      const fit = employerFit(s, e);
      const roleSkills = Object.keys(ROLES[fit.roleId].skills);
      for (const m of fit.missing) expect(roleSkills).toContain(m);
    }
  });

  test("falls back to a real role when a row names an unknown one", () => {
    const fit = employerFit(emptyState(), { name: "Ghost Co", sector: "Any", roles: ["not_a_role"] });
    expect(Object.keys(ROLES)).toContain(fit.roleId);
  });
});

describe("employerBoard", () => {
  test("returns every company, ranked high to low", () => {
    const board = employerBoard(emptyState());
    expect(board).toHaveLength(HYDERABAD.length);
    for (let i = 1; i < board.length; i++) {
      expect(board[i - 1].fit.match).toBeGreaterThanOrEqual(board[i].fit.match);
    }
  });

  test("does not mutate the source directory", () => {
    const before = HYDERABAD[0];
    employerBoard(emptyState());
    expect(HYDERABAD[0]).toBe(before);
    expect(before.fit).toBeUndefined();
  });
});
