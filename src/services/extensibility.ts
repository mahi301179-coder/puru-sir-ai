/**
 * Future-Ready Hooks and Extensibility System
 * Production-grade extensible architecture for AI Teaching Platform
 */

// Plugin System
export interface Plugin {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  enabled: boolean;
  hooks: PluginHooks;
  config?: PluginConfig;
}

export interface PluginHooks {
  beforeLessonGeneration?: (request: LessonRequest) => Promise<LessonRequest>;
  afterLessonGeneration?: (response: LessonResponse) => Promise<LessonResponse>;
  onUserInteraction?: (event: UserInteractionEvent) => Promise<void>;
  onProgressUpdate?: (progress: ProgressUpdate) => Promise<void>;
  onError?: (error: AITeachingError) => Promise<void>;
  onTeachingComplete?: (session: TeachingSession) => Promise<void>;
}

export interface PluginConfig {
  [key: string]: any;
}

export interface UserInteractionEvent {
  type: 'click' | 'scroll' | 'keypress' | 'voice' | 'gesture';
  timestamp: number;
  data: any;
  context?: any;
}

export interface ProgressUpdate {
  sessionId: string;
  progress: number;
  stage: string;
  message?: string;
  estimatedTimeRemaining?: number;
}

// Plugin Manager
export class PluginManager {
  private static instance: PluginManager;
  private plugins: Map<string, Plugin> = new Map();
  private hooks: Map<string, Array<Function>> = new Map();

  private constructor() {}

  public static getInstance(): PluginManager {
    if (!PluginManager.instance) {
      PluginManager.instance = new PluginManager();
    }
    return PluginManager.instance;
  }

  // Register plugin
  public registerPlugin(plugin: Plugin): void {
    if (this.plugins.has(plugin.id)) {
      throw new Error(`Plugin ${plugin.id} is already registered`);
    }

    this.plugins.set(plugin.id, plugin);
    this.registerHooks(plugin);

    console.log(`🔌 Plugin registered: ${plugin.name} v${plugin.version}`);
  }

  // Unregister plugin
  public unregisterPlugin(pluginId: string): void {
    const plugin = this.plugins.get(pluginId);
    if (!plugin) return;

    this.unregisterHooks(plugin);
    this.plugins.delete(pluginId);

    console.log(`🔌 Plugin unregistered: ${plugin.name}`);
  }

  // Enable/disable plugin
  public setPluginEnabled(pluginId: string, enabled: boolean): void {
    const plugin = this.plugins.get(pluginId);
    if (!plugin) return;

    plugin.enabled = enabled;
    
    if (enabled) {
      this.registerHooks(plugin);
    } else {
      this.unregisterHooks(plugin);
    }

    console.log(`🔌 Plugin ${plugin.name} ${enabled ? 'enabled' : 'disabled'}`);
  }

  // Register plugin hooks
  private registerHooks(plugin: Plugin): void {
    Object.entries(plugin.hooks).forEach(([hookName, hookFunction]) => {
      if (!this.hooks.has(hookName)) {
        this.hooks.set(hookName, []);
      }
      
      const hooks = this.hooks.get(hookName)!;
      hooks.push(hookFunction);
    });
  }

  // Unregister plugin hooks
  private unregisterHooks(plugin: Plugin): void {
    Object.entries(plugin.hooks).forEach(([hookName, hookFunction]) => {
      const hooks = this.hooks.get(hookName);
      if (hooks) {
        const index = hooks.indexOf(hookFunction);
        if (index > -1) {
          hooks.splice(index, 1);
        }
      }
    });
  }

  // Execute hook
  public async executeHook<T>(
    hookName: string,
    data: T,
    ...args: any[]
  ): Promise<T> {
    const hooks = this.hooks.get(hookName);
    if (!hooks) return data;

    let result = data;
    
    for (const hook of hooks) {
      try {
        result = await hook(result, ...args);
      } catch (error) {
        console.error(`Error in hook ${hookName}:`, error);
      }
    }

    return result;
  }

  // Get all plugins
  public getPlugins(): Plugin[] {
    return Array.from(this.plugins.values());
  }

  // Get enabled plugins
  public getEnabledPlugins(): Plugin[] {
    return Array.from(this.plugins.values()).filter(plugin => plugin.enabled);
  }

  // Get plugin by ID
  public getPlugin(id: string): Plugin | undefined {
    return this.plugins.get(id);
  }
}

// Voice Teaching System
export interface VoiceConfig {
  enabled: boolean;
  language: 'en' | 'hi' | 'mr';
  voice: string;
  speed: number;
  pitch: number;
  volume: number;
}

export class VoiceTeachingSystem {
  private static instance: VoiceTeachingSystem;
  private synthesis: SpeechSynthesis;
  private voices: SpeechSynthesisVoice[] = [];
  private config: VoiceConfig;
  private isSpeaking = false;

  private constructor() {
    this.synthesis = window.speechSynthesis;
    this.config = {
      enabled: true,
      language: 'en',
      voice: '',
      speed: 1.0,
      pitch: 1.0,
      volume: 1.0
    };
    
    this.loadVoices();
  }

  public static getInstance(): VoiceTeachingSystem {
    if (!VoiceTeachingSystem.instance) {
      VoiceTeachingSystem.instance = new VoiceTeachingSystem();
    }
    return VoiceTeachingSystem.instance;
  }

  // Load available voices
  private loadVoices(): void {
    const loadVoices = () => {
      this.voices = this.synthesis.getVoices();
    };

    loadVoices();
    this.synthesis.onvoiceschanged = loadVoices;
  }

  // Speak text
  public speak(text: string, options?: Partial<VoiceConfig>): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.config.enabled || !this.synthesis) {
        resolve();
        return;
      }

      // Cancel any ongoing speech
      this.stop();

      const utterance = new SpeechSynthesisUtterance(text);
      const config = { ...this.config, ...options };

      // Set voice
      if (config.voice) {
        const voice = this.voices.find(v => v.name === config.voice);
        if (voice) utterance.voice = voice;
      }

      // Set language
      utterance.lang = this.getLanguageCode(config.language);

      // Set parameters
      utterance.rate = config.speed;
      utterance.pitch = config.pitch;
      utterance.volume = config.volume;

      // Event handlers
      utterance.onstart = () => {
        this.isSpeaking = true;
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        resolve();
      };

      utterance.onerror = (error) => {
        this.isSpeaking = false;
        reject(error);
      };

      this.synthesis.speak(utterance);
    });
  }

  // Stop speaking
  public stop(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
      this.isSpeaking = false;
    }
  }

  // Pause speaking
  public pause(): void {
    if (this.synthesis) {
      this.synthesis.pause();
    }
  }

  // Resume speaking
  public resume(): void {
    if (this.synthesis) {
      this.synthesis.resume();
    }
  }

  // Check if speaking
  public isCurrentlySpeaking(): boolean {
    return this.isSpeaking;
  }

  // Get available voices
  public getAvailableVoices(): SpeechSynthesisVoice[] {
    return this.voices;
  }

  // Update configuration
  public updateConfig(config: Partial<VoiceConfig>): void {
    this.config = { ...this.config, ...config };
  }

  // Get configuration
  public getConfig(): VoiceConfig {
    return { ...this.config };
  }

  // Get language code
  private getLanguageCode(language: string): string {
    const codes = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'mr': 'mr-IN'
    };
    return codes[language as keyof typeof codes] || 'en-US';
  }
}

// Quiz Generation System
export interface QuizQuestion {
  id: string;
  type: 'multiple_choice' | 'true_false' | 'fill_blank' | 'essay';
  question: string;
  options?: string[];
  correctAnswer: string | number;
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  points: number;
}

export interface QuizConfig {
  questionCount: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  questionTypes: QuizQuestion['type'][];
  topics: string[];
  timeLimit?: number;
  passingScore: number;
}

export class QuizGenerator {
  private static instance: QuizGenerator;

  private constructor() {}

  public static getInstance(): QuizGenerator {
    if (!QuizGenerator.instance) {
      QuizGenerator.instance = new QuizGenerator();
    }
    return QuizGenerator.instance;
  }

  // Generate quiz from lesson content
  public async generateQuiz(
    lessonContent: string,
    config: QuizConfig
  ): Promise<QuizQuestion[]> {
    // This would integrate with AI service to generate questions
    // For now, return placeholder implementation
    
    const questions: QuizQuestion[] = [];
    
    for (let i = 0; i < config.questionCount; i++) {
      const question: QuizQuestion = {
        id: `q_${i + 1}`,
        type: config.questionTypes[i % config.questionTypes.length],
        question: `Sample question ${i + 1} about ${config.topics[0]}`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: 0,
        explanation: `Explanation for question ${i + 1}`,
        difficulty: config.difficulty === 'mixed' ? 
          ['easy', 'medium', 'hard'][i % 3] as any : config.difficulty,
        topic: config.topics[0],
        points: 10
      };
      
      questions.push(question);
    }

    return questions;
  }

  // Validate quiz question
  public validateQuestion(question: QuizQuestion): boolean {
    if (!question.question || !question.correctAnswer) {
      return false;
    }

    if (question.type === 'multiple_choice' && 
        (!question.options || question.options.length < 2)) {
      return false;
    }

    return true;
  }

  // Calculate quiz score
  public calculateScore(
    questions: QuizQuestion[],
    answers: Array<string | number>
  ): { score: number; total: number; percentage: number } {
    let correct = 0;
    let total = 0;

    questions.forEach((question, index) => {
      const userAnswer = answers[index];
      if (userAnswer !== undefined) {
        total += question.points;
        if (userAnswer === question.correctAnswer) {
          correct += question.points;
        }
      }
    });

    return {
      score: correct,
      total,
      percentage: total > 0 ? (correct / total) * 100 : 0
    };
  }
}

// Progress Tracking System
export interface ProgressData {
  userId: string;
  sessionId: string;
  className: string;
  subject: string;
  chapter: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  completionPercentage: number;
  interactions: UserInteractionEvent[];
  quizScores?: Array<{ quizId: string; score: number; total: number }>;
  voiceUsage?: {
    enabled: boolean;
    duration: number;
    language: string;
  };
  bookmarks?: Array<{ timestamp: number; content: string }>;
  notes?: Array<{ timestamp: number; content: string }>;
}

export class ProgressTracker {
  private static instance: ProgressTracker;
  private sessions: Map<string, ProgressData> = new Map();
  private currentSession: string | null = null;

  private constructor() {}

  public static getInstance(): ProgressTracker {
    if (!ProgressTracker.instance) {
      ProgressTracker.instance = new ProgressTracker();
    }
    return ProgressTracker.instance;
  }

  // Start new session
  public startSession(
    userId: string,
    className: string,
    subject: string,
    chapter: string
  ): string {
    const sessionId = this.generateSessionId();
    
    const session: ProgressData = {
      userId,
      sessionId,
      className,
      subject,
      chapter,
      startTime: Date.now(),
      completionPercentage: 0,
      interactions: []
    };

    this.sessions.set(sessionId, session);
    this.currentSession = sessionId;

    console.log(`📊 Started session: ${sessionId}`);
    return sessionId;
  }

  // End session
  public endSession(sessionId?: string): void {
    const id = sessionId || this.currentSession;
    if (!id) return;

    const session = this.sessions.get(id);
    if (session) {
      session.endTime = Date.now();
      session.duration = session.endTime - session.startTime;
      session.completionPercentage = this.calculateCompletion(session);
    }

    if (id === this.currentSession) {
      this.currentSession = null;
    }

    console.log(`📊 Ended session: ${id}`);
  }

  // Track interaction
  public trackInteraction(event: UserInteractionEvent): void {
    if (!this.currentSession) return;

    const session = this.sessions.get(this.currentSession);
    if (session) {
      session.interactions.push(event);
    }
  }

  // Update progress
  public updateProgress(percentage: number): void {
    if (!this.currentSession) return;

    const session = this.sessions.get(this.currentSession);
    if (session) {
      session.completionPercentage = percentage;
    }
  }

  // Add quiz score
  public addQuizScore(quizId: string, score: number, total: number): void {
    if (!this.currentSession) return;

    const session = this.sessions.get(this.currentSession);
    if (session) {
      if (!session.quizScores) {
        session.quizScores = [];
      }
      session.quizScores.push({ quizId, score, total });
    }
  }

  // Add bookmark
  public addBookmark(content: string): void {
    if (!this.currentSession) return;

    const session = this.sessions.get(this.currentSession);
    if (session) {
      if (!session.bookmarks) {
        session.bookmarks = [];
      }
      session.bookmarks.push({
        timestamp: Date.now(),
        content
      });
    }
  }

  // Add note
  public addNote(content: string): void {
    if (!this.currentSession) return;

    const session = this.sessions.get(this.currentSession);
    if (session) {
      if (!session.notes) {
        session.notes = [];
      }
      session.notes.push({
        timestamp: Date.now(),
        content
      });
    }
  }

  // Get session data
  public getSession(sessionId: string): ProgressData | undefined {
    return this.sessions.get(sessionId);
  }

  // Get all sessions for user
  public getUserSessions(userId: string): ProgressData[] {
    return Array.from(this.sessions.values()).filter(session => session.userId === userId);
  }

  // Get current session
  public getCurrentSession(): ProgressData | undefined {
    return this.currentSession ? this.sessions.get(this.currentSession) : undefined;
  }

  // Calculate completion percentage
  private calculateCompletion(session: ProgressData): number {
    // Simple calculation based on interactions and time
    const interactionScore = Math.min(session.interactions.length / 10, 0.4);
    const timeScore = Math.min((session.duration || 0) / (5 * 60 * 1000), 0.3); // 5 minutes
    const quizScore = session.quizScores ? 
      Math.min(session.quizScores.length / 3, 0.3) : 0;

    return Math.round((interactionScore + timeScore + quizScore) * 100);
  }

  // Generate session ID
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Subscription System
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  duration: number; // in days
  features: string[];
  limits: {
    dailyLessons: number;
    monthlyLessons: number;
    voiceEnabled: boolean;
    quizEnabled: boolean;
    progressTracking: boolean;
    aiFeatures: boolean;
  };
}

export interface UserSubscription {
  userId: string;
  planId: string;
  startDate: number;
  endDate: number;
  isActive: boolean;
  usage: {
    dailyLessons: number;
    monthlyLessons: number;
    lastResetDate: number;
  };
}

export class SubscriptionManager {
  private static instance: SubscriptionManager;
  private plans: Map<string, SubscriptionPlan> = new Map();
  private subscriptions: Map<string, UserSubscription> = new Map();

  private constructor() {
    this.initializePlans();
  }

  public static getInstance(): SubscriptionManager {
    if (!SubscriptionManager.instance) {
      SubscriptionManager.instance = new SubscriptionManager();
    }
    return SubscriptionManager.instance;
  }

  // Initialize subscription plans
  private initializePlans(): void {
    const plans: SubscriptionPlan[] = [
      {
        id: 'free',
        name: 'Free',
        price: 0,
        duration: 365,
        features: ['Basic lessons', 'Limited topics'],
        limits: {
          dailyLessons: 3,
          monthlyLessons: 30,
          voiceEnabled: false,
          quizEnabled: false,
          progressTracking: false,
          aiFeatures: false
        }
      },
      {
        id: 'basic',
        name: 'Basic',
        price: 99,
        duration: 30,
        features: ['Unlimited lessons', 'Progress tracking', 'Basic quizzes'],
        limits: {
          dailyLessons: 10,
          monthlyLessons: 100,
          voiceEnabled: false,
          quizEnabled: true,
          progressTracking: true,
          aiFeatures: false
        }
      },
      {
        id: 'premium',
        name: 'Premium',
        price: 299,
        duration: 30,
        features: ['Unlimited lessons', 'Voice teaching', 'Advanced quizzes', 'AI features'],
        limits: {
          dailyLessons: -1, // unlimited
          monthlyLessons: -1, // unlimited
          voiceEnabled: true,
          quizEnabled: true,
          progressTracking: true,
          aiFeatures: true
        }
      }
    ];

    plans.forEach(plan => {
      this.plans.set(plan.id, plan);
    });
  }

  // Subscribe user to plan
  public subscribe(userId: string, planId: string): UserSubscription {
    const plan = this.plans.get(planId);
    if (!plan) {
      throw new Error(`Plan ${planId} not found`);
    }

    const subscription: UserSubscription = {
      userId,
      planId,
      startDate: Date.now(),
      endDate: Date.now() + (plan.duration * 24 * 60 * 60 * 1000),
      isActive: true,
      usage: {
        dailyLessons: 0,
        monthlyLessons: 0,
        lastResetDate: Date.now()
      }
    };

    this.subscriptions.set(userId, subscription);
    console.log(`💳 User ${userId} subscribed to ${plan.name} plan`);
    
    return subscription;
  }

  // Check if user can access feature
  public canAccessFeature(userId: string, feature: keyof SubscriptionPlan['limits']): boolean {
    const subscription = this.subscriptions.get(userId);
    if (!subscription) return false;

    const plan = this.plans.get(subscription.planId);
    if (!plan) return false;

    return plan.limits[feature] !== false;
  }

  // Check and update usage limits
  public checkUsageLimit(userId: string, limitType: 'dailyLessons' | 'monthlyLessons'): boolean {
    const subscription = this.subscriptions.get(userId);
    if (!subscription) return false;

    const plan = this.plans.get(subscription.planId);
    if (!plan) return false;

    const limit = plan.limits[limitType];
    if (limit === -1) return true; // unlimited

    // Reset counters if needed
    this.resetUsageIfNeeded(subscription);

    return subscription.usage[limitType] < limit;
  }

  // Increment usage
  public incrementUsage(userId: string, limitType: 'dailyLessons' | 'monthlyLessons'): void {
    const subscription = this.subscriptions.get(userId);
    if (!subscription) return;

    this.resetUsageIfNeeded(subscription);
    subscription.usage[limitType]++;
  }

  // Reset usage counters
  private resetUsageIfNeeded(subscription: UserSubscription): void {
    const now = Date.now();
    const lastReset = subscription.usage.lastResetDate;

    // Reset daily counter
    if (now - lastReset > 24 * 60 * 60 * 1000) {
      subscription.usage.dailyLessons = 0;
    }

    // Reset monthly counter
    if (now - lastReset > 30 * 24 * 60 * 60 * 1000) {
      subscription.usage.monthlyLessons = 0;
    }

    subscription.usage.lastResetDate = now;
  }

  // Get user subscription
  public getSubscription(userId: string): UserSubscription | undefined {
    return this.subscriptions.get(userId);
  }

  // Get available plans
  public getPlans(): SubscriptionPlan[] {
    return Array.from(this.plans.values());
  }
}

// React Hooks
export function usePluginManager() {
  const pluginManager = PluginManager.getInstance();
  
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [enabledPlugins, setEnabledPlugins] = useState<Plugin[]>([]);

  useEffect(() => {
    setPlugins(pluginManager.getPlugins());
    setEnabledPlugins(pluginManager.getEnabledPlugins());
  }, []);

  const registerPlugin = (plugin: Plugin) => {
    pluginManager.registerPlugin(plugin);
    setPlugins(pluginManager.getPlugins());
    setEnabledPlugins(pluginManager.getEnabledPlugins());
  };

  const togglePlugin = (pluginId: string, enabled: boolean) => {
    pluginManager.setPluginEnabled(pluginId, enabled);
    setEnabledPlugins(pluginManager.getEnabledPlugins());
  };

  return {
    plugins,
    enabledPlugins,
    registerPlugin,
    togglePlugin
  };
}

export function useVoiceTeaching() {
  const voiceSystem = VoiceTeachingSystem.getInstance();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [config, setConfig] = useState<VoiceConfig>(voiceSystem.getConfig());

  useEffect(() => {
    const checkSpeaking = () => {
      setIsSpeaking(voiceSystem.isCurrentlySpeaking());
    };

    const interval = setInterval(checkSpeaking, 100);
    return () => clearInterval(interval);
  }, []);

  const speak = async (text: string, options?: Partial<VoiceConfig>) => {
    await voiceSystem.speak(text, options);
  };

  const stop = () => {
    voiceSystem.stop();
  };

  const updateConfig = (newConfig: Partial<VoiceConfig>) => {
    voiceSystem.updateConfig(newConfig);
    setConfig(voiceSystem.getConfig());
  };

  return {
    isSpeaking,
    config,
    availableVoices: voiceSystem.getAvailableVoices(),
    speak,
    stop,
    updateConfig
  };
}

export function useProgressTracker() {
  const progressTracker = ProgressTracker.getInstance();
  const [currentSession, setCurrentSession] = useState<ProgressData | undefined>();
  const [userSessions, setUserSessions] = useState<ProgressData[]>([]);

  useEffect(() => {
    const session = progressTracker.getCurrentSession();
    setCurrentSession(session);
  }, []);

  const startSession = (userId: string, className: string, subject: string, chapter: string) => {
    const sessionId = progressTracker.startSession(userId, className, subject, chapter);
    const session = progressTracker.getSession(sessionId);
    setCurrentSession(session);
    return sessionId;
  };

  const endSession = () => {
    progressTracker.endSession();
    setCurrentSession(undefined);
  };

  const trackInteraction = (event: UserInteractionEvent) => {
    progressTracker.trackInteraction(event);
  };

  return {
    currentSession,
    userSessions,
    startSession,
    endSession,
    trackInteraction
  };
}

export function useSubscription(userId: string) {
  const subscriptionManager = SubscriptionManager.getInstance();
  const [subscription, setSubscription] = useState<UserSubscription | undefined>();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);

  useEffect(() => {
    setSubscription(subscriptionManager.getSubscription(userId));
    setPlans(subscriptionManager.getPlans());
  }, [userId]);

  const subscribe = (planId: string) => {
    const newSubscription = subscriptionManager.subscribe(userId, planId);
    setSubscription(newSubscription);
    return newSubscription;
  };

  const canAccessFeature = (feature: keyof SubscriptionPlan['limits']) => {
    return subscriptionManager.canAccessFeature(userId, feature);
  };

  return {
    subscription,
    plans,
    subscribe,
    canAccessFeature
  };
}

// Global instances
export const pluginManager = PluginManager.getInstance();
export const voiceTeaching = VoiceTeachingSystem.getInstance();
export const quizGenerator = QuizGenerator.getInstance();
export const progressTracker = ProgressTracker.getInstance();
export const subscriptionManager = SubscriptionManager.getInstance();

// Import React and types
import React, { useState, useEffect } from 'react';
import type { LessonRequest, LessonResponse } from './aiTeacherService';
import type { AITeachingError } from './errorHandling';
import type { TeachingSession } from './aiTeacherService';
