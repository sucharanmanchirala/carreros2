// The public static app stays local. Remote prose is an explicit deployment opt-in.
const cache = new Map();
const pending = new Map();
const TTL = 5 * 60_000;

export async function requestRemoteReply(question, context, options = {}) {
  const { enabled = false, consent = false, fetchImpl = globalThis.fetch, timeoutMs = 8000, now = Date.now() } = options;
  if (!enabled || !consent || typeof fetchImpl !== "function") return null;
  const asked = String(question).slice(0, 500);
  // Names, college, city, raw evidence URLs and notes never belong in remote context.
  const { name: _name, college: _college, city: _city, ...safeContext } = context;
  const key = JSON.stringify([asked, safeContext]);
  const saved = cache.get(key);
  if (saved && now - saved.at < TTL) return saved.text;
  if (pending.has(key)) return pending.get(key);
  const task = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl("/api/agent", {
        method: "POST", headers: { "content-type": "application/json" }, signal: controller.signal,
        body: JSON.stringify({ question: asked, context: safeContext, consent: true })
      });
      if (!response.ok) return null;
      const data = await response.json();
      const text = typeof data?.text === "string" ? data.text.trim().slice(0, 2000) : "";
      if (!text) return null;
      if (cache.size >= 20) cache.delete(cache.keys().next().value);
      cache.set(key, { at: now, text });
      return text;
    } catch { return null; }
    finally { clearTimeout(timer); }
  })();
  pending.set(key, task);
  try { return await task; } finally { pending.delete(key); }
}
