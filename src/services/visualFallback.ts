export function makeAsciiDiagram(subject: string, topic: string): string {
  const t = `${subject} ${topic}`.toLowerCase();
  if (t.includes("water cycle")) {
    return [
      "Water Cycle",
      "",
      "Evaporation",
      "  ↓",
      "Condensation",
      "  ↓",
      "Cloud Formation",
      "  ↓",
      "Rainfall"
    ].join("\n");
  }
  if (t.includes("rock cycle")) {
    return [
      "Rock Cycle",
      "",
      "Igneous → Weathering → Sediment",
      "  ↓",
      "Sedimentary → Heat/Pressure",
      "  ↓",
      "Metamorphic"
    ].join("\n");
  }
  if (t.includes("photosynthesis")) {
    return [
      "Photosynthesis",
      "",
      "CO2 + H2O + Light → Glucose + O2"
    ].join("\n");
  }
  if (t.includes("electric circuit")) {
    return [
      "Simple Electric Circuit",
      "",
      "[Battery] --(wire)--> [Bulb] --(wire)--> [Battery]"
    ].join("\n");
  }
  if (t.includes("plate tectonics")) {
    return [
      "Plate Tectonics (Simplified)",
      "",
      "← Continental Plate || Oceanic Plate →",
      "      ↑ Subduction Zone"
    ].join("\n");
  }
  return "";
}
