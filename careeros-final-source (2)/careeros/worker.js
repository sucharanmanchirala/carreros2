// Cloudflare Worker entry: shared API routes first, then static assets.
import { handleApiRequest, json, secureResponse } from "./src/api.js";

export default {
  async fetch(request, env) {
    const apiResponse = await handleApiRequest(request, env);
    if (apiResponse) return apiResponse;

    if (!env?.ASSETS || typeof env.ASSETS.fetch !== "function") {
      return json({ error: "not found" }, 404);
    }
    const assetResponse = await env.ASSETS.fetch(request);
    return secureResponse(assetResponse);
  }
};
