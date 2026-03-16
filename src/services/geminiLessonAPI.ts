import { searchKnowledge } from "./vectorSearch";

export async function generateLesson(data: { class: string; subject: string; chapter: string }) {
  try {
    const API_KEY = "YOUR_GEMINI_API_KEY";
    
    // Convert object context into an ideal semantic query
    const searchQuery = `Explain key concepts for ${data.subject} Chapter: ${data.chapter}`;
    
    // Fetch top semantic chunks filtering by class and subject
    const vectorResults = await searchKnowledge(searchQuery, data.class, data.subject);
    
    // Aggregate the retrieved text chunks
    const retrievedText = vectorResults.map((r: any) => r.text).join("\n\n---\n\n");

    const prompt = `Use the following NCERT reference material to answer clearly.\n\n[Retrieved Text]
${retrievedText || "No strict reference found. Please provide a general explanation."}
[/Retrieved Text]\n\nExplain the topic for Class ${data.class} ${data.subject} - ${data.chapter} in simple language with examples and markdown formulation.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ]
        })
      }
    );

    if (!response.ok) {
        console.error("Gemini API error:", response.statusText);
        return { error: "Failed to generate lesson." };
    }

    const json = await response.json();
    return json.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error("Error generating lesson:", error);
    return { error: "An unexpected error occurred." };
  }
}
