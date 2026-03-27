/**
 * AI Teacher Service API Layer
 * Production-grade API service for dynamic AI teaching content
 * Replaces static file-based NCERT system with n8n webhook integration
 */

// Configuration
const AI_TEACHER_CONFIG = {
  n8nWebhookUrl: import.meta.env.VITE_AI_TEACHER_WEBHOOK || 'https://n8n-production-f012.up.railway.app/webhook-test/teach',
  fallbackWebhookUrl: 'https://webhook.site/your-webhook-id', // Fallback for development
  timeout: 30000, // 30 seconds
  retryAttempts: 3,
  retryDelay: 1000, // 1 second
};

// Types for API responses
export interface LessonRequest {
  className: string;
  subject: string;
  chapter: string;
  language?: 'en' | 'hi' | 'mr';
  teachingStyle?: 'interactive' | 'storytelling' | 'step_by_step';
}

export interface LessonResponse {
  success: boolean;
  data?: {
    explanation: string;
    clean_text: string;
    title: string;
    summary: string;
    key_points: string[];
    examples: string[];
    videos?: Array<{
      title: string;
      videoId: string;
      thumbnail: string;
    }>;
    metadata: {
      className: string;
      subject: string;
      chapter: string;
      generatedAt: string;
      processingTime: number;
    };
  };
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
}

export interface TeachingSession {
  id: string;
  request: LessonRequest;
  response: LessonResponse;
  startTime: number;
  endTime: number;
  duration: number;
}

/**
 * Main AI Teacher Service Class
 */
export class AITeacherService {
  private static instance: AITeacherService;
  private config = AI_TEACHER_CONFIG;
  private sessionCache = new Map<string, TeachingSession>();

  private constructor() {}

  public static getInstance(): AITeacherService {
    if (!AITeacherService.instance) {
      AITeacherService.instance = new AITeacherService();
    }
    return AITeacherService.instance;
  }

  /**
   * Fetch lesson from n8n webhook with retry logic
   */
  public async fetchLesson(request: LessonRequest): Promise<LessonResponse> {
    const startTime = Date.now();
    const sessionId = this.generateSessionId(request);

    console.log('🎓 Starting AI Teaching Session:', {
      sessionId,
      className: request.className,
      subject: request.subject,
      chapter: request.chapter,
      language: request.language || 'en'
    });

    try {
      // Attempt API call with retries
      const response = await this.makeApiCallWithRetry(request);
      
      const endTime = Date.now();
      const duration = endTime - startTime;

      // Cache the session
      this.sessionCache.set(sessionId, {
        id: sessionId,
        request,
        response,
        startTime,
        endTime,
        duration
      });

      console.log('✅ AI Teaching Session Completed:', {
        sessionId,
        duration: `${duration}ms`,
        success: response.success
      });

      return response;

    } catch (error) {
      console.error('❌ AI Teaching Session Failed:', {
        sessionId,
        error: error.message,
        duration: `${Date.now() - startTime}ms`
      });

      // Return error response
      return this.createErrorResponse(error, request);
    }
  }

  /**
   * Make API call with retry logic
   */
  private async makeApiCallWithRetry(request: LessonRequest, attempt: number = 1): Promise<LessonResponse> {
    try {
      const response = await this.makeApiCall(request);
      return response;
    } catch (error) {
      if (attempt < this.config.retryAttempts) {
        console.log(`🔄 API call failed, retrying (${attempt}/${this.config.retryAttempts})...`);
        await this.delay(this.config.retryDelay * attempt);
        return this.makeApiCallWithRetry(request, attempt + 1);
      }
      throw error;
    }
  }

  /**
   * Make actual API call to n8n webhook
   */
  private async makeApiCall(request: LessonRequest): Promise<LessonResponse> {
    const webhookUrl = this.config.n8nWebhookUrl;

    const payload = {
      class: request.className,
      subject: request.subject,
      chapter: request.chapter,
      language: request.language || 'en',
      teaching_style: request.teachingStyle || 'interactive',
      timestamp: new Date().toISOString(),
      source: 'puru-sir-ai-webapp'
    };

    console.log('🌐 Calling n8n webhook:', webhookUrl);
    console.log('📤 Payload:', JSON.stringify(payload, null, 2));

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'PuruSirAI-WebApp/1.0',
          'X-Request-ID': this.generateRequestId(),
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('📥 n8n Response:', data);

      // Validate response structure
      return this.validateAndFormatResponse(data, request);

    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error('Request timeout - AI teaching service took too long to respond');
      }
      
      throw error;
    }
  }

  /**
   * Validate and format API response
   */
  private validateAndFormatResponse(data: any, request: LessonRequest): LessonResponse {
    // Handle different response formats from n8n
    if (data.success === false) {
      return {
        success: false,
        error: {
          code: data.error?.code || 'API_ERROR',
          message: data.error?.message || 'Unknown error from AI teaching service',
          details: data.error?.details
        },
        timestamp: new Date().toISOString()
      };
    }

    // Extract lesson content from various response formats
    const explanation = data.explanation || data.clean_text || data.content || data.message || '';
    
    if (!explanation) {
      return {
        success: false,
        error: {
          code: 'NO_CONTENT',
          message: 'AI teaching service returned empty content',
          details: { originalResponse: data }
        },
        timestamp: new Date().toISOString()
      };
    }

    return {
      success: true,
      data: {
        explanation: this.cleanExplanation(explanation),
        clean_text: this.cleanExplanation(explanation),
        title: data.title || `${request.subject} - ${request.chapter}`,
        summary: data.summary || this.generateSummary(explanation),
        key_points: data.key_points || this.extractKeyPoints(explanation),
        examples: data.examples || [],
        videos: data.videos || [],
        metadata: {
          className: request.className,
          subject: request.subject,
          chapter: request.chapter,
          generatedAt: data.generated_at || new Date().toISOString(),
          processingTime: data.processing_time || 0
        }
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Clean and format explanation text
   */
  private cleanExplanation(text: string): string {
    if (!text) return '';
    
    return text
      .replace(/\n{3,}/g, '\n\n') // Remove excessive line breaks
      .replace(/\s{2,}/g, ' ') // Remove excessive spaces
      .replace(/^\s+|\s+$/g, '') // Trim whitespace
      .replace(/[""]/g, '"') // Normalize quotes
      .replace(/['']/g, "'") // Normalize apostrophes
      .trim();
  }

  /**
   * Generate summary from explanation
   */
  private generateSummary(explanation: string): string {
    const sentences = explanation.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const firstTwoSentences = sentences.slice(0, 2);
    return firstTwoSentences.join('. ') + (firstTwoSentences.length > 1 ? '.' : '');
  }

  /**
   * Extract key points from explanation
   */
  private extractKeyPoints(explanation: string): string[] {
    const sentences = explanation.split(/[.!?]+/).filter(s => s.trim().length > 0);
    return sentences
      .filter(sentence => 
        sentence.length > 20 && 
        sentence.length < 100 &&
        (sentence.includes('important') || 
         sentence.includes('key') || 
         sentence.includes('remember') ||
         sentence.includes('note'))
      )
      .slice(0, 5)
      .map(s => s.trim());
  }

  /**
   * Create error response
   */
  private createErrorResponse(error: any, request: LessonRequest): LessonResponse {
    const errorCode = error.code || 'NETWORK_ERROR';
    const errorMessage = error.message || 'Failed to connect to AI teaching service';

    return {
      success: false,
      error: {
        code: errorCode,
        message: errorMessage,
        details: {
          request,
          timestamp: new Date().toISOString()
        }
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Get cached session
   */
  public getSession(sessionId: string): TeachingSession | undefined {
    return this.sessionCache.get(sessionId);
  }

  /**
   * Get all sessions
   */
  public getAllSessions(): TeachingSession[] {
    return Array.from(this.sessionCache.values());
  }

  /**
   * Clear session cache
   */
  public clearCache(): void {
    this.sessionCache.clear();
  }

  /**
   * Utility functions
   */
  private generateSessionId(request: LessonRequest): string {
    return `${request.className}-${request.subject}-${request.chapter}-${Date.now()}`;
  }

  private generateRequestId(): string {
    return `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Health check for the service
   */
  public async healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; details: any }> {
    try {
      const testRequest: LessonRequest = {
        className: '6',
        subject: 'science',
        chapter: 'test'
      };

      const response = await this.makeApiCall(testRequest);
      
      return {
        status: 'healthy',
        details: {
          webhookUrl: this.config.n8nWebhookUrl,
          responseTime: Date.now(),
          lastCheck: new Date().toISOString()
        }
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          error: error.message,
          webhookUrl: this.config.n8nWebhookUrl,
          lastCheck: new Date().toISOString()
        }
      };
    }
  }
}

// Export singleton instance
export const aiTeacherService = AITeacherService.getInstance();

/**
 * Convenience function for direct API calls
 */
export async function fetchLesson(request: LessonRequest): Promise<LessonResponse> {
  return aiTeacherService.fetchLesson(request);
}

/**
 * Hook for React components
 */
export function useAITeacher() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lesson, setLesson] = useState<LessonResponse | null>(null);

  const startLearning = async (request: LessonRequest) => {
    setLoading(true);
    setError(null);
    setLesson(null);

    try {
      const response = await fetchLesson(request);
      
      if (response.success) {
        setLesson(response);
      } else {
        setError(response.error?.message || 'Unknown error occurred');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch lesson');
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    lesson,
    startLearning,
    clearError: () => setError(null),
    clearLesson: () => setLesson(null)
  };
}

// Import React useState for the hook
import { useState } from 'react';
