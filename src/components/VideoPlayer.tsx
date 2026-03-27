/**
 * Enhanced Video Component with Better Error Handling and Visibility
 */

import React, { useState, useEffect } from 'react';
import { Play, AlertCircle, Loader2 } from 'lucide-react';

interface VideoPlayerProps {
  videoId: string;
  title: string;
  className?: string;
}

export default function VideoPlayer({ videoId, title, className = "" }: VideoPlayerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
  }, [videoId]);

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  if (!videoId) {
    return (
      <div className={`aspect-video bg-slate-100 rounded-2xl flex items-center justify-center ${className}`}>
        <div className="text-center p-6">
          <AlertCircle className="h-12 w-12 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">Video not available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`aspect-video bg-slate-900 rounded-2xl overflow-hidden shadow-xl border border-slate-200 relative ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 bg-slate-900 flex items-center justify-center z-10">
          <Loader2 className="h-8 w-8 text-white animate-spin" />
        </div>
      )}
      
      {hasError ? (
        <div className="absolute inset-0 bg-slate-100 flex items-center justify-center z-10">
          <div className="text-center p-6">
            <AlertCircle className="h-12 w-12 text-slate-400 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">Video failed to load</p>
            <button 
              onClick={() => window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank')}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Watch on YouTube
            </button>
          </div>
        </div>
      ) : (
        <iframe
          width="100%"
          height="100%"
          src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&autohide=1&showinfo=0`}
          title={title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="w-full h-full"
          onLoad={handleLoad}
          onError={handleError}
          loading="lazy"
        />
      )}
    </div>
  );
}

interface VideoSectionProps {
  videos: Array<{ id: string; title: string; thumbnail?: string }>;
  className?: string;
}

export function VideoSection({ videos, className = "" }: VideoSectionProps) {
  if (!videos || videos.length === 0) {
    return null;
  }

  return (
    <section className={`video-section ${className}`}>
      <div className="flex items-center gap-3 mb-6">
        <Play className="h-6 w-6 text-red-600" />
        <h3 className="text-xl font-bold text-slate-900">Educational Videos</h3>
        <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
          {videos.length} video{videos.length > 1 ? 's' : ''} available
        </span>
      </div>
      
      <div className="grid gap-6 lg:grid-cols-2">
        {videos.slice(0, 2).map((video, index) => (
          <div key={video.id || index} className="space-y-3">
            <VideoPlayer 
              videoId={video.id} 
              title={video.title}
              className="shadow-lg"
            />
            <div className="px-2">
              <h4 className="font-semibold text-slate-800 text-sm line-clamp-2">
                {video.title}
              </h4>
            </div>
          </div>
        ))}
      </div>
      
      {videos.length > 2 && (
        <div className="mt-6 text-center">
          <button className="text-blue-600 hover:text-blue-700 font-medium text-sm underline">
            View all {videos.length} videos
          </button>
        </div>
      )}
    </section>
  );
}
