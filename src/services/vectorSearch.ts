/**
 * vectorSearch.ts
 * Local NCERT Semantic Search Engine
 */

export interface NCERTChunk {
  class: string;
  subject: string;
  chapter: string;
  chunk_id: string;
  text: string;
  score?: number;
}

/**
 * Main search function for NCERT content
 * Converts query to embedding and finds top 5 relevant chunks
 */
export async function searchNCERT(query: string, className?: string, subject?: string): Promise<NCERTChunk[]> {
  try {
    const response = await fetch('/api/vector-search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        query: query,
        classFilter: className,
        subjectFilter: subject
      })
    });

    if (!response.ok) {
      console.warn("NCERT search failed:", response.statusText);
      return [];
    }

    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Error during semantic search:", error);
    return [];
  }
}

/**
 * Alias for backward compatibility if needed
 */
export const searchKnowledge = searchNCERT;
