import { describe, expect, test } from "bun:test";
import * as K from "../public/kernel.js";
import { ROLES, SKILLS } from "../public/data.js";
import { viewCommand, viewRoadmap, viewVerify, viewShowcase, viewOpportunities, viewIdentity, viewJobs, rubricBlock } from "../public/views.js";

const location = { href: "https://careeros.test/app?reset=1#/showcase", host: "careeros.test" };
const views = { viewCommand, viewRoadmap, viewVerify, viewShowcase, viewOpportunities, viewIdentity, viewJobs };

function fixture(goal, evidence = false) {
  const state = K.emptyState();
  state.student = { name: "Candidate <script>", branch: "B.Com", year: 3, college: "ACE", city: "Hyderabad" };
  state.goal = goal;
  if (evidence) {
    const skills = Object.keys(ROLES[goal || "data_analyst"].skills);
    state.claims = Object.fromEntries(skills.map(skill => [skill, 3]));
    state.ledger = [{ id: "project", title: "Measured work", type: "project", skills, score: 85, url: "https://example.com/work", at: new Date().toISOString() }];
  }
  return state;
}

describe("non-Discover templates retain explicit state boundaries", () => {
  test("all seven templates render all career profiles without mutating the input", () => {
    for (const role of ["", ...Object.keys(ROLES)]) {
      for (const evidence of [false, true]) {
        const state = fixture(role, evidence);
        const before = structuredClone(state);
        for (const render of Object.values(views)) {
          const markup = render(state, location);
          expect(typeof markup).toBe("string");
          expect(markup.length).toBeGreaterThan(50);
          expect(markup).not.toContain("undefined");
          expect(markup).not.toContain("NaN");
          expect(state).toEqual(before);
        }
      }
    }
  });

  test("rendering one student does not capture another student's state in a closure", () => {
    const first = fixture("data_analyst");
    const second = fixture("data_analyst", true);
    second.student.name = "Another Candidate";
    for (const render of [viewCommand, viewShowcase, viewIdentity]) {
      const before = render(first, location);
      const other = render(second, location);
      expect(other).not.toBe(before);
      expect(render(first, location)).toBe(before);
      expect(other).toContain("Another");
      expect(before).not.toContain("<script>");
    }
  });

  test("existing controls keep their event-handler IDs and action names", () => {
    const state = fixture("data_analyst");
    const verify = viewVerify(state);
    for (const id of ["evForm", "evTitle", "evType", "evUrl", "evSkills", "evDesc", "gradeOut"]) expect(verify).toContain(`id="${id}"`);
    expect(verify).toContain('data-act="claim"');
    for (const action of ["open-share", "copy", "publish"]) expect(viewShowcase(state, location)).toContain(`data-act="${action}"`);
    expect(viewIdentity(state)).toContain('id="resumePaper"');
    expect(viewIdentity(state)).toContain('data-act="copyres"');
    expect(viewIdentity(state)).toContain('data-act="print"');
    expect(viewOpportunities(state)).toContain('data-act="filter"');
    expect(viewCommand(state)).toContain('data-act="agent"');
    expect(viewRoadmap(state)).toContain('data-go="verify"');
  });

  test("local brief and level dots reflect the supplied student's evidence", () => {
    const state = fixture("data_analyst");
    const gap = K.readiness(state).gaps[0];
    const unproven = viewCommand(state);
    expect(unproven).toContain(SKILLS[gap.skill].res);
    expect(unproven).toContain('title="claimed 0, verified 0"');
    const proven = fixture("data_analyst", true);
    proven.ledger[0].score = 65;
    expect(viewCommand(proven)).toContain('title="claimed 3, verified 2"');
    expect(viewIdentity(proven)).toContain("Measured work");
    expect(viewShowcase(proven, location)).toContain("Measured work");
  });

  test("rubric template preserves explanatory text escaping and empty-fixes copy", () => {
    const result = { rubric: [{ label: "Problem <tag>", score: 70, why: "Clear & inspectable" }], feedback: "Improve <script>", fixes: [] };
    const before = structuredClone(result);
    const markup = rubricBlock(result);
    expect(markup).toContain("Problem &lt;tag&gt;");
    expect(markup).toContain("Clear &amp; inspectable");
    expect(markup).toContain("Improve &lt;script&gt;");
    expect(markup).toContain("Nothing obvious left to fix. This is a strong submission.");
    expect(result).toEqual(before);
  });
});
