import type { IncomingMessage, ServerResponse } from "http";

/**
 * Serverless API: /api/check-status
 * Authenticated endpoint to return student's subscription status.
 * Expects Authorization: Bearer <token> (JWT over user_id).
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ error: "Method Not Allowed" }));
  }

  // TODO: Verify JWT and read status from MongoDB
  res.statusCode = 501;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ error: "Not Implemented" }));
}
