/**
 * Comprehensive Error Handling System
 * Production-grade error management for AI Teaching Platform
 */

// Error Categories
export enum ErrorCategory {
  NETWORK = 'NETWORK',
  API = 'API',
  VALIDATION = 'VALIDATION',
  AUTHENTICATION = 'AUTHENTICATION',
  RATE_LIMIT = 'RATE_LIMIT',
  TIMEOUT = 'TIMEOUT',
  CONTENT = 'CONTENT',
  SYSTEM = 'SYSTEM',
  USER_INPUT = 'USER_INPUT'
}

// Error Severity Levels
export enum ErrorSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

// Custom Error Class
export class AITeachingError extends Error {
  public readonly category: ErrorCategory;
  public readonly severity: ErrorSeverity;
  public readonly code: string;
  public readonly userMessage: string;
  public readonly technicalMessage: string;
  public readonly context?: any;
  public readonly timestamp: Date;
  public readonly retryable: boolean;
  public readonly suggestedAction?: string;

  constructor(options: {
    category: ErrorCategory;
    severity: ErrorSeverity;
    code: string;
    userMessage: string;
    technicalMessage?: string;
    context?: any;
    retryable?: boolean;
    suggestedAction?: string;
  }) {
    super(options.technicalMessage || options.userMessage);
    
    this.category = options.category;
    this.severity = options.severity;
    this.code = options.code;
    this.userMessage = options.userMessage;
    this.technicalMessage = options.technicalMessage || options.userMessage;
    this.context = options.context;
    this.timestamp = new Date();
    this.retryable = options.retryable ?? false;
    this.suggestedAction = options.suggestedAction;
    
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AITeachingError);
    }
  }

  toJSON() {
    return {
      name: this.name,
      category: this.category,
      severity: this.severity,
      code: this.code,
      userMessage: this.userMessage,
      technicalMessage: this.technicalMessage,
      context: this.context,
      timestamp: this.timestamp,
      retryable: this.retryable,
      suggestedAction: this.suggestedAction,
      stack: this.stack
    };
  }
}

// Error Factory
export class ErrorFactory {
  static networkError(message: string, context?: any): AITeachingError {
    return new AITeachingError({
      category: ErrorCategory.NETWORK,
      severity: ErrorSeverity.HIGH,
      code: 'NETWORK_ERROR',
      userMessage: 'Unable to connect to the teaching service. Please check your internet connection.',
      technicalMessage: message,
      context,
      retryable: true,
      suggestedAction: 'Check your internet connection and try again.'
    });
  }

  static apiError(message: string, statusCode?: number, context?: any): AITeachingError {
    const isRetryable = statusCode ? [500, 502, 503, 504].includes(statusCode) : false;
    
    return new AITeachingError({
      category: ErrorCategory.API,
      severity: ErrorSeverity.HIGH,
      code: `API_ERROR_${statusCode || 'UNKNOWN'}`,
      userMessage: 'The teaching service is temporarily unavailable. Please try again later.',
      technicalMessage: message,
      context: { ...context, statusCode },
      retryable: isRetryable,
      suggestedAction: isRetryable ? 'Wait a moment and try again.' : 'Contact support if the problem persists.'
    });
  }

  static rateLimitError(message: string, context?: any): AITeachingError {
    return new AITeachingError({
      category: ErrorCategory.RATE_LIMIT,
      severity: ErrorSeverity.MEDIUM,
      code: 'RATE_LIMIT',
      userMessage: 'Too many requests. Please wait a moment before trying again.',
      technicalMessage: message,
      context,
      retryable: true,
      suggestedAction: 'Wait a few seconds before making another request.'
    });
  }

  static timeoutError(message: string, context?: any): AITeachingError {
    return new AITeachingError({
      category: ErrorCategory.TIMEOUT,
      severity: ErrorSeverity.MEDIUM,
      code: 'TIMEOUT',
      userMessage: 'The request took too long to complete. Please try again.',
      technicalMessage: message,
      context,
      retryable: true,
      suggestedAction: 'Try again with a simpler request or check your connection speed.'
    });
  }

  static validationError(message: string, field?: string, context?: any): AITeachingError {
    return new AITeachingError({
      category: ErrorCategory.VALIDATION,
      severity: ErrorSeverity.LOW,
      code: 'VALIDATION_ERROR',
      userMessage: `Invalid input: ${field || 'Please check your input and try again.'}`,
      technicalMessage: message,
      context: { ...context, field },
      retryable: false,
      suggestedAction: 'Please correct the input and try again.'
    });
  }

  static contentError(message: string, context?: any): AITeachingError {
    return new AITeachingError({
      category: ErrorCategory.CONTENT,
      severity: ErrorSeverity.MEDIUM,
      code: 'CONTENT_ERROR',
      userMessage: 'The teaching content could not be generated. Please try a different topic.',
      technicalMessage: message,
      context,
      retryable: true,
      suggestedAction: 'Try selecting a different chapter or subject.'
    });
  }

  static authenticationError(message: string, context?: any): AITeachingError {
    return new AITeachingError({
      category: ErrorCategory.AUTHENTICATION,
      severity: ErrorSeverity.HIGH,
      code: 'AUTH_ERROR',
      userMessage: 'Authentication failed. Please log in again.',
      technicalMessage: message,
      context,
      retryable: false,
      suggestedAction: 'Please log out and log back in to continue.'
    });
  }

  static systemError(message: string, context?: any): AITeachingError {
    return new AITeachingError({
      category: ErrorCategory.SYSTEM,
      severity: ErrorSeverity.CRITICAL,
      code: 'SYSTEM_ERROR',
      userMessage: 'A system error occurred. Our team has been notified.',
      technicalMessage: message,
      context,
      retryable: false,
      suggestedAction: 'Please try again later or contact support if the problem persists.'
    });
  }

  static userInputError(message: string, context?: any): AITeachingError {
    return new AITeachingError({
      category: ErrorCategory.USER_INPUT,
      severity: ErrorSeverity.LOW,
      code: 'USER_INPUT_ERROR',
      userMessage: 'Please check your input and try again.',
      technicalMessage: message,
      context,
      retryable: false,
      suggestedAction: 'Please correct the highlighted fields and try again.'
    });
  }
}

// Error Handler Class
export class ErrorHandler {
  private static instance: ErrorHandler;
  private errorLog: Array<AITeachingError & { id: string }> = [];
  private maxLogSize = 1000;
  private errorCallbacks: Array<(error: AITeachingError) => void> = [];

  private constructor() {}

  public static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  // Handle and log errors
  public handleError(error: AITeachingError | Error | string, context?: any): AITeachingError {
    let teachingError: AITeachingError;

    if (error instanceof AITeachingError) {
      teachingError = error;
    } else if (error instanceof Error) {
      teachingError = ErrorFactory.systemError(error.message, context);
    } else if (typeof error === 'string') {
      teachingError = ErrorFactory.systemError(error, context);
    } else {
      teachingError = ErrorFactory.systemError('Unknown error occurred', context);
    }

    // Add to error log
    this.logError(teachingError);

    // Notify callbacks
    this.notifyCallbacks(teachingError);

    // Send to monitoring service in production
    if (process.env.NODE_ENV === 'production') {
      this.sendToMonitoringService(teachingError);
    }

    return teachingError;
  }

  // Log error to internal storage
  private logError(error: AITeachingError): void {
    const errorWithId = { ...error, id: this.generateErrorId() };
    
    this.errorLog.push(errorWithId);
    
    // Maintain log size
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(-this.maxLogSize);
    }

    // Console logging
    console.error('🚨 AITeaching Error:', {
      id: errorWithId.id,
      category: error.category,
      severity: error.severity,
      code: error.code,
      userMessage: error.userMessage,
      timestamp: error.timestamp,
      context: error.context
    });
  }

  // Notify all registered callbacks
  private notifyCallbacks(error: AITeachingError): void {
    this.errorCallbacks.forEach(callback => {
      try {
        callback(error);
      } catch (callbackError) {
        console.error('Error in error callback:', callbackError);
      }
    });
  }

  // Send to monitoring service
  private sendToMonitoringService(error: AITeachingError): void {
    // In production, this would send to services like:
    // - Sentry
    // - DataDog
    // - New Relic
    // - Custom monitoring API
    
    try {
      // Example monitoring service call
      fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(error.toJSON())
      }).catch(() => {
        // Silently fail monitoring to avoid infinite error loops
      });
    } catch (monitoringError) {
      console.error('Failed to send error to monitoring service:', monitoringError);
    }
  }

  // Register error callback
  public onError(callback: (error: AITeachingError) => void): () => void {
    this.errorCallbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.errorCallbacks.indexOf(callback);
      if (index > -1) {
        this.errorCallbacks.splice(index, 1);
      }
    };
  }

  // Get error statistics
  public getErrorStats(): {
    total: number;
    byCategory: Record<ErrorCategory, number>;
    bySeverity: Record<ErrorSeverity, number>;
    recent: Array<AITeachingError & { id: string }>;
  } {
    const byCategory = Object.values(ErrorCategory).reduce((acc, category) => {
      acc[category] = 0;
      return acc;
    }, {} as Record<ErrorCategory, number>);

    const bySeverity = Object.values(ErrorSeverity).reduce((acc, severity) => {
      acc[severity] = 0;
      return acc;
    }, {} as Record<ErrorSeverity, number>);

    this.errorLog.forEach(error => {
      byCategory[error.category]++;
      bySeverity[error.severity]++;
    });

    return {
      total: this.errorLog.length,
      byCategory,
      bySeverity,
      recent: this.errorLog.slice(-10)
    };
  }

  // Clear error log
  public clearLog(): void {
    this.errorLog = [];
  }

  // Get error by ID
  public getError(id: string): (AITeachingError & { id: string }) | undefined {
    return this.errorLog.find(error => error.id === id);
  }

  // Generate unique error ID
  private generateErrorId(): string {
    return `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Retry mechanism
  public async retry<T>(
    operation: () => Promise<T>,
    maxAttempts: number = 3,
    delay: number = 1000
  ): Promise<T> {
    let lastError: AITeachingError;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = this.handleError(error, { attempt, maxAttempts });
        
        if (attempt === maxAttempts || !lastError.retryable) {
          throw lastError;
        }

        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, delay * attempt));
      }
    }

    throw lastError!;
  }

  // Circuit breaker pattern
  public createCircuitBreaker<T>(
    operation: () => Promise<T>,
    options: {
      failureThreshold?: number;
      resetTimeout?: number;
      monitoringPeriod?: number;
    } = {}
  ) {
    const {
      failureThreshold = 5,
      resetTimeout = 60000, // 1 minute
      monitoringPeriod = 10000 // 10 seconds
    } = options;

    let failures = 0;
    let lastFailureTime = 0;
    let state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';

    return async (): Promise<T> => {
      const now = Date.now();

      // Check if circuit should reset
      if (state === 'OPEN' && now - lastFailureTime > resetTimeout) {
        state = 'HALF_OPEN';
        failures = 0;
      }

      // Reject if circuit is open
      if (state === 'OPEN') {
        throw ErrorFactory.systemError('Circuit breaker is OPEN', { state });
      }

      try {
        const result = await operation();
        
        // Reset on success
        if (state === 'HALF_OPEN') {
          state = 'CLOSED';
          failures = 0;
        }
        
        return result;
      } catch (error) {
        failures++;
        lastFailureTime = now;

        // Open circuit if threshold reached
        if (failures >= failureThreshold) {
          state = 'OPEN';
        }

        throw this.handleError(error, { circuitState: state, failures });
      }
    };
  }
}

// Global error handler instance
export const errorHandler = ErrorHandler.getInstance();

// React Hook for error handling
export function useErrorHandler() {
  const [error, setError] = useState<AITeachingError | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleError = (error: AITeachingError | Error | string, context?: any) => {
    const teachingError = errorHandler.handleError(error, context);
    setError(teachingError);
    return teachingError;
  };

  const clearError = () => {
    setError(null);
  };

  const executeWithErrorHandling = async <T>(
    operation: () => Promise<T>,
    context?: any
  ): Promise<T | null> => {
    setIsLoading(true);
    clearError();

    try {
      return await operation();
    } catch (error) {
      handleError(error, context);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    error,
    isLoading,
    handleError,
    clearError,
    executeWithErrorHandling
  };
}

// Error Boundary Component
interface ErrorBoundaryState {
  hasError: boolean;
  error: AITeachingError | null;
}

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren<{ fallback?: React.ComponentType<{ error: AITeachingError }> }>,
  ErrorBoundaryState
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const teachingError = errorHandler.handleError(error);
    return {
      hasError: true,
      error: teachingError
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    errorHandler.handleError(error, { errorInfo });
  }

  render() {
    if (this.state.hasError && this.state.error) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return <FallbackComponent error={ this.state.error} />;
    }

    return this.props.children;
  }
}

// Default Error Fallback Component
const DefaultErrorFallback: React.FC<{ error: AITeachingError }> = ({ error }) => {
  return (
    <div className="error-boundary-fallback">
      <div className="error-icon">⚠️</div>
      <h2 className="error-title">Something went wrong</h2>
      <p className="error-message">{error.userMessage}</p>
      {error.suggestedAction && (
        <p className="error-suggestion">
          <strong>Suggestion:</strong> {error.suggestedAction}
        </p>
      )}
      <button 
        className="error-retry-btn"
        onClick={() => window.location.reload()}
      >
        Reload Page
      </button>
      <style jsx>{`
        .error-boundary-fallback {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 50vh;
          padding: 2rem;
          text-align: center;
        }
        .error-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
        }
        .error-title {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 1rem;
        }
        .error-message {
          color: #6b7280;
          margin-bottom: 1rem;
          max-width: 500px;
        }
        .error-suggestion {
          color: #374151;
          margin-bottom: 2rem;
          max-width: 500px;
        }
        .error-retry-btn {
          padding: 0.75rem 2rem;
          background: #667eea;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
        }
        .error-retry-btn:hover {
          background: #5a67d8;
        }
      `}</style>
    </div>
  );
};

// Import React for hooks and components
import React, { useState } from 'react';
