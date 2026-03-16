import type { IncomingMessage, ServerResponse } from "http";

/**
 * Serverless API: /api/register
 * Validates student registration and returns a payment link placeholder.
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
      const { name, email, phone, classSelected, stream } = JSON.parse(body || "{}");
      if (!name || !email || !phone || !classSelected) {
        res.statusCode = 422;
        res.setHeader("Content-Type", "application/json");
        return res.end(JSON.stringify({ error: "Missing required fields" }));
      }

      // TODO: Persist in MongoDB and generate Razorpay payment link
      const paymentLink = `https://rzp.io/l/demo-${classSelected}-${(stream || "general").toLowerCase()}`;

      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: true, paymentLink }));
    } catch {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Invalid JSON" }));
    }
  });
}
