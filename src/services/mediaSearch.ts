const cache = new Map<string, any>();

// Types for media search
export interface Video {
  id: string;
  title: string;
  thumbnail: string;
  description?: string;
}

export interface Image {
  url: string;
  alt: string;
}

export async function fetchPexelsImages(query: string) {
    const cacheKey = `pexels_${query}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    const API_KEY = import.meta.env.VITE_PEXELS_API_KEY || "KAeYDl3aWeezQvc2kFQUrGQfzGl508atFplQb4CWRgOw9LaQRhbdQ3qg";
    try {
        const response = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=3&orientation=landscape`, {
            headers: { Authorization: API_KEY }
        });
        const data = await response.json();
        
        // Only map if we actually have photos
        if (!data.photos || data.photos.length === 0) {
            console.warn(`Pexels: No relevant images found for "${query}"`);
            return [];
        }

        const images = data.photos.map((p: any) => ({
            url: p.src.large,
            alt: p.alt || query
        }));
        cache.set(cacheKey, images);
        return images;
    } catch (e) {
        console.error("Pexels error:", e);
        return [];
    }
}

export async function fetchWikimediaImages(query: string) {
    const cacheKey = `wiki_${query}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    try {
        const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&generator=search&gsrsearch=filetype:bitmap|drawing%20${encodeURIComponent(query)}&gsrlimit=3&iiprop=url|extmetadata&origin=*`;
        const response = await fetch(url);
        const data = await response.json();
        
        const images: any[] = [];
        if (data.query && data.query.pages) {
            Object.values(data.query.pages).forEach((page: any) => {
                if (page.imageinfo && page.imageinfo[0]) {
                    images.push({
                        url: page.imageinfo[0].url,
                        alt: page.title.replace('File:', '') || query
                    });
                }
            });
        }
        
        cache.set(cacheKey, images);
        return images;
    } catch (e) {
        console.error("Wikimedia error:", e);
        return [];
    }
}

async function fetchWikiSummaryImage(topic: string) {
    try {
        const safe = encodeURIComponent(String(topic || "").trim().replace(/\s+/g, " "));
        const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${safe}`;
        const resp = await fetch(url);
        if (!resp.ok) return [];
        const data = await resp.json();
        const thumb = data.thumbnail?.source || "";
        if (thumb) {
            return [{ url: thumb, alt: data.title || topic }];
        }
        return [];
    } catch {
        return [];
    }
}

export async function fetchYouTubeVideos(query: string): Promise<Video[]> {
    const cacheKey = `youtube_${query}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    // Try multiple API keys in case one fails
    const API_KEYS = [
        import.meta.env.VITE_YOUTUBE_API_KEY,
        "AIzaSyATFSDGvaSD-INYSpN1PmWu0TroF62a4oA",
        "AIzaSyB4B1k8XK5E6F7G8H9I0J1K2L3M4N5O6P7"
    ].filter(key => key && key.trim() !== '');

    for (const API_KEY of API_KEYS) {
        try {
            console.log(`🔍 Searching YouTube for: ${query}`);
            const response = await fetch(
                `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&maxResults=3&type=video&key=${API_KEY}`
            );
            
            if (!response.ok) {
                console.warn(`YouTube API failed with key ${API_KEY.substring(0, 10)}...: ${response.statusText}`);
                continue;
            }
            
            const data = await response.json();
            
            if (data.error) {
                console.warn(`YouTube API error: ${data.error.message}`);
                continue;
            }
            
            const videos = data.items?.map((v: any) => ({
                id: v.id.videoId,
                title: v.snippet.title,
                thumbnail: v.snippet.thumbnails.high.url,
                description: v.snippet.description
            })) || [];
            
            console.log(`✅ Found ${videos.length} YouTube videos for: ${query}`);
            cache.set(cacheKey, videos);
            return videos;
            
        } catch (e) {
            console.error(`YouTube error with key ${API_KEY.substring(0, 10)}...:`, e);
            continue;
        }
    }
    
    console.warn(`❌ All YouTube API keys failed for query: ${query}`);
    return [];
}

export async function fetchConceptImages(subject: string, chapter: string, topic: string) {
  const base = `${subject} ${chapter} ${topic}`.toLowerCase();
  const { matchDiagramQuery } = await import("../config/diagramAllowlist");
  const allow = matchDiagramQuery(subject, chapter, topic);
  const diagramQuery = `${(allow || base)} diagram labeled schematic ncert`;
  const wiki = await fetchWikimediaImages(diagramQuery);
  if (wiki && wiki.length > 0) return wiki;
  // Try Wikipedia summary thumbnail for the exact topic as a secondary source
  const wikiThumb = await fetchWikiSummaryImage(topic);
  if (wikiThumb && wikiThumb.length > 0) return wikiThumb;
  const pex = await fetchPexelsImages(`${allow || base} diagram`);
  return pex || [];
}
