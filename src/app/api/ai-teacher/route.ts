/**
 * API Endpoint for AI Teacher Chapter Explainer
 * Handles lesson generation requests from frontend
 */

import { teachChapter } from '../services/aiTeacherChapterEngine';
import lessonCache from '../services/lessonCache';

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const className = url.searchParams.get('class');
  const subject = url.searchParams.get('subject');
  const chapter = url.searchParams.get('chapter');

  // Validate required parameters
  if (!className || !subject || !chapter) {
    return Response.json({
      error: 'Missing required parameters: class, subject, chapter',
      required: ['class', 'subject', 'chapter']
    }, { status: 400 });
  }

  // Validate class level
  const validClasses = ['6', '7', '8', '9', '10', '11', '12'];
  if (!validClasses.includes(className)) {
    return Response.json({
      error: 'Invalid class level',
      validClasses
    }, { status: 400 });
  }

  try {
    console.log(`🎓 AI Teacher Request: ${className} ${subject} - ${chapter}`);

    // Check cache first
    const cachedLesson = await lessonCache.get(className, subject, chapter);
    if (cachedLesson) {
      console.log('⚡ Serving cached lesson');
      return Response.json({
        success: true,
        data: cachedLesson,
        cached: true,
        generated_at: new Date().toISOString()
      });
    }

    // Generate new lesson
    console.log('🔄 Generating new lesson...');
    const lesson = await teachChapter(className, subject, chapter);

    // Cache the generated lesson
    await lessonCache.set(className, subject, chapter, lesson);

    console.log('✅ Lesson generated and cached successfully');

    return Response.json({
      success: true,
      data: lesson,
      cached: false,
      generated_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error generating lesson:', error);
    
    return Response.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      generated_at: new Date().toISOString()
    }, { status: 500 });
  }
}

/**
 * Clear cache endpoint
 */
export async function DELETE(request: Request): Promise<Response> {
  try {
    await lessonCache.clearExpired();
    
    return Response.json({
      success: true,
      message: 'Expired cache cleared successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error clearing cache:', error);
    
    return Response.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to clear cache',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

/**
 * Cache statistics endpoint
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const stats = await lessonCache.getStats();
    
    return Response.json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error getting cache stats:', error);
    
    return Response.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get cache stats',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
