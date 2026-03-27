/**
 * AI Teacher Chapter Explainer Page
 * Uses the new AI Teacher system with local vector database
 */

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PuruAvatar from '@/components/PuruAvatar';
import { Button } from '@/components/ui/button';
import { checkAccess } from '@/utils/accessControl';
import { Loader2, BookOpen, Play, Image, Lightbulb, CheckCircle2, Star } from 'lucide-react';

interface AITeacherLesson {
  chapter_intro: string;
  key_concepts: string[];
  explanations: {
    concept: string;
    explanation: string[];
    examples: string[];
  }[];
  diagrams: {
    concept: string;
    diagram_type: string;
    description: string;
    image_prompt: string;
  }[];
  images: {
    url: string;
    alt: string;
    concept: string;
  }[];
  videos: {
    title: string;
    url: string;
    video_id: string;
    description: string;
  }[];
  practice_questions: {
    short_answer: string[];
    long_answer: string[];
  };
  summary: string;
}

export default function AITeacherPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [lesson, setLesson] = useState<AITeacherLesson | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cached, setCached] = useState(false);

  useEffect(() => {
    if (!checkAccess()) {
      navigate('/dashboard');
      return;
    }

    if (!location.state || !location.state.chapter) {
      navigate('/dashboard');
      return;
    }

    const loadAILesson = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const { class: className, subject, chapter } = location.state;
        
        const response = await fetch(`/api/ai-teacher?class=${className}&subject=${subject}&chapter=${encodeURIComponent(chapter)}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error(`Failed to load lesson: ${response.statusText}`);
        }

        const data = await response.json();
        
        if (data.success) {
          setLesson(data.data);
          setCached(data.cached || false);
          console.log(data.cached ? '⚡ Loaded cached lesson' : '🔄 Generated new lesson');
        } else {
          throw new Error(data.error || 'Unknown error occurred');
        }
      } catch (err) {
        console.error('Error loading AI lesson:', err);
        setError(err instanceof Error ? err.message : 'Failed to load lesson');
      } finally {
        setLoading(false);
      }
    };

    loadAILesson();
  }, [location, navigate]);

  const getSubjectTheme = (subject: string) => {
    const themes: Record<string, { bg: string; accent: string; icon: string }> = {
      'science': { bg: 'bg-emerald-50', accent: 'bg-emerald-600', icon: '🔬' },
      'physics': { bg: 'bg-blue-50', accent: 'bg-blue-600', icon: '⚛️' },
      'chemistry': { bg: 'bg-purple-50', accent: 'bg-purple-600', icon: '🧪' },
      'biology': { bg: 'bg-green-50', accent: 'bg-green-600', icon: '🧬' },
      'mathematics': { bg: 'bg-orange-50', accent: 'bg-orange-600', icon: '📐' },
      'geography': { bg: 'bg-cyan-50', accent: 'bg-cyan-600', icon: '🌍' },
      'history': { bg: 'bg-amber-50', accent: 'bg-amber-600', icon: '📜' },
      'civics': { bg: 'bg-red-50', accent: 'bg-red-600', icon: '🏛️' },
      'economics': { bg: 'bg-indigo-50', accent: 'bg-indigo-600', icon: '💰' }
    };
    
    return themes[subject.toLowerCase()] || { bg: 'bg-slate-50', accent: 'bg-slate-600', icon: '📚' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-slate-800 mb-2">AI Teacher is Preparing Your Lesson</h2>
              <p className="text-slate-600">Please wait while Puru Sir generates your personalized lesson...</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="text-center bg-white p-8 rounded-2xl shadow-lg max-w-md">
              <div className="text-red-600 text-6xl mb-4">⚠️</div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Lesson Generation Failed</h2>
              <p className="text-slate-600 mb-4">{error}</p>
              <Button onClick={() => window.location.reload()} className="w-full">
                Try Again
              </Button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!lesson) return null;

  const { class: className, subject, chapter } = location.state;
  const theme = getSubjectTheme(subject);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar />
      
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <PuruAvatar size="lg" state="speaking" />
              <div>
                <h1 className="text-3xl font-bold text-slate-900">AI Teacher Explainer</h1>
                <p className="text-slate-600">Class {className} • {subject} • {chapter}</p>
              </div>
            </div>
            
            {cached && (
              <div className="flex items-center gap-2 bg-green-100 px-3 py-1 rounded-full">
                <Star className="h-4 w-4 text-green-600" />
                <span className="text-green-800 text-sm font-medium">Cached Lesson</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Chapter Introduction */}
        <div className={`${theme.bg} p-8 rounded-2xl shadow-lg border`}>
          <div className="flex items-center gap-3 mb-6">
            <div className={`p-3 ${theme.accent} text-white rounded-xl`}>
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Chapter Introduction</h2>
          </div>
          <div className="prose prose-lg max-w-none">
            <p className="text-slate-700 leading-relaxed text-lg">
              {lesson.chapter_intro}
            </p>
          </div>
        </div>

        {/* Key Concepts */}
        {lesson.key_concepts.length > 0 && (
          <div className="bg-white p-8 rounded-2xl shadow-lg border">
            <div className="flex items-center gap-3 mb-6">
              <Lightbulb className="h-6 w-6 text-yellow-600" />
              <h2 className="text-2xl font-bold text-slate-900">Key Concepts</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {lesson.key_concepts.map((concept, index) => (
                <div key={index} className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                  <h3 className="font-semibold text-blue-900 mb-2">{concept}</h3>
                  <div className="text-blue-700 text-sm">Concept {index + 1}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Explanations */}
        {lesson.explanations.length > 0 && (
          <div className="space-y-6">
            {lesson.explanations.map((explanation, index) => (
              <div key={index} className="bg-white p-8 rounded-2xl shadow-lg border">
                <div className="flex items-center gap-3 mb-6">
                  <div className={`p-3 ${theme.accent} text-white rounded-xl`}>
                    <span className="text-lg font-bold">{index + 1}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">{explanation.concept}</h3>
                </div>
                
                <div className="space-y-4">
                  {explanation.explanation.map((step, stepIndex) => (
                    <div key={stepIndex} className="flex gap-4">
                      <div className={`p-2 ${theme.accent} text-white rounded-full h-8 w-8 flex items-center justify-center font-bold text-sm`}>
                        {stepIndex + 1}
                      </div>
                      <p className="flex-1 text-slate-700 leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>

                {explanation.examples.length > 0 && (
                  <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-200">
                    <h4 className="font-semibold text-amber-900 mb-3">📝 Examples</h4>
                    <ul className="space-y-2">
                      {explanation.examples.map((example, exampleIndex) => (
                        <li key={exampleIndex} className="text-amber-800">{example}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Diagrams */}
        {lesson.diagrams.length > 0 && (
          <div className="bg-white p-8 rounded-2xl shadow-lg border">
            <div className="flex items-center gap-3 mb-6">
              <Image className="h-6 w-6 text-purple-600" />
              <h2 className="text-2xl font-bold text-slate-900">Suggested Diagrams</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {lesson.diagrams.map((diagram, index) => (
                <div key={index} className="bg-purple-50 p-6 rounded-xl border border-purple-200">
                  <h3 className="font-semibold text-purple-900 mb-2">{diagram.concept}</h3>
                  <p className="text-purple-700 text-sm mb-3">{diagram.description}</p>
                  <div className="bg-purple-100 p-3 rounded-lg">
                    <code className="text-xs text-purple-800">{diagram.image_prompt}</code>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Educational Images */}
        {lesson.images.length > 0 && (
          <div className="bg-white p-8 rounded-2xl shadow-lg border">
            <div className="flex items-center gap-3 mb-6">
              <Image className="h-6 w-6 text-green-600" />
              <h2 className="text-2xl font-bold text-slate-900">Educational Images</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {lesson.images.map((image, index) => (
                <div key={index} className="bg-green-50 p-4 rounded-xl border border-green-200">
                  <img 
                    src={image.url} 
                    alt={image.alt}
                    className="w-full h-48 object-cover rounded-lg mb-3"
                  />
                  <h3 className="font-semibold text-green-900 text-sm">{image.concept}</h3>
                  <p className="text-green-700 text-xs">{image.alt}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Educational Videos */}
        {lesson.videos.length > 0 && (
          <div className="bg-white p-8 rounded-2xl shadow-lg border">
            <div className="flex items-center gap-3 mb-6">
              <Play className="h-6 w-6 text-red-600" />
              <h2 className="text-2xl font-bold text-slate-900">Recommended Videos</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {lesson.videos.map((video, index) => (
                <div key={index} className="bg-red-50 p-6 rounded-xl border border-red-200">
                  <h3 className="font-semibold text-red-900 mb-3">{video.title}</h3>
                  <p className="text-red-700 text-sm mb-4">{video.description}</p>
                  <a 
                    href={video.url} 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <Play className="h-4 w-4" />
                    Watch Video
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Practice Questions */}
        {lesson.practice_questions && (lesson.practice_questions.short_answer.length > 0 || lesson.practice_questions.long_answer.length > 0) && (
          <div className="bg-white p-8 rounded-2xl shadow-lg border">
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle2 className="h-6 w-6 text-orange-600" />
              <h2 className="text-2xl font-bold text-slate-900">Practice Questions</h2>
            </div>
            
            {lesson.practice_questions.short_answer.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-slate-800 mb-4">Short Answer Questions</h3>
                <div className="space-y-3">
                  {lesson.practice_questions.short_answer.map((question, index) => (
                    <div key={index} className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                      <p className="text-orange-800">{index + 1}. {question}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {lesson.practice_questions.long_answer.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold text-slate-800 mb-4">Long Answer Questions</h3>
                <div className="space-y-4">
                  {lesson.practice_questions.long_answer.map((question, index) => (
                    <div key={index} className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <p className="text-blue-800">{index + 1}. {question}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Summary */}
        {lesson.summary && (
          <div className={`${theme.bg} p-8 rounded-2xl shadow-lg border`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-3 ${theme.accent} text-white rounded-xl`}>
                <Star className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Chapter Summary</h2>
            </div>
            <div className="prose prose-lg max-w-none">
              <p className="text-slate-700 leading-relaxed text-lg font-medium">
                {lesson.summary}
              </p>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
