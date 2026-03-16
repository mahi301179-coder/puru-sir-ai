import type { IncomingMessage, ServerResponse } from "http";

const subjectsClass6to10 = [
  { id: "math", name: "Mathematics", icon: "📐" },
  { id: "science", name: "Science", icon: "🔬" },
  { id: "social", name: "Social Science", icon: "🌍" },
  { id: "english", name: "English", icon: "📖" },
  { id: "hindi", name: "Hindi", icon: "📝" },
];

const subjectsClass11Science = [
  { id: "physics", name: "Physics", icon: "⚡" },
  { id: "chemistry", name: "Chemistry", icon: "🧪" },
  { id: "math11", name: "Mathematics", icon: "📐" },
  { id: "biology", name: "Biology", icon: "🧬" },
  { id: "english11", name: "English", icon: "📖" },
];

const subjectsClass11Arts = [
  { id: "history", name: "History", icon: "📜" },
  { id: "political-science", name: "Political Science", icon: "🏛️" },
  { id: "geography", name: "Geography", icon: "🗺️" },
  { id: "economics", name: "Economics", icon: "💹" },
  { id: "english11", name: "English", icon: "📖" },
];

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ error: "Method Not Allowed" }));
  }

  const url = new URL(req.url || "", "http://localhost");
  const cls = Number(url.searchParams.get("class") || 10);
  const stream = (url.searchParams.get("stream") || "science").toLowerCase();

  let base: any[] = [];
  if (cls >= 6 && cls <= 10) base = subjectsClass6to10;
  else if (cls === 11 || cls === 12) base = stream === "arts" ? subjectsClass11Arts : subjectsClass11Science;
  else base = subjectsClass6to10;

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ class: cls, stream, subjects: base }));
}
