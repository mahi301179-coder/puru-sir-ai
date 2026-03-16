export async function loadVideo(topic: string) {
  try {
    const API_KEY = "YOUR_YOUTUBE_API_KEY";
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(topic + " educational")}&type=video&key=${API_KEY}&maxResults=1`
    );

    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Error loading YouTube video:", error);
    return null;
  }
}
