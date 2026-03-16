export async function loadImages(topic: string) {
  try {
    const API_KEY = "YOUR_PEXELS_API_KEY";
    const response = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(topic)}&per_page=3`,
      {
        headers: {
          Authorization: API_KEY
        }
      }
    );

    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Error loading images:", error);
    return null;
  }
}
