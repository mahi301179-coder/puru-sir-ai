/**
 * YouTube Video Fetcher for NCERT Topics
 */

const fetch = require('node-fetch');

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

async function getYouTubeVideos(topic) {
  try {
    if (!topic || topic.length < 3 || !YOUTUBE_API_KEY) {
      return [];
    }

    // Clean topic for search
    const searchQuery = `${topic} class 10 ncert explanation`;
    
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=5&q=${encodeURIComponent(searchQuery)}&type=video&key=${YOUTUBE_API_KEY}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (!data.items || data.items.length === 0) {
      return [];
    }

    return data.items.map(item => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.medium.url,
      channel: item.snippet.channelTitle,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`
    }));

  } catch (error) {
    console.error('YouTube API error:', error);
    return [];
  }
}

module.exports = { getYouTubeVideos };
