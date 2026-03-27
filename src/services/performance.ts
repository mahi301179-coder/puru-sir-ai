/**
 * Performance Optimization System
 * Production-grade performance management for AI Teaching Platform
 */

// Performance monitoring and optimization utilities
export class PerformanceOptimizer {
  private static instance: PerformanceOptimizer;
  private metrics: Map<string, PerformanceMetric> = new Map();
  private observers: PerformanceObserver[] = [];
  private config: PerformanceConfig;

  private constructor() {
    this.config = {
      enableMetrics: process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'production',
      enableCaching: true,
      enableLazyLoading: true,
      enableCodeSplitting: true,
      enableImageOptimization: true,
      enableApiOptimization: true,
      maxCacheSize: 100,
      cacheTimeout: 5 * 60 * 1000, // 5 minutes
      apiTimeout: 30000, // 30 seconds
      retryAttempts: 3,
      retryDelay: 1000
    };
  }

  public static getInstance(): PerformanceOptimizer {
    if (!PerformanceOptimizer.instance) {
      PerformanceOptimizer.instance = new PerformanceOptimizer();
    }
    return PerformanceOptimizer.instance;
  }

  // Initialize performance monitoring
  public initialize(): void {
    if (!this.config.enableMetrics) return;

    this.setupPerformanceObservers();
    this.setupMemoryMonitoring();
    this.setupNetworkMonitoring();
  }

  // Setup performance observers
  private setupPerformanceObservers(): void {
    try {
      // Navigation timing
      const navObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'navigation') {
            this.recordMetric('page_load', entry.duration);
          }
        });
      });
      navObserver.observe({ entryTypes: ['navigation'] });
      this.observers.push(navObserver);

      // Resource timing
      const resourceObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'resource') {
            this.recordMetric(`resource_${entry.name}`, entry.duration);
          }
        });
      });
      resourceObserver.observe({ entryTypes: ['resource'] });
      this.observers.push(resourceObserver);

      // Long tasks
      const longTaskObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'longtask') {
            this.recordMetric('long_task', entry.duration);
          }
        });
      });
      longTaskObserver.observe({ entryTypes: ['longtask'] });
      this.observers.push(longTaskObserver);

    } catch (error) {
      console.warn('Performance observers not supported:', error);
    }
  }

  // Setup memory monitoring
  private setupMemoryMonitoring(): void {
    if ('memory' in performance) {
      setInterval(() => {
        const memory = (performance as any).memory;
        this.recordMetric('memory_used', memory.usedJSHeapSize);
        this.recordMetric('memory_total', memory.totalJSHeapSize);
        this.recordMetric('memory_limit', memory.jsHeapSizeLimit);
      }, 10000); // Every 10 seconds
    }
  }

  // Setup network monitoring
  private setupNetworkMonitoring(): void {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      this.recordMetric('network_type', connection.effectiveType);
      this.recordMetric('network_downlink', connection.downlink);
    }
  }

  // Record performance metric
  public recordMetric(name: string, value: number, tags?: Record<string, string>): void {
    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: Date.now(),
      tags
    };

    this.metrics.set(`${name}_${Date.now()}`, metric);

    // Cleanup old metrics
    if (this.metrics.size > 1000) {
      const entries = Array.from(this.metrics.entries());
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      const toDelete = entries.slice(0, 500);
      toDelete.forEach(([key]) => this.metrics.delete(key));
    }

    // Send to monitoring service in production
    if (process.env.NODE_ENV === 'production') {
      this.sendMetricToMonitoring(metric);
    }
  }

  // Send metric to monitoring service
  private sendMetricToMonitoring(metric: PerformanceMetric): void {
    // In production, send to services like:
    // - DataDog
    // - New Relic
    // - Custom monitoring API
    
    try {
      fetch('/api/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(metric)
      }).catch(() => {
        // Silently fail to avoid infinite loops
      });
    } catch (error) {
      console.warn('Failed to send metric:', error);
    }
  }

  // Get performance metrics
  public getMetrics(): PerformanceMetric[] {
    return Array.from(this.metrics.values());
  }

  // Get metric by name
  public getMetricByName(name: string): PerformanceMetric[] {
    return Array.from(this.metrics.values()).filter(metric => 
      metric.name.includes(name)
    );
  }

  // Clear metrics
  public clearMetrics(): void {
    this.metrics.clear();
  }

  // Cleanup observers
  public cleanup(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.clearMetrics();
  }
}

// Cache Manager
export class CacheManager {
  private cache: Map<string, CacheEntry> = new Map();
  private maxSize: number;
  private timeout: number;

  constructor(maxSize = 100, timeout = 5 * 60 * 1000) {
    this.maxSize = maxSize;
    this.timeout = timeout;
  }

  // Get cached item
  public get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    if (Date.now() - entry.timestamp > this.timeout) {
      this.cache.delete(key);
      return null;
    }
    
    entry.accessCount++;
    entry.lastAccessed = Date.now();
    return entry.value as T;
  }

  // Set cached item
  public set<T>(key: string, value: T, customTimeout?: number): void {
    // Remove oldest items if cache is full
    if (this.cache.size >= this.maxSize) {
      const entries = Array.from(this.cache.entries());
      entries.sort((a, b) => a[1].lastAccessed - b[1].lastAccessed);
      const toDelete = entries.slice(0, Math.floor(this.maxSize * 0.2));
      toDelete.forEach(([k]) => this.cache.delete(k));
    }

    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      lastAccessed: Date.now(),
      accessCount: 0,
      timeout: customTimeout || this.timeout
    });
  }

  // Delete cached item
  public delete(key: string): boolean {
    return this.cache.delete(key);
  }

  // Clear cache
  public clear(): void {
    this.cache.clear();
  }

  // Get cache statistics
  public getStats(): CacheStats {
    const entries = Array.from(this.cache.values());
    const totalAccess = entries.reduce((sum, entry) => sum + entry.accessCount, 0);
    
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      totalAccess,
      averageAccess: totalAccess / this.cache.size || 0,
      oldestEntry: Math.min(...entries.map(e => e.timestamp)),
      newestEntry: Math.max(...entries.map(e => e.timestamp))
    };
  }

  // Cleanup expired entries
  public cleanup(): number {
    const now = Date.now();
    let deleted = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.timeout) {
        this.cache.delete(key);
        deleted++;
      }
    }
    
    return deleted;
  }
}

// Lazy Loading Manager
export class LazyLoadManager {
  private observer: IntersectionObserver;
  private loadedElements = new Set<Element>();

  constructor() {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.loadedElements.has(entry.target)) {
            this.loadElement(entry.target as Element);
            this.loadedElements.add(entry.target);
          }
        });
      },
      { rootMargin: '50px' }
    );
  }

  // Observe element for lazy loading
  public observe(element: Element): void {
    this.observer.observe(element);
  }

  // Unobserve element
  public unobserve(element: Element): void {
    this.observer.unobserve(element);
    this.loadedElements.delete(element);
  }

  // Load element (override for custom loading logic)
  private loadElement(element: Element): void {
    // Default implementation for images
    if (element instanceof HTMLImageElement) {
      const src = element.dataset.src;
      if (src) {
        element.src = src;
        element.removeAttribute('data-src');
      }
    }
  }

  // Disconnect observer
  public disconnect(): void {
    this.observer.disconnect();
    this.loadedElements.clear();
  }
}

// API Optimizer
export class APIOptimizer {
  private cache: CacheManager;
  private circuitBreakers: Map<string, CircuitBreaker> = new Map();
  private requestQueue: Map<string, QueuedRequest[]> = new Map();

  constructor() {
    this.cache = new CacheManager(100, 5 * 60 * 1000); // 100 items, 5 minutes
  }

  // Optimized API call with caching and circuit breaker
  public async call<T>(
    url: string,
    options: RequestInit = {},
    config: APIConfig = {}
  ): Promise<T> {
    const {
      enableCache = true,
      enableCircuitBreaker = true,
      enableRetry = true,
      maxRetries = 3,
      retryDelay = 1000,
      cacheKey = `${url}_${JSON.stringify(options)}`
    } = config;

    // Check cache first
    if (enableCache) {
      const cached = this.cache.get<T>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    // Get or create circuit breaker
    let circuitBreaker: CircuitBreaker;
    if (enableCircuitBreaker) {
      circuitBreaker = this.circuitBreakers.get(url) || this.createCircuitBreaker(url);
      this.circuitBreakers.set(url, circuitBreaker);
    }

    // Execute request with retry logic
    const executeRequest = async (): Promise<T> => {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(30000) // 30 second timeout
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response.json();
    };

    let result: T;
    if (enableCircuitBreaker && circuitBreaker) {
      result = await circuitBreaker.execute(executeRequest);
    } else {
      result = await this.executeWithRetry(executeRequest, maxRetries, retryDelay);
    }

    // Cache result
    if (enableCache) {
      this.cache.set(cacheKey, result);
    }

    return result;
  }

  // Execute with retry logic
  private async executeWithRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number,
    retryDelay: number
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        if (attempt === maxRetries) {
          throw lastError;
        }

        // Exponential backoff
        const delay = retryDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError!;
  }

  // Create circuit breaker
  private createCircuitBreaker(key: string): CircuitBreaker {
    return new CircuitBreaker(
      async () => {}, // Will be overridden
      {
        failureThreshold: 5,
        resetTimeout: 60000,
        monitoringPeriod: 10000
      }
    );
  }

  // Clear cache
  public clearCache(): void {
    this.cache.clear();
  }

  // Get cache statistics
  public getCacheStats(): CacheStats {
    return this.cache.getStats();
  }
}

// Circuit Breaker Implementation
export class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private config: CircuitBreakerConfig;

  constructor(
    private operation: () => Promise<any>,
    config: CircuitBreakerConfig = {}
  ) {
    this.config = {
      failureThreshold: 5,
      resetTimeout: 60000,
      monitoringPeriod: 10000,
      ...config
    };
  }

  // Execute operation with circuit breaker
  public async execute<T>(): Promise<T> {
    const now = Date.now();

    // Check if circuit should reset
    if (this.state === 'OPEN' && now - this.lastFailureTime > this.config.resetTimeout) {
      this.state = 'HALF_OPEN';
      this.failures = 0;
    }

    // Reject if circuit is open
    if (this.state === 'OPEN') {
      throw new Error('Circuit breaker is OPEN');
    }

    try {
      const result = await this.operation();
      
      // Reset on success
      if (this.state === 'HALF_OPEN') {
        this.state = 'CLOSED';
        this.failures = 0;
      }
      
      return result;
    } catch (error) {
      this.failures++;
      this.lastFailureTime = now;

      // Open circuit if threshold reached
      if (this.failures >= this.config.failureThreshold) {
        this.state = 'OPEN';
      }

      throw error;
    }
  }

  // Get circuit breaker state
  public getState(): 'CLOSED' | 'OPEN' | 'HALF_OPEN' {
    return this.state;
  }

  // Get statistics
  public getStats(): CircuitBreakerStats {
    return {
      state: this.state,
      failures: this.failures,
      lastFailureTime: this.lastFailureTime,
      config: this.config
    };
  }
}

// Image Optimizer
export class ImageOptimizer {
  private static instance: ImageOptimizer;
  private lazyLoadManager: LazyLoadManager;

  private constructor() {
    this.lazyLoadManager = new LazyLoadManager();
  }

  public static getInstance(): ImageOptimizer {
    if (!ImageOptimizer.instance) {
      ImageOptimizer.instance = new ImageOptimizer();
    }
    return ImageOptimizer.instance;
  }

  // Optimize image element
  public optimizeImage(img: HTMLImageElement, options: ImageOptimizationOptions = {}): void {
    const {
      lazy = true,
      placeholder = true,
      quality = 0.8,
      format = 'webp'
    } = options;

    // Add lazy loading
    if (lazy && img.dataset.src) {
      this.lazyLoadManager.observe(img);
    }

    // Add placeholder
    if (placeholder && !img.src) {
      img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjE4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzliYjJiYiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkxvYWRpbmcuLi48L3RleHQ+PC9zdmc+';
    }

    // Optimize format
    if (format === 'webp' && this.supportsWebP()) {
      const webpSrc = img.src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
      img.src = webpSrc;
    }
  }

  // Check WebP support
  private supportsWebP(): boolean {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  }

  // Generate responsive image sources
  public generateResponsiveSources(src: string, sizes: number[]): string[] {
    return sizes.map(size => {
      const [path, ext] = src.split('.');
      return `${path}_${size}w.${ext} ${size}w`;
    });
  }
}

// Bundle Optimizer
export class BundleOptimizer {
  // Dynamic import with code splitting
  public static async loadComponent<T>(
    componentPath: string,
    fallback?: T
  ): Promise<T> {
    try {
      const module = await import(componentPath);
      return module.default || module;
    } catch (error) {
      console.warn(`Failed to load component ${componentPath}:`, error);
      if (fallback) return fallback;
      throw error;
    }
  }

  // Preload critical resources
  public static preloadResources(resources: string[]): void {
    resources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = resource;
      
      if (resource.endsWith('.js')) {
        link.as = 'script';
      } else if (resource.endsWith('.css')) {
        link.as = 'style';
      } else if (resource.match(/\.(jpg|jpeg|png|webp|gif)$/)) {
        link.as = 'image';
      }
      
      document.head.appendChild(link);
    });
  }

  // Prefetch resources
  public static prefetchResources(resources: string[]): void {
    resources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = resource;
      document.head.appendChild(link);
    });
  }
}

// Performance Monitoring Hook
export function usePerformanceMonitoring() {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const optimizer = PerformanceOptimizer.getInstance();

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(optimizer.getMetrics());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const recordMetric = (name: string, value: number, tags?: Record<string, string>) => {
    optimizer.recordMetric(name, value, tags);
  };

  return {
    metrics,
    recordMetric
  };
}

// Types
interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  tags?: Record<string, string>;
}

interface PerformanceConfig {
  enableMetrics: boolean;
  enableCaching: boolean;
  enableLazyLoading: boolean;
  enableCodeSplitting: boolean;
  enableImageOptimization: boolean;
  enableApiOptimization: boolean;
  maxCacheSize: number;
  cacheTimeout: number;
  apiTimeout: number;
  retryAttempts: number;
  retryDelay: number;
}

interface CacheEntry {
  value: any;
  timestamp: number;
  lastAccessed: number;
  accessCount: number;
  timeout: number;
}

interface CacheStats {
  size: number;
  maxSize: number;
  totalAccess: number;
  averageAccess: number;
  oldestEntry: number;
  newestEntry: number;
}

interface APIConfig {
  enableCache?: boolean;
  enableCircuitBreaker?: boolean;
  enableRetry?: boolean;
  maxRetries?: number;
  retryDelay?: number;
  cacheKey?: string;
}

interface CircuitBreakerConfig {
  failureThreshold: number;
  resetTimeout: number;
  monitoringPeriod: number;
}

interface CircuitBreakerStats {
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  failures: number;
  lastFailureTime: number;
  config: CircuitBreakerConfig;
}

interface QueuedRequest {
  url: string;
  options: RequestInit;
  resolve: (value: any) => void;
  reject: (error: any) => void;
}

interface ImageOptimizationOptions {
  lazy?: boolean;
  placeholder?: boolean;
  quality?: number;
  format?: 'webp' | 'jpeg' | 'png';
}

// Global instances
export const performanceOptimizer = PerformanceOptimizer.getInstance();
export const cacheManager = new CacheManager();
export const apiOptimizer = new APIOptimizer();
export const imageOptimizer = ImageOptimizer.getInstance();

// Initialize performance monitoring
performanceOptimizer.initialize();

// Import React for hooks
import React, { useState, useEffect } from 'react';
