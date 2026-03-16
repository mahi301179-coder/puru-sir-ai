export const DIAGRAM_ALLOWLIST: Array<{ keywords: string[]; query: string }> = [
  { keywords: ["human heart", "heart", "cardiac", "blood circulation"], query: "human heart labeled diagram blood circulation" },
  { keywords: ["cell structure", "cell organelles", "animal cell"], query: "animal cell labeled diagram" },
  { keywords: ["plant cell"], query: "plant cell labeled diagram" },
  { keywords: ["newton", "laws of motion", "newton laws"], query: "newtons laws free body diagram" },
  { keywords: ["water cycle", "evaporation", "condensation", "rainfall"], query: "water cycle flow diagram" },
  { keywords: ["triangle", "triangles"], query: "triangle geometry diagram" },
  { keywords: ["photosynthesis"], query: "photosynthesis process diagram" },
  { keywords: ["digestive system"], query: "digestive system labeled diagram" },
  { keywords: ["electric circuit", "electricity"], query: "electric circuit schematic diagram" },
  { keywords: ["india map", "geography map", "india states", "india rivers"], query: "india map labeled" },
  { keywords: ["river system", "ganga", "yamuna", "brahmaputra"], query: "river system map india labeled" },
  { keywords: ["monsoon", "winds"], query: "india monsoon winds map diagram" },
  { keywords: ["earth layers", "geology"], query: "earth layers labeled diagram" },
  { keywords: ["rock cycle"], query: "rock cycle process diagram" },
  { keywords: ["plate tectonics", "plates"], query: "plate tectonics diagram" },
  { keywords: ["ocean currents"], query: "ocean currents world map diagram" },
  { keywords: ["human brain"], query: "human brain labeled diagram" },
  { keywords: ["respiratory system"], query: "respiratory system labeled diagram" },
  { keywords: ["magnetism", "magnetic field"], query: "magnetic field lines diagram" },
  { keywords: ["atomic structure", "atom"], query: "atomic structure diagram labeled" }
];

export function matchDiagramQuery(subject: string, chapter: string, topic: string): string | null {
  const t = `${subject} ${chapter} ${topic}`.toLowerCase();
  for (const item of DIAGRAM_ALLOWLIST) {
    if (item.keywords.some(k => t.includes(k))) {
      return item.query;
    }
  }
  return null;
}
