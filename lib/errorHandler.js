/**
 * Comprehensive Error Handling System
 * Production-grade error management for Puru Sir AI platform
 */

// Error categories and codes
const ERROR_CODES = {
  // Content errors (1000-1999)
  CONTENT_NOT_FOUND: 1001,
  CONTENT_FORMAT_INVALID: 1002,
  CONTENT_QUALITY_POOR: 1003,
  CONTENT_TOO_LARGE: 1004,
  
  // API errors (2000-2999)
  API_RATE_LIMIT: 2001,
  API_KEY_INVALID: 2002,
  API_SERVICE_UNAVAILABLE: 2003,
  API_TIMEOUT: 2004,
  
  // System errors (3000-3999)
  DATABASE_CONNECTION_FAILED: 3001,
  FILE_NOT_FOUND: 3002,
  PERMISSION_DENIED: 3003,
  MEMORY_LIMIT_EXCEEDED: 3004,
  
  // Validation errors (4000-4999)
  VALIDATION_FAILED: 4001,
  MISSING_REQUIRED_FIELD: 4002,
  INVALID_DATA_FORMAT: 4003,
  AUTHENTICATION_FAILED: 4004,
  
  // Network errors (5000-5999)
  NETWORK_CONNECTION_FAILED: 5001,
  REQUEST_TIMEOUT: 5002,
  SERVER_INTERNAL_ERROR: 5003,
  SERVICE_UNAVAILABLE: 5004
};

// Error messages in multiple languages
const ERROR_MESSAGES = {
  en: {
    [ERROR_CODES.CONTENT_NOT_FOUND]: 'Content not found',
    [ERROR_CODES.CONTENT_FORMAT_INVALID]: 'Content format is invalid',
    [ERROR_CODES.CONTENT_QUALITY_POOR]: 'Content quality is too poor for teaching',
    [ERROR_CODES.API_RATE_LIMIT]: 'Too many requests. Please try again later',
    [ERROR_CODES.API_KEY_INVALID]: 'API key is invalid or expired',
    [ERROR_CODES.DATABASE_CONNECTION_FAILED]: 'Database connection failed',
    [ERROR_CODES.VALIDATION_FAILED]: 'Validation failed',
    [ERROR_CODES.MISSING_REQUIRED_FIELD]: 'Required field is missing',
    [ERROR_CODES.NETWORK_CONNECTION_FAILED]: 'Network connection failed',
    [ERROR_CODES.REQUEST_TIMEOUT]: 'Request timed out'
  },
  hi: {
    [ERROR_CODES.CONTENT_NOT_FOUND]: 'सामग्य नहीं मिली',
    [ERROR_CODES.CONTENT_FORMAT_INVALID]: 'सामग्य प्रारूप अमान्य है',
    [ERROR_CODES.CONTENT_QUALITY_POOR]: 'सामग्य गुणवन्ह बहुत खराब है',
    [ERROR_CODES.API_RATE_LIMIT]: 'बहुत सारे अनुरोदन। कृपया करें',
    [ERROR_CODES.DATABASE_CONNECTION_FAILED]: 'डेटाबेस कनेक्शन विफल नहीं हो सका',
    [ERROR_CODES.VALIDATION_FAILED]: 'सत्यापन विफल नहीं हो सका',
    [ERROR_CODES.MISSING_REQUIRED_FIELD]: 'आवश्यक फ़ील्ड गुम है',
    [ERROR_CODES.NETWORK_CONNECTION_FAILED]: 'नेटवर्क कनेक्शन विफल नहीं हो सका'
  },
  mr: {
    [ERROR_CODES.CONTENT_NOT_FOUND]: 'सामग्य सापडले नाही',
    [ERROR_CODES.CONTENT_FORMAT_INVALID]: 'सामग्य स्वरूप अयोगट्य आहे',
    [ERROR_CODES.CONTENT_QUALITY_POOR]: 'सामग्य दर्जघा वाट आहे',
    [ERROR_CODES.API_RATE_LIMIT]: 'खूप वेळती करून द्या',
    [ERROR_CODES.DATABASE_CONNECTION_FAILED]: 'डेटाबेस जोडला शक्कल नाही',
    [ERROR_CODES.VALIDATION_FAILED]: 'तपासणी अयशी झाली',
    [ERROR_CODES.MISSING_REQUIRED_FIELD]: 'गरजाव फील्ड आहे',
    [ERROR_CODES.NETWORK_CONNECTION_FAILED]: 'नेटवर्क जोडला शक्कल नाही'
  }
};

/**
 * Error class for structured error handling
 */
class PuruSirError extends Error {
  constructor(code, message, details = null, language = 'en') {
    super(message);
    this.name = 'PuruSirError';
    this.code = code;
    this.details = details;
    this.language = language;
    this.timestamp = new Date().toISOString();
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details,
      language: this.language,
      timestamp: this.timestamp,
      stack: this.stack
    };
  }
}

/**
 * Error handler utility functions
 */
const ErrorHandler = {
  /**
   * Create and log error
   */
  create: (code, originalError = null, details = null, language = 'en') => {
    const message = ERROR_MESSAGES[language]?.[code] || ERROR_MESSAGES.en[code] || 'Unknown error occurred';
    const error = new PuruSirError(code, message, details, language);
    
    // Log error details
    console.error('🚨 Puru Sir AI Error:', {
      code,
      message,
      details,
      language,
      timestamp: error.timestamp,
      stack: error.stack
    });
    
    return error;
  },

  /**
   * Handle content quality errors
   */
  handleContentQuality: (content, language = 'en') => {
    const issues = [];
    
    // Check for broken words
    const brokenWords = content.match(/\b(th e|lea rning|te ching|st udy)\b/gi);
    if (brokenWords) {
      issues.push('Contains broken words from OCR/text processing');
    }
    
    // Check for excessive fragmentation
    const sentences = content.split(/[.!?]+/);
    const shortSentences = sentences.filter(s => s.trim().split(/\s+/).length < 3);
    if (shortSentences.length > sentences.length * 0.6) {
      issues.push('Content is too fragmented with short sentences');
    }
    
    // Check for repetition
    const words = content.toLowerCase().split(/\s+/);
    const wordFreq = {};
    words.forEach(word => {
      if (word.length > 4) {
        wordFreq[word] = (wordFreq[word] || 0) + 1;
      }
    });
    
    const repetitiveWords = Object.entries(wordFreq)
      .filter(([word, freq]) => freq > 3 && word.length > 5)
      .map(([word]) => word);
    
    if (repetitiveWords.length > 0) {
      issues.push(`Repetitive words: ${repetitiveWords.join(', ')}`);
    }
    
    if (issues.length > 0) {
      throw ErrorHandler.create(ERROR_CODES.CONTENT_QUALITY_POOR, null, { issues });
    }
    
    return { isValid: true, issues: [] };
  },

  /**
   * Handle API errors with retry logic
   */
  handleAPIError: (error, retryCount = 0, maxRetries = 3) => {
    console.error(`🌐 API Error (attempt ${retryCount + 1}):`, error);
    
    if (retryCount >= maxRetries) {
      throw ErrorHandler.create(ERROR_CODES.API_SERVICE_UNAVAILABLE, 
        `Service unavailable after ${maxRetries} attempts: ${error.message}`);
    }
    
    // Determine error type and suggest retry
    if (error.status === 429) {
      throw ErrorHandler.create(ERROR_CODES.API_RATE_LIMIT, 
        'Rate limit exceeded. Please try again later.');
    }
    
    if (error.status >= 500) {
      throw ErrorHandler.create(ERROR_CODES.API_SERVICE_UNAVAILABLE, 
        'Service temporarily unavailable. Please try again.');
    }
    
    if (error.status === 401 || error.status === 403) {
      throw ErrorHandler.create(ERROR_CODES.API_KEY_INVALID, 
        'Authentication failed. Please check API credentials.');
    }
    
    throw ErrorHandler.create(ERROR_CODES.NETWORK_CONNECTION_FAILED, error.message);
  },

  /**
   * Handle validation errors
   */
  handleValidationError: (field, value, rules, language = 'en') => {
    const errors = [];
    
    for (const rule of rules) {
      if (!rule.test(value)) {
        errors.push(rule.message);
      }
    }
    
    if (errors.length > 0) {
      throw ErrorHandler.create(ERROR_CODES.VALIDATION_FAILED, null, {
        field,
        value,
        errors
      });
    }
  },

  /**
   * Handle file system errors
   */
  handleFileError: (error, filePath, operation = 'read') => {
    console.error(`📁 File ${operation} error:`, {
      filePath,
      error: error.message,
      code: error.code
    });
    
    if (error.code === 'ENOENT') {
      throw ErrorHandler.create(ERROR_CODES.FILE_NOT_FOUND, 
        `File not found: ${filePath}`);
    }
    
    if (error.code === 'EACCES') {
      throw ErrorHandler.create(ERROR_CODES.PERMISSION_DENIED, 
        `Permission denied: ${filePath}`);
    }
    
    throw ErrorHandler.create(ERROR_CODES.SERVER_INTERNAL_ERROR, 
      `File system error: ${error.message}`);
  },

  /**
   * Get user-friendly error message
   */
  getUserMessage: (error, language = 'en') => {
    if (error instanceof PuruSirError) {
      return error.message;
    }
    
    // Default error handling
    const commonMessages = {
      [ERROR_CODES.CONTENT_NOT_FOUND]: 'The requested content could not be found. Please try a different topic.',
      [ERROR_CODES.CONTENT_QUALITY_POOR]: 'The source content quality is too poor. Please try with cleaner material.',
      [ERROR_CODES.API_RATE_LIMIT]: 'Too many requests. Please wait a moment and try again.',
      [ERROR_CODES.NETWORK_CONNECTION_FAILED]: 'Network connection failed. Please check your internet connection.',
      [ERROR_CODES.REQUEST_TIMEOUT]: 'Request timed out. Please try again.',
      [ERROR_CODES.SERVER_INTERNAL_ERROR]: 'Server error occurred. Please try again later.'
    };
    
    return commonMessages[error.code] || error.message || 'An unexpected error occurred.';
  },

  /**
   * Log error for monitoring
   */
  logError: (error, context = {}) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      type: 'error',
      code: error.code || 'UNKNOWN',
      message: error.message,
      context,
      stack: error.stack
    };
    
    console.error('🚨 Puru Sir AI Error Log:', logEntry);
    
    // In production, this would send to logging service
    if (process.env.NODE_ENV === 'production') {
      // sendToLoggingService(logEntry);
    }
  },

  /**
   * Create success response
   */
  createSuccessResponse: (data, message = 'Operation completed successfully') => {
    return {
      success: true,
      data,
      message,
      timestamp: new Date().toISOString()
    };
  },

  /**
   * Create error response
   */
  createErrorResponse: (error, language = 'en') => {
    return {
      success: false,
      error: {
        code: error.code || 'UNKNOWN',
        message: ErrorHandler.getUserMessage(error, language),
        details: error.details
      },
      timestamp: new Date().toISOString()
    };
  }
};

// Validation rules
const VALIDATION_RULES = {
  className: {
    test: (value) => ['6', '7', '8', '9', '10', '11', '12'].includes(value),
    message: 'Class must be between 6 and 12'
  },
  subject: {
    test: (value) => value && value.length >= 2 && value.length <= 50,
    message: 'Subject must be between 2 and 50 characters'
  },
  chapter: {
    test: (value) => value && value.length >= 2 && value.length <= 100,
    message: 'Chapter must be between 2 and 100 characters'
  },
  language: {
    test: (value) => ['en', 'hi', 'mr'].includes(value),
    message: 'Language must be one of: en, hi, mr'
  }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ErrorHandler,
    ERROR_CODES,
    ERROR_MESSAGES,
    VALIDATION_RULES,
    PuruSirError
  };
}

// Export for ES6 modules
export {
  ErrorHandler,
  ERROR_CODES,
  ERROR_MESSAGES,
  VALIDATION_RULES,
  PuruSirError
};
