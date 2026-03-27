/**
 * Lesson Caching System
 * Caches generated lessons to prevent regeneration
 */

import { TeachingLesson } from './aiTeacherChapterEngine';

export interface CachedLesson {
  class: string;
  subject: string;
  chapter: string;
  lesson: TeachingLesson;
  generated_at: string;
  expires_at: string;
}

class LessonCache {
  private cacheDir = '/lesson_cache';
  private cacheDuration = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  constructor() {
    this.ensureCacheDirectory();
  }

  /**
   * Ensure cache directory exists
   */
  private ensureCacheDirectory(): void {
    if (typeof window !== 'undefined') {
      // Browser environment - use localStorage
      return;
    }
    
    // Node.js environment - ensure directory exists
    const fs = require('fs');
    const path = require('path');
    
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir, { recursive: true });
    }
  }

  /**
   * Generate cache key for lesson
   */
  private getCacheKey(className: string, subject: string, chapter: string): string {
    return `${className}_${subject}_${chapter}`.toLowerCase().replace(/\s+/g, '_');
  }

  /**
   * Get cached lesson if available and not expired
   */
  async get(className: string, subject: string, chapter: string): Promise<TeachingLesson | null> {
    const cacheKey = this.getCacheKey(className, subject, chapter);
    
    if (typeof window !== 'undefined') {
      // Browser environment - use localStorage
      const cached = localStorage.getItem(`lesson_${cacheKey}`);
      if (cached) {
        const parsed: CachedLesson = JSON.parse(cached);
        if (Date.now() < new Date(parsed.expires_at).getTime()) {
          return parsed.lesson;
        } else {
          localStorage.removeItem(`lesson_${cacheKey}`);
        }
      }
      return null;
    }
    
    // Node.js environment - use file system
    const fs = require('fs').promises;
    const path = require('path');
    const cacheFile = path.join(this.cacheDir, `${cacheKey}.json`);
    
    try {
      const data = await fs.readFile(cacheFile, 'utf8');
      const cached: CachedLesson = JSON.parse(data);
      
      if (Date.now() < new Date(cached.expires_at).getTime()) {
        return cached.lesson;
      } else {
        // Remove expired cache
        await fs.unlink(cacheFile);
      }
    } catch (error) {
      // Cache file doesn't exist or is corrupted
      return null;
    }
    
    return null;
  }

  /**
   * Cache a lesson with expiration
   */
  async set(
    className: string, 
    subject: string, 
    chapter: string, 
    lesson: TeachingLesson
  ): Promise<void> {
    const cacheKey = this.getCacheKey(className, subject, chapter);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.cacheDuration);
    
    const cachedLesson: CachedLesson = {
      class: className,
      subject,
      chapter,
      lesson,
      generated_at: now.toISOString(),
      expires_at: expiresAt.toISOString()
    };
    
    if (typeof window !== 'undefined') {
      // Browser environment - use localStorage
      localStorage.setItem(`lesson_${cacheKey}`, JSON.stringify(cachedLesson));
      return;
    }
    
    // Node.js environment - use file system
    const fs = require('fs').promises;
    const path = require('path');
    const cacheFile = path.join(this.cacheDir, `${cacheKey}.json`);
    
    try {
      await fs.writeFile(cacheFile, JSON.stringify(cachedLesson, null, 2));
      console.log(`💾 Cached lesson: ${cacheKey}`);
    } catch (error) {
      console.error('Error caching lesson:', error);
    }
  }

  /**
   * Clear expired cache entries
   */
  async clearExpired(): Promise<void> {
    if (typeof window !== 'undefined') {
      // Browser environment - check localStorage
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('lesson_')) {
          const cached = localStorage.getItem(key);
          if (cached) {
            const parsed: CachedLesson = JSON.parse(cached);
            if (Date.now() >= new Date(parsed.expires_at).getTime()) {
              localStorage.removeItem(key);
            }
          }
        }
      });
      return;
    }
    
    // Node.js environment - check file system
    const fs = require('fs').promises;
    const path = require('path');
    
    try {
      const files = await fs.readdir(this.cacheDir);
      const now = Date.now();
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(this.cacheDir, file);
          try {
            const data = await fs.readFile(filePath, 'utf8');
            const cached: CachedLesson = JSON.parse(data);
            
            if (now >= new Date(cached.expires_at).getTime()) {
              await fs.unlink(filePath);
              console.log(`🗑️ Removed expired cache: ${file}`);
            }
          } catch (error) {
            // File might be corrupted, remove it
            await fs.unlink(filePath);
          }
        }
      }
    } catch (error) {
      console.error('Error clearing expired cache:', error);
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{ total: number; expired: number; size: string }> {
    if (typeof window !== 'undefined') {
      // Browser environment
      const keys = Object.keys(localStorage).filter(key => key.startsWith('lesson_'));
      let expired = 0;
      
      keys.forEach(key => {
        const cached = localStorage.getItem(key);
        if (cached) {
          const parsed: CachedLesson = JSON.parse(cached);
          if (Date.now() >= new Date(parsed.expires_at).getTime()) {
            expired++;
          }
        }
      });
      
      return {
        total: keys.length,
        expired,
        size: `${(JSON.stringify(localStorage).length / 1024).toFixed(2)} KB`
      };
    }
    
    // Node.js environment
    const fs = require('fs').promises;
    const path = require('path');
    
    try {
      const files = await fs.readdir(this.cacheDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));
      let expired = 0;
      let totalSize = 0;
      
      for (const file of jsonFiles) {
        const filePath = path.join(this.cacheDir, file);
        try {
          const data = await fs.readFile(filePath, 'utf8');
          const cached: CachedLesson = JSON.parse(data);
          
          if (Date.now() >= new Date(cached.expires_at).getTime()) {
            expired++;
          } else {
            totalSize += data.length;
          }
        } catch (error) {
          // Corrupted file
          expired++;
        }
      }
      
      return {
        total: jsonFiles.length,
        expired,
        size: `${(totalSize / 1024).toFixed(2)} KB`
      };
    } catch (error) {
      return { total: 0, expired: 0, size: '0 KB' };
    }
  }
}

// Singleton instance
const lessonCache = new LessonCache();

export default lessonCache;
