import type { IncomingMessage, ServerResponse } from "http";
import crypto from "crypto";

/**
 * Serverless API: /api/webhook/razorpay
 * Verifies Razorpay webhook signature and returns 200 on success.
 * Intended to update DB, Sheets, and send email (hooks to be added).
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ error: "Method Not Allowed" }));
  }

  let body = "";
  req.on("data", (chunk) => (body += chunk.toString()));
  req.on("end", async () => {
    try {
      const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
      const signature = (req.headers["x-razorpay-signature"] as string) || "";
      const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");

      if (!secret || !signature || expected !== signature) {
        res.statusCode = 403;
        res.setHeader("Content-Type", "application/json");
        return res.end(JSON.stringify({ ok: false, error: "Invalid signature" }));
      }

      const event = JSON.parse(body || "{}");

      // TODO: Update MongoDB, append to Google Sheets, and send email via Resend
      // This implementation focuses on secure verification and HTTP responses.

      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: true }));
    } catch {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: false, error: "Invalid JSON" }));
    }
  });
}
