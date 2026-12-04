import { describe, expect, test } from "bun:test";
import * as K from "../public/kernel.js";
import { ROLES } from "../public/data.js";
import { decodeShareToken } from "../public/state.js";
import { esc } from "../public/html.js";
import { sharePayload, b64urlEncode, shareToken, shareUrl, shortShare, readShareState, shareMarkup } from "../public/share.js";

const date = new Date("2026-12-03T17:00:00.000Z");

function fixture() {
  const state = K.emptyState();
  state.student = { name: "विद्यार्थी <Student>", branch: "B.Com", year: 6, college: "ACE", city: "Hyderabad" };
  state.goal = "data_analyst";
  state.claims = { sql: 3, excel: 2 };
  state.ledger = [
    { id: "project", title: "Sales dashboard", type: "project", skills: ["sql", "excel"], score: 82, url: "https://example.com/work", at: date.toISOString() },
    { id: "quiz", title: "SQL quiz", type: "quiz", skills: ["sql"], score: 85, at: date.toISOString() },
    { id: "flagged", title: "Unproven work", type: "project", skills: ["sql"], score: 59, at: date.toISOString() }
  ];
  return state;
}

describe("existing portable snapshot contract", () => {
  test("uses the same compact v1 fields and current kernel scores without mutating state", () => {
    const state = fixture();
    const before = structuredClone(state);
    const payload = sharePayload(state, date);
    const readiness = K.readiness(state);
    expect(Object.keys(payload)).toEqual(["v", "n", "b", "y", "c", "ct", "r", "s", "p", "vs", "ts", "sk", "it", "d"]);
    expect(payload.v).toBe(1);
    expect(payload.n).toBe(state.student.name);
    expect(payload.r).toBe(ROLES[state.goal].name);
    expect(payload.s).toBe(readiness.score);
    expect(payload.p).toEqual(readiness.parts);
    expect(payload.it.map(item => item.t)).toEqual(["Sales dashboard"]);
    expect(payload.d).toBe("2026-12-03");
    expect(state).toEqual(before);
  });

  test("preserves evidence order and existing four-item/four-skill snapshot limits", () => {
    const state = fixture();
    state.ledger = Array.from({ length: 6 }, (_, index) => ({
      id: String(index), title: "Work " + index, score: 60, type: "project", url: "",
      skills: ["sql", "excel", "python", "statistics", "dataviz"], at: date.toISOString()
    }));
    const payload = sharePayload(state, date);
    expect(payload.it.map(item => item.t)).toEqual(["Work 0", "Work 1", "Work 2", "Work 3"]);
    expect(payload.it.every(item => item.k.length === 4)).toBe(true);
  });

  test("round-trips Unicode using the legacy decoder and unpadded URL-safe transport", () => {
    const token = shareToken(fixture(), date);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeShareToken(token)).toEqual(sharePayload(fixture(), date));
    expect(b64urlEncode("Hello ✓")).toBe(Buffer.from("Hello ✓").toString("base64url"));
  });

  test("replaces the query, removes the hash, and preserves nested host/path URLs", () => {
    const state = fixture();
    const token = shareToken(state, date);
    expect(shareUrl(state, "https://careeros.test/nested/index.html?reset=1#/showcase", date))
      .toBe("https://careeros.test/nested/index.html?share=" + token);
    expect(shortShare(state, "careeros.test:8788", date))
      .toBe(`careeros.test:8788/?share=${token.slice(0, 12)}… · ${(token.length / 1024).toFixed(1)} KB · self-contained`);
    expect(shortShare(state, "", date)).toStartWith("local/?share=");
  });

  test("absent and empty share parameters remain null, while damaged tokens remain broken", () => {
    expect(readShareState("?reset=1")).toBeNull();
    expect(readShareState("?share=")).toBeNull();
    expect(readShareState("?share=bad!")).toEqual({ broken: true });
    expect(readShareState("?share=" + shareToken(fixture(), date))).toEqual(sharePayload(fixture(), date));
  });

  test("snapshot markup escapes user text and retains the exact read-only/non-attestation notices", () => {
    const payload = decodeShareToken(shareToken(fixture(), date));
    const before = structuredClone(payload);
    const markup = shareMarkup(payload, "/nested/index.html");
    expect(markup).toContain("विद्यार्थी &lt;Student&gt;");
    expect(markup).not.toContain("<Student>");
    expect(markup).toContain("Graduated");
    expect(markup).toContain("read-only · no account");
    expect(markup).toContain("Self-authored, rubric-scored snapshot — not a third-party certificate.");
    expect(markup).toContain('href="/nested/index.html"');
    expect(markup).toContain('href="https://example.com/work" target="_blank" rel="noopener"');
    expect(payload).toEqual(before);
  });

  test("empty and broken snapshot pages preserve existing messages and home path escaping", () => {
    const empty = decodeShareToken(shareToken(K.emptyState(), date));
    expect(shareMarkup(empty, "/")).toContain("No verified work is public yet. An empty page is the honest result.");
    const broken = shareMarkup({ broken: true }, '/path"<');
    expect(broken).toContain("This link is not readable — it was probably cut in half when it was shared.");
    expect(broken).toContain('href="/path&quot;&lt;"');
  });
});

test("shared HTML escaping keeps the original five-character mapping and defaults", () => {
  expect(esc()).toBe("");
  expect(esc("&<>\"'")).toBe("&amp;&lt;&gt;&quot;&#39;");
  expect(esc(0)).toBe("0");
  expect(esc(null)).toBe("null");
});
