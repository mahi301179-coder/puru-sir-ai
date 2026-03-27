/**
 * YouTube Video Engine — Production Grade
 * Fetches educational videos relevant to the topic
 */

// Use import.meta.env for Vite or process.env for Node
const YOUTUBE_API_KEY = (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_YOUTUBE_API_KEY : (typeof process !== 'undefined' ? process.env.YOUTUBE_API_KEY : '')) || 'AIzaSyATFSDGvaSD-INYSpN1PmWu0TroF62a4oA';

/**
 * Search YouTube videos for educational content
 */
async function searchYouTube(chapter, topic, className, subject) {
  try {
    // 1. Build precise educational query
    const baseQuery = `${chapter} ${topic || ''} class ${className} ${subject} explanation`;
    const cleanQuery = baseQuery.replace(/\s+/g, ' ').trim();
    
    console.log(`🔍 Searching YouTube for: ${cleanQuery}`);
    
    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.append('part', 'snippet');
    url.searchParams.append('type', 'video');
    url.searchParams.append('maxResults', '3'); // Strict max 3 limit
    url.searchParams.append('q', cleanQuery);
    url.searchParams.append('key', YOUTUBE_API_KEY);
    url.searchParams.append('videoEmbeddable', 'true');
    // Optional: prioritize educational channels
    // url.searchParams.append('videoCategoryId', '27'); // Education category
    
    const response = await fetch(url.toString());
    
    if (!response.ok) {
      console.error(`YouTube API error: ${response.status}`);
      return [];
    }
    
    const data = await response.json();
    
    if (!data.items || data.items.length === 0) {
      return [];
    }
    
    // 2. Format output strictly
    const videos = data.items.map(item => ({
      videoId: item.id.videoId,
      title: item.snippet.title,
      thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || '',
      channelTitle: item.snippet.channelTitle
    }));
    
    return videos;
    
  } catch (error) {
    console.error('Error searching YouTube:', error);
    return []; // Return empty array on failure, do not crash
  }
}

// Ensure ES6 and CommonJS compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { searchYouTube };
}

export { searchYouTube };
