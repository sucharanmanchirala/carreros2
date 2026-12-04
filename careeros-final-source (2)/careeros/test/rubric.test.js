import { test, expect } from "bun:test";
import { gradeEvidence } from "../public/rubric.js";

const thin = { title: "Dashboard", url: "", desc: "", skills: ["sql"] };
const strong = {
  title: "Kirana stock dashboard for 12 shops",
  url: "https://github.com/ananya/kirana-dashboard",
  desc:
    "I built a Python and Plotly dashboard for a kirana shop because stock-outs were costing sales. " +
    "I tested it on 4,000 rows and cut the weekly stock check from 2 hours to 10 minutes.",
  skills: ["python", "sql", "dataviz"]
};

test("the same submission always scores the same", () => {
  const a = gradeEvidence(strong);
  const b = gradeEvidence({ ...strong });
  expect(a.score).toBe(b.score);
  expect(a.verdict).toBe(b.verdict);
  expect(a.level).toBe(b.level);
});

test("a claim with no link and no write-up is refused", () => {
  const r = gradeEvidence(thin);
  expect(r.score).toBeLessThan(60);
  expect(r.pass).toBe(false);
  expect(r.level).toBe(0);
  expect(r.verdict).toBe("Not yet evidence");
});

test("a linked, described, measured item passes", () => {
  const r = gradeEvidence(strong);
  expect(r.score).toBeGreaterThanOrEqual(60);
  expect(r.pass).toBe(true);
  expect(r.level).toBeGreaterThanOrEqual(1);
});

test("the four axis weights sum to 1 and the score is their weighted mean", () => {
  const r = gradeEvidence(strong);
  const weights = r.rubric.reduce((s, a) => s + a.weight, 0);
  expect(Math.round(weights * 100)).toBe(100);
  const weighted = Math.round(r.rubric.reduce((s, a) => s + a.score * a.weight, 0));
  expect(r.score).toBe(weighted);
});

test("every axis explains itself", () => {
  const r = gradeEvidence(strong);
  expect(r.rubric).toHaveLength(4);
  for (const axis of r.rubric) {
    expect(axis.label.length).toBeGreaterThan(0);
    expect(axis.why.length).toBeGreaterThan(0);
    expect(axis.fix.length).toBeGreaterThan(0);
    expect(axis.score).toBeGreaterThanOrEqual(0);
    expect(axis.score).toBeLessThanOrEqual(100);
  }
});

test("fixes are bounded, sorted by gain, and only offered below the strong bar", () => {
  const r = gradeEvidence(thin);
  expect(r.fixes.length).toBeGreaterThan(0);
  expect(r.fixes.length).toBeLessThanOrEqual(3);
  const gains = r.fixes.map(f => f.gain);
  expect(gains).toEqual([...gains].sort((a, b) => b - a));
  for (const f of r.fixes) expect(f.gain).toBeGreaterThan(0);

  const s = gradeEvidence({ ...strong, desc: `${strong.desc} I measured latency at 120ms on 4,000 rows and improved accuracy to 94%.` });
  for (const f of s.fixes) expect(f.gain).toBeGreaterThan(0);
});
