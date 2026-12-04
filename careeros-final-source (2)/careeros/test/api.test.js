import { describe, expect, test } from "bun:test";
import {
  agentReply, gradePayload, guard, handleApiRequest, rateLimit, readJsonRequest,
  sameOrigin, sanitizeAgentContext, tooBig, AGENT_TIMEOUT_MS,
  BURST_LIMIT, DAY_LIMIT, MAX_BODY_BYTES
} from "../src/api.js";

const post = (path = "/api/grade", headers = {}, body = "{}") =>
  new Request("http://127.0.0.1:8788" + path, { method: "POST", headers, body });

describe("gradePayload", () => {
  test("clips long input so the score cannot depend on unbounded text", () => {
    const huge = gradePayload({ title: "a".repeat(5000), desc: "b".repeat(50000), skills: ["sql"] });
    const clipped = gradePayload({ title: "a".repeat(120), desc: "b".repeat(2000), skills: ["sql"] });
    expect(huge.score).toBe(clipped.score);
  });

  test("caps the skill list and keeps the score in range", () => {
    const many = Array.from({ length: 200 }, (_, i) => "skill" + i);
    const out = gradePayload({ title: "Dashboard", desc: "Built it", skills: many });
    expect(out.score).toBeGreaterThanOrEqual(0);
    expect(out.score).toBeLessThanOrEqual(100);
    expect(out.rubric).toHaveLength(4);
  });

  test("never trusts the shape of skills", () => {
    expect(gradePayload({ skills: "sql,python" }).score).toBeGreaterThanOrEqual(0);
    expect(gradePayload({ skills: [null, 5, {}] }).score).toBeGreaterThanOrEqual(0);
  });

  test("is deterministic: the same payload scores the same", () => {
    const p = { title: "Kirana dashboard", desc: "Cut stock-out checks from 2h to 10 min", skills: ["sql", "dataviz"] };
    expect(gradePayload(p).score).toBe(gradePayload(p).score);
  });
});

describe("rateLimit", () => {
  test("allows a burst then blocks", () => {
    const id = "burst-" + Math.random();
    for (let i = 0; i < BURST_LIMIT; i++) expect(rateLimit(id).ok).toBe(true);
    const blocked = rateLimit(id);
    expect(blocked.ok).toBe(false);
    expect(blocked.reason).toBe("burst");
    expect(blocked.retryAfter).toBeGreaterThanOrEqual(1);
  });

  test("one caller cannot spend another caller's budget", () => {
    const a = "a-" + Math.random();
    const b = "b-" + Math.random();
    for (let i = 0; i < BURST_LIMIT; i++) rateLimit(a);
    expect(rateLimit(a).ok).toBe(false);
    expect(rateLimit(b).ok).toBe(true);
  });

  test("a window that has passed refills the budget", () => {
    const id = "window-" + Math.random();
    const t0 = 1_000_000;
    for (let i = 0; i < BURST_LIMIT; i++) expect(rateLimit(id, t0 + i).ok).toBe(true);
    expect(rateLimit(id, t0 + 100).ok).toBe(false);
    expect(rateLimit(id, t0 + 120_000).ok).toBe(true);
  });

  test("has a daily ceiling above the burst ceiling", () => {
    expect(DAY_LIMIT).toBeGreaterThan(BURST_LIMIT);
  });
});

describe("request guards", () => {
  test("sameOrigin accepts a matching origin", () => {
    expect(sameOrigin(post("/api/grade", { origin: "http://127.0.0.1:8788" }), new URL("http://127.0.0.1:8788/api/grade"))).toBe(true);
  });

  test("sameOrigin rejects a foreign origin", () => {
    expect(sameOrigin(post("/api/grade", { origin: "https://evil.example" }), new URL("http://127.0.0.1:8788/api/grade"))).toBe(false);
  });

  test("sameOrigin allows a missing origin for server-side calls", () => {
    expect(sameOrigin(post("/api/grade", {}), new URL("http://127.0.0.1:8788/api/grade"))).toBe(true);
  });

  test("tooBig flags oversized bodies", () => {
    expect(tooBig(post("/api/grade", { "content-length": String(MAX_BODY_BYTES + 1) }))).toBe(true);
    expect(tooBig(post("/api/grade", { "content-length": "20" }))).toBe(false);
  });

  test("guard returns 403 for a foreign origin", async () => {
    const res = guard(post("/api/grade", { origin: "https://evil.example" }), new URL("http://127.0.0.1:8788/api/grade"));
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe("origin");
  });

  test("guard returns 413 for an oversized body", () => {
    const res = guard(post("/api/grade", { "content-length": "999999" }), new URL("http://127.0.0.1:8788/api/grade"));
    expect(res.status).toBe(413);
  });

  test("guard returns 429 with retry-after once the burst is spent", async () => {
    const ip = "10.0.0." + Math.floor(Math.random() * 250) + "-" + Math.random();
    const url = new URL("http://127.0.0.1:8788/api/agent");
    const make = () => post("/api/agent", { origin: "http://127.0.0.1:8788", "x-forwarded-for": ip });
    for (let i = 0; i < BURST_LIMIT; i++) expect(guard(make(), url, { budget: "agent" })).toBeNull();
    const blocked = guard(make(), url, { budget: "agent" });
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
    expect((await blocked.json()).reason).toBe("burst");
  });

  test("the agent and grade budgets are separate", () => {
    const ip = "10.1.0." + Math.random();
    const headers = { origin: "http://127.0.0.1:8788", "x-forwarded-for": ip };
    const agentUrl = new URL("http://127.0.0.1:8788/api/agent");
    for (let i = 0; i < BURST_LIMIT; i++) guard(post("/api/agent", headers), agentUrl, { budget: "agent" });
    expect(guard(post("/api/agent", headers), agentUrl, { budget: "agent" }).status).toBe(429);
    expect(guard(post("/api/grade", headers), new URL("http://127.0.0.1:8788/api/grade"))).toBeNull();
  });
});

describe("agentReply", () => {
  test("degrades honestly when no key is configured", async () => {
    expect(await agentReply({ question: "what next?" })).toEqual({ text: null, source: "unavailable" });
    expect(await agentReply({}, { OPENAI_API_KEY: "" })).toEqual({ text: null, source: "unavailable" });
  });

  test("survives a circular context without throwing", async () => {
    const circular = {};
    circular.self = circular;
    expect(await agentReply({ question: "x", context: circular }, {})).toEqual({ text: null, source: "unavailable" });
  });
});

const streamRequest = (path, body, headers = {}, method = "POST") => ({
  url: `http://127.0.0.1:8788${path}`,
  method,
  headers: new Headers(headers),
  body: new ReadableStream({
    start(controller) {
      for (const chunk of body) controller.enqueue(chunk);
      controller.close();
    }
  })
});

describe("bounded JSON API dispatch", () => {
  test("counts actual streamed UTF-8 bytes with absent or misleading Content-Length", async () => {
    const text = JSON.stringify({ value: "é".repeat(33_000) });
    const bytes = new TextEncoder().encode(text);
    expect(bytes.byteLength).toBeGreaterThan(MAX_BODY_BYTES);
    for (const headers of [
      { "content-type": "application/json" },
      { "content-type": "application/json", "content-length": "1" }
    ]) {
      const req = streamRequest("/api/grade", [bytes], headers);
      const out = await readJsonRequest(req);
      expect(out).toEqual({ ok: false, status: 413, error: "payload" });
    }
  });

  test("accepts a body within the byte cap even when multibyte UTF-8 is present", async () => {
    const value = "é".repeat(32_000);
    const bytes = new TextEncoder().encode(JSON.stringify({ value }));
    expect(bytes.byteLength).toBeLessThanOrEqual(MAX_BODY_BYTES);
    const out = await readJsonRequest(streamRequest("/api/grade", [bytes], { "content-type": "application/json" }));
    expect(out.ok).toBe(true);
    expect(out.body.value).toBe(value);
  });

  test("only accepts non-null object JSON roots", async () => {
    for (const value of ["null", "true", "5", "\"text\"", "[]"]) {
      const out = await readJsonRequest(streamRequest("/api/grade", [new TextEncoder().encode(value)]));
      expect(out).toEqual({ ok: false, status: 400, error: "json" });
    }
    const out = await readJsonRequest(streamRequest("/api/grade", [new TextEncoder().encode("{}") ]));
    expect(out).toEqual({ ok: true, body: {} });
  });

  test("dispatches unknown routes before parsing and counters, and returns deliberate 405/415/400", async () => {
    const id = `route-${Math.random()}`;
    const apiReq = (path, method = "POST", headers = {}, bytes = "{}") =>
      streamRequest(path, [new TextEncoder().encode(bytes)], { "x-forwarded-for": id, ...headers }, method);

    const unknown = await handleApiRequest(apiReq("/api/not-a-route", "POST", {}, "not json"));
    expect(unknown.status).toBe(404);
    const wrongMethod = await handleApiRequest(apiReq("/api/grade", "GET"));
    expect(wrongMethod.status).toBe(405);
    expect(wrongMethod.headers.get("allow")).toBe("POST");
    const wrongType = await handleApiRequest(apiReq("/api/grade", "POST", { "content-type": "text/plain" }));
    expect(wrongType.status).toBe(415);
    const malformed = await handleApiRequest(apiReq("/api/grade", "POST", { "content-type": "application/json" }, "{"));
    expect(malformed.status).toBe(400);
  });

  test("unknown API paths do not spend the grade rate budget", async () => {
    const id = `unknown-route-${Math.random()}`;
    for (let i = 0; i < BURST_LIMIT + 2; i++) {
      const unknown = await handleApiRequest(streamRequest("/api/unknown", [new TextEncoder().encode("bad")], { "x-forwarded-for": id }));
      expect(unknown.status).toBe(404);
    }
    for (let i = 0; i < BURST_LIMIT; i++) {
      const valid = await handleApiRequest(streamRequest("/api/grade", [new TextEncoder().encode("{}")], { "x-forwarded-for": id }));
      expect(valid.status).toBe(200);
    }
    const limited = await handleApiRequest(streamRequest("/api/grade", [new TextEncoder().encode("{}")], { "x-forwarded-for": id }));
    expect(limited.status).toBe(429);
  });

  test("requires scheme and host to match for same-origin requests", () => {
    const req = post("/api/grade", { origin: "https://127.0.0.1:8788" });
    expect(sameOrigin(req, new URL("http://127.0.0.1:8788/api/grade"))).toBe(false);
  });

  test("applies consistent security headers to API success and errors", async () => {
    const id = `headers-${Math.random()}`;
    for (const request of [
      post("/api/grade", { origin: "http://127.0.0.1:8788", "x-forwarded-for": id, "content-type": "application/json" }, "{}"),
      post("/api/unknown", { "x-forwarded-for": id })
    ]) {
      const response = await handleApiRequest(request);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.get("x-content-type-options")).toBe("nosniff");
      expect(response.headers.get("referrer-policy")).toBe("no-referrer");
      expect(response.headers.get("x-frame-options")).toBeNull();
    }
  });
});

describe("remote agent safeguards", () => {
  const enabled = (reserve = async () => true) => ({
    CAREEROS_REMOTE_AGENT: "true",
    OPENAI_API_KEY: "test-key",
    AGENT_BUDGET: { limit: 25, reserve }
  });

  test("requires explicit opt-in, key, consent, and a shared budget reservation", async () => {
    const originalFetch = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => { calls++; return new Response("{}"); };
    try {
      expect((await agentReply({ consent: true }, { OPENAI_API_KEY: "test-key" })).source).toBe("unavailable");
      expect((await agentReply({ consent: true }, { ...enabled(), CAREEROS_REMOTE_AGENT: "false" })).source).toBe("unavailable");
      expect((await agentReply({ consent: false }, enabled())).source).toBe("unavailable");
      expect((await agentReply({ consent: true }, { ...enabled(), AGENT_BUDGET: { limit: 1 } })).source).toBe("unavailable");
      expect(calls).toBe(0);
    } finally { globalThis.fetch = originalFetch; }
  });

  test("reserves budget before an official OpenAI request and sends only whitelisted context", async () => {
    const originalFetch = globalThis.fetch;
    const order = [];
    let captured;
    globalThis.fetch = async (url, init) => {
      order.push("provider");
      captured = { url, init, body: JSON.parse(init.body) };
      return Response.json({ choices: [{ message: { content: " Career advice " } }] });
    };
    try {
      const env = enabled(async reservation => { order.push("reserve"); expect(reservation).toEqual({ units: 1, limit: 25 }); return { ok: true }; });
      const result = await agentReply({
        consent: true,
        question: "What next?",
        context: { name: "Private Name", college: "Private College", city: "Private City", goal: "Data Analyst", score: 72, gaps: [{ skill: "SQL", claimed: 2, verified: 0 }] }
      }, env);
      expect(order).toEqual(["reserve", "provider"]);
      expect(captured.url).toBe("https://api.openai.com/v1/chat/completions");
      expect(captured.init.headers.authorization).toBe("Bearer test-key");
      expect(captured.init.signal).toBeInstanceOf(AbortSignal);
      expect(AGENT_TIMEOUT_MS).toBe(8000);
      expect(JSON.stringify(captured.body)).not.toContain("Private Name");
      expect(JSON.stringify(captured.body)).not.toContain("Private College");
      expect(JSON.stringify(captured.body)).not.toContain("Private City");
      expect(result).toEqual({ text: "Career advice", source: "model" });
    } finally { globalThis.fetch = originalFetch; }
  });

  test("fails closed on budget denial and maps provider timeout/error outcomes safely", async () => {
    const originalFetch = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => { calls++; throw new DOMException("timed out", "TimeoutError"); };
    try {
      const denied = await agentReply({ consent: true }, enabled(async () => false));
      expect(denied.source).toBe("unavailable");
      expect(calls).toBe(0);
      const timeout = await agentReply({ consent: true }, enabled());
      expect(timeout.source).toBe("offline");
      expect(calls).toBe(1);
      globalThis.fetch = async () => new Response("no", { status: 503 });
      const failure = await agentReply({ consent: true }, enabled());
      expect(failure).toEqual({ text: null, source: "error", status: 503 });
    } finally { globalThis.fetch = originalFetch; }
  });

  test("bounds successful provider response text", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => Response.json({ choices: [{ message: { content: "x".repeat(2500) } }] });
    try {
      const reply = await agentReply({ consent: true }, enabled());
      expect(reply.source).toBe("model");
      expect(reply.text).toHaveLength(1000);
    } finally { globalThis.fetch = originalFetch; }
  });

  test("whitelists only bounded context fields", () => {
    const out = sanitizeAgentContext({
      name: "secret", college: "secret", city: "secret", goal: "a".repeat(200), score: 150,
      gaps: Array.from({ length: 6 }, () => ({ skill: "s".repeat(100), claimed: 99, verified: 0, reason: "Not started" }))
    });
    expect(out.name).toBeUndefined();
    expect(out.college).toBeUndefined();
    expect(out.city).toBeUndefined();
    expect(out.goal).toHaveLength(100);
    expect(out.score).toBe(100);
    expect(out.gaps).toHaveLength(4);
    expect(out.gaps[0].skill).toHaveLength(80);
    expect(out.gaps[0].claimed).toBe(10);
  });
});
