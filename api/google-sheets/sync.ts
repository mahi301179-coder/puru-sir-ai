import type { IncomingMessage, ServerResponse } from "http";

/**
 * Serverless API: /api/google-sheets/sync
 * Accepts POST JSON { type: 'register' | 'subscribe', payload: {...} }
 * Validates input and forwards to Google Sheets/AppScript if configured.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  // Only allow POST
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ status: "error", message: "Method Not Allowed" }));
    return;
  }

  // Read body
  let body = "";
  req.on("data", (chunk) => (body += chunk.toString()));
  req.on("end", async () => {
    try {
      const data = JSON.parse(body || "{}");
      const { type, payload, idempotencyKey } = data || {};

      // Basic validation
      const email = String(payload?.email || "").toLowerCase();
      const userId = String(payload?.user_id || "").trim();
      if (!email || !userId) {
        res.statusCode = 422;
        res.setHeader("Content-Type", "application/json");
        return res.end(JSON.stringify({ status: "error", message: "Required fields missing" }));
      }

      // Optional idempotency handling (no-op store for now)
      // In production, persist idempotencyKey with a TTL to avoid duplicates.

      // Forward to Google Sheets/AppScript if configured
      const appScriptUrl = process.env.GSHEET_APPSCRIPT_URL;
      if (appScriptUrl) {
        try {
          const forwardResp = await fetch(appScriptUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type, payload }),
          });
          if (!forwardResp.ok) {
            throw new Error(`Sheets forward failed: ${forwardResp.status}`);
          }
        } catch (err) {
          // Continue even if forwarding fails
        }
      }

      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ status: "success", message: "Sync accepted" }));
    } catch {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ status: "error", message: "Invalid JSON" }));
    }
  });
}
