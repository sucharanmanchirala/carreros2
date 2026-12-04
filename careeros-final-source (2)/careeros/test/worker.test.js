import { describe, expect, test } from "bun:test";
import worker from "../worker.js";
import { handleDevRequest } from "../dev-server.js";

const request = (path = "/api/grade", method = "POST", headers = {}, body = "{}") =>
  new Request(`http://127.0.0.1:8788${path}`, { method, headers, body });

const expectSecurityHeaders = response => {
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  expect(response.headers.get("x-frame-options")).toBeNull();
  expect(response.headers.get("content-security-policy")).toBeNull();
};

describe("Worker shared API routing", () => {
  test("routes only known APIs before static assets and rejects unknown paths without asset fetch", async () => {
    let assetCalls = 0;
    const env = { ASSETS: { fetch: async () => { assetCalls++; return new Response("asset"); } } };
    const notFound = await worker.fetch(request("/api/nope", "POST", {}, "not json"), env);
    expect(notFound.status).toBe(404);
    expect(assetCalls).toBe(0);
    expectSecurityHeaders(notFound);
  });

  test("returns 405 with Allow: POST and guards cross-scheme origins", async () => {
    const env = { ASSETS: { fetch: async () => new Response("unexpected") } };
    const method = await worker.fetch(request("/api/grade", "GET"), env);
    expect(method.status).toBe(405);
    expect(method.headers.get("allow")).toBe("POST");
    expectSecurityHeaders(method);
    const foreign = await worker.fetch(request("/api/grade", "POST", { origin: "https://127.0.0.1:8788" }), env);
    expect(foreign.status).toBe(403);
    expectSecurityHeaders(foreign);
  });

  test("uses shared handler for a successful API call", async () => {
    const response = await worker.fetch(request("/api/grade", "POST", { "content-type": "application/json" }, JSON.stringify({ title: "Analyst" })), {
      ASSETS: { fetch: async () => new Response("unexpected") }
    });
    expect(response.status).toBe(200);
    expect((await response.json()).score).toBeGreaterThanOrEqual(0);
    expectSecurityHeaders(response);
  });

  test("adds security headers to static asset success and 404 responses without frame-breaking headers", async () => {
    const successful = await worker.fetch(request("/index.html", "GET"), {
      ASSETS: { fetch: async () => new Response("page", { headers: { "content-type": "text/html", "cache-control": "public, max-age=3600" } }) }
    });
    expect(successful.status).toBe(200);
    expect(successful.headers.get("cache-control")).toBe("no-store");
    expectSecurityHeaders(successful);
    const missing = await worker.fetch(request("/missing.js", "GET"), {
      ASSETS: { fetch: async () => new Response("not found", { status: 404 }) }
    });
    expect(missing.status).toBe(404);
    expectSecurityHeaders(missing);
  });
});

describe("local dev-server static behavior", () => {
  test("serves the SPA index for extensionless routes but preserves missing asset 404s", async () => {
    const spa = await handleDevRequest(request("/student/dashboard", "GET"));
    expect(spa.status).toBe(200);
    expect(spa.headers.get("content-type")).toContain("text/html");
    expectSecurityHeaders(spa);

    const missingAsset = await handleDevRequest(request("/assets/not-present.js", "GET"));
    expect(missingAsset.status).toBe(404);
    expectSecurityHeaders(missingAsset);
  });

  test("rejects double-encoded traversal and secures invalid path responses", async () => {
    const response = await handleDevRequest(request("/%252e%252e%252fsecret.txt", "GET"));
    expect(response.status).toBe(400);
    expectSecurityHeaders(response);
  });

  test("API routes use the same dispatch behavior as Worker", async () => {
    const wrongMethod = await handleDevRequest(request("/api/agent", "GET"));
    expect(wrongMethod.status).toBe(405);
    expect(wrongMethod.headers.get("allow")).toBe("POST");
    expectSecurityHeaders(wrongMethod);
    const unknown = await handleDevRequest(request("/api/missing", "POST", {}, "invalid"));
    expect(unknown.status).toBe(404);
    expectSecurityHeaders(unknown);
  });
});
