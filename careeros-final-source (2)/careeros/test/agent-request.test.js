import { describe, expect, test } from "bun:test";
import { requestRemoteReply } from "../public/agent-request.js";

describe("explicit remote prose", () => {
  test("never makes a request by default or without consent", async () => {
    let calls = 0;
    const fetchImpl = async () => { calls++; throw Error("unexpected"); };
    expect(await requestRemoteReply("why", {}, { fetchImpl })).toBeNull();
    expect(await requestRemoteReply("why", {}, { enabled: true, fetchImpl })).toBeNull();
    expect(calls).toBe(0);
  });
  test("strips profile identifiers, bounds question, and reuses unchanged context", async () => {
    let calls = 0, sent;
    const fetchImpl = async (_url, options) => { calls++; sent = JSON.parse(options.body); return Response.json({ text: "A local score, explained." }); };
    const options = { enabled: true, consent: true, fetchImpl };
    const context = { name: "Private", college: "Private", city: "Private", goal: "Analyst", score: 44 };
    const question = "q".repeat(700);
    expect(await requestRemoteReply(question, context, options)).toBe("A local score, explained.");
    expect(await requestRemoteReply(question, context, options)).toBe("A local score, explained.");
    expect(calls).toBe(1);
    expect(sent.question.length).toBe(500);
    expect(sent.consent).toBe(true);
    expect(sent.context).toEqual({ goal: "Analyst", score: 44 });
    await requestRemoteReply(question, { ...context, score: 45 }, options);
    expect(calls).toBe(2);
  });
  test("a network failure returns null for local fallback", async () => {
    expect(await requestRemoteReply("failure", {}, { enabled: true, consent: true, fetchImpl: async () => { throw Error("offline"); } })).toBeNull();
  });
  test("aborts a stalled request", async () => {
    let aborted = false;
    const fetchImpl = (_url, { signal }) => new Promise((_resolve, reject) => signal.addEventListener("abort", () => { aborted = true; reject(Error("aborted")); }));
    expect(await requestRemoteReply("timeout", {}, { enabled: true, consent: true, fetchImpl, timeoutMs: 5 })).toBeNull();
    expect(aborted).toBe(true);
  });
  test("bounds remote output", async () => {
    const text = await requestRemoteReply("bounded response", {}, { enabled: true, consent: true, fetchImpl: async () => Response.json({ text: "a".repeat(3000) }) });
    expect(text).toHaveLength(2000);
  });
});
