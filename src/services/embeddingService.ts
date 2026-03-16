import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';

export async function generateEmbedding(text: string) {
  try {
    const embeddings = new GoogleGenerativeAIEmbeddings({
      modelName: 'text-embedding-004',
      apiKey: "YOUR_GEMINI_API_KEY", // In production, never expose this in the frontend
    });

    // Langchain returns a 1D array representing the dense vector
    const vector = await embeddings.embedQuery(text);
    return vector;
  } catch (error) {
    console.error("Error generating embedding:", error);
    return null;
  }
}
