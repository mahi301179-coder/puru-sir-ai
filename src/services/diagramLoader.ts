export function getDiagram(chapter: string) {
  // Convert standard strings to safe file paths
  const safeName = chapter.replace(/[^a-zA-Z0-9 ]/g, "").replace(/\s+/g, "_");
  return `/diagrams/${safeName}.png`;
}
