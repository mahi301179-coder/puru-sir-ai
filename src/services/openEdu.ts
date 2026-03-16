export async function fetchWikiSummary(topic: string): Promise<string> {
  try {
    const safe = encodeURIComponent(topic.trim().replace(/\s+/g, " "));
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${safe}`;
    const resp = await fetch(url);
    if (!resp.ok) return "";
    const data = await resp.json();
    const extract = String(data.extract || "");
    return extract.split(/\n+/).slice(0, 2).join("\n\n");
  } catch {
    return "";
  }
}
