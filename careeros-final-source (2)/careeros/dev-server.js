import { handleApiRequest, secureResponse } from "./src/api.js";

const root = new URL("./public/", import.meta.url);
const PORT = Number(process.env.PORT || process.env.CAREEROS_PORT || 8788);
const HOST = process.env.CAREEROS_HOST || "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon"
};

function resolveStaticPath(pathname) {
  // Reject double-encoded separators/dots as well as decoded dot segments; this
  // prevents a second decode in downstream file handling from escaping public/.
  if (/%25(?:2e|2f|5c)/i.test(pathname)) return null;
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch { return null; }
  if (decoded.includes("\\") || decoded.includes("\0") || decoded.split("/").some(part => part === "." || part === "..")) return null;
  const normalized = decoded.startsWith("/") ? decoded : `/${decoded}`;
  const fileUrl = new URL(`.${normalized}`, root);
  if (!fileUrl.href.startsWith(root.href)) return null;
  return { decoded: normalized, fileUrl };
}

/** Request handler exported so dev-server behavior can be tested without binding a port. */
export async function handleDevRequest(request, env = {}) {
  const apiResponse = await handleApiRequest(request, env);
  if (apiResponse) return apiResponse;

  const url = new URL(request.url);
  const resolved = resolveStaticPath(url.pathname);
  if (!resolved) return secureResponse(new Response("bad path", { status: 400 }));
  const pathname = resolved.decoded === "/" ? "/index.html" : resolved.decoded;
  const fileUrl = pathname === "/index.html" && resolved.decoded === "/" ? new URL("./index.html", root) : resolved.fileUrl;
  const file = Bun.file(fileUrl);
  if (!(await file.exists())) {
    const leaf = pathname.split("/").pop() || "";
    // Extensionless routes are client-side application routes; missing assets are real 404s.
    if (leaf.includes(".")) return secureResponse(new Response("not found", { status: 404 }));
    const index = Bun.file(new URL("./index.html", root));
    if (!(await index.exists())) return secureResponse(new Response("not found", { status: 404 }));
    return secureResponse(new Response(index, { headers: { "content-type": MIME[".html"] } }));
  }
  const ext = pathname.slice(pathname.lastIndexOf(".")).toLowerCase();
  return secureResponse(new Response(file, {
    headers: { "content-type": MIME[ext] || "application/octet-stream" }
  }));
}

if (import.meta.main) {
  const server = Bun.serve({
    port: PORT,
    hostname: HOST,
    async fetch(req) {
      return handleDevRequest(req, {
        CAREEROS_REMOTE_AGENT: process.env.CAREEROS_REMOTE_AGENT,
        OPENAI_API_KEY: process.env.OPENAI_API_KEY
        // The local process does not invent an isolate-local spend counter as a shared budget.
      });
    }
  });

  console.log(`CareerOS running at http://${HOST}:${server.port}`);
  console.log("AI agent: disabled unless explicit consent, key, and shared atomic budget binding are configured");
}
