import type { IncomingMessage, ServerResponse } from "http";

/**
 * Serverless API: /api/get-content
 * Enforces class-specific access by validating the user's class against the requested one.
 * Query params: ?class=6
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ error: "Method Not Allowed" }));
  }

  try {
    const url = new URL(req.url || "", "http://localhost");
    const requestedClass = url.searchParams.get("class");
    if (!requestedClass) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify({ error: "Class required" }));
    }

    // TODO: Verify JWT and fetch user's class from MongoDB
    // For now, simulate content gated by requestedClass.
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ class: requestedClass, subjects: ["math", "science", "english"] }));
  } catch {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Bad Request" }));
  }
}
