/**
 * Enhanced Lesson Flow Component
 * Shows the entire chapter content at once with clean reading layout
 * and embedded YouTube videos
 */

import React from 'react';
import { BookOpen, Play, CheckCircle2, Star, Lightbulb } from 'lucide-react';
import VideoPlayer, { VideoSection } from '@/components/VideoPlayer';
import { cleanChapterName } from '@/services/aiTeachingEngine';
import ReactMarkdown from 'react-markdown';

interface EnhancedLessonFlowProps {
  lesson: any;
  className: string;
  subject: string;
  chapter: string;
}

export default function EnhancedLessonFlow({ 
  lesson, 
  className, 
  subject, 
  chapter 
}: EnhancedLessonFlowProps) {
  const cleanName = cleanChapterName(chapter || "");

  // Normalize video objects — lib/youtube.js returns videoId, VideoPlayer expects id
  const normalizedVideos = (lesson.videos || []).map((v: any) => ({
    id: v.id || v.videoId,
    title: v.title || '',
    thumbnail: v.thumbnail || ''
  })).filter((v: any) => v.id);

  return (
    <div className="enhanced-lesson-flow max-w-4xl mx-auto">

      {/* YouTube Videos — Top of Chapter */}
      {normalizedVideos.length > 0 && (
        <section className="mb-10 bg-red-50 p-8 rounded-3xl border border-red-100">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
            <Play className="h-7 w-7 text-red-600" />
            Watch &amp; Learn — Video Explanation
          </h2>
          <div className="grid gap-6 lg:grid-cols-2">
            {normalizedVideos.slice(0, 4).map((video: any, index: number) => (
              <div key={video.id || index} className="space-y-3">
                <VideoPlayer 
                  videoId={video.id} 
                  title={video.title}
                  className="shadow-lg"
                />
                <h4 className="font-semibold text-slate-800 text-base line-clamp-2 px-1">
                  {video.title}
                </h4>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Chapter Hook */}
      {lesson.chapter_hook && (
        <section className="mb-8 bg-amber-50 p-8 rounded-3xl border border-amber-100">
          <div className="flex items-center gap-3 mb-4">
            <Star className="h-6 w-6 text-amber-600" />
            <h2 className="text-2xl font-bold text-amber-900">Story / Hook</h2>
          </div>
          <p className="text-[1.15rem] leading-[1.9] text-amber-900 italic font-medium">
            {lesson.chapter_hook}
          </p>
        </section>
      )}

      {/* Chapter Introduction */}
      {lesson.chapter_intro && (
        <section className="mb-8 bg-green-50 p-8 rounded-3xl border border-green-100">
          <div className="flex items-center gap-3 mb-4">
            <Lightbulb className="h-6 w-6 text-green-600" />
            <h2 className="text-2xl font-bold text-green-900">Introduction</h2>
          </div>
          <div className="text-[1.15rem] leading-[1.9] text-green-900">
            <ReactMarkdown>{lesson.chapter_intro}</ReactMarkdown>
          </div>
        </section>
      )}

      {/* Full Chapter Content — All Sections Displayed at Once */}
      <article className="chapter-content bg-white p-8 md:p-12 rounded-3xl border border-slate-200 shadow-md mb-10">
        {(lesson.sections || lesson.explanations || []).map((section: any, idx: number) => (
          <div key={idx} className={idx > 0 ? "mt-12 pt-10 border-t border-slate-200" : ""}>
            {/* Section Title */}
            <h2 className="text-[1.65rem] font-bold text-slate-900 mb-5 flex items-center gap-3">
              <BookOpen className="h-6 w-6 text-blue-600 shrink-0" />
              {section.topic || section.title || `Section ${idx + 1}`}
            </h2>

            {/* Section Content — full text, bigger font */}
            <div className="prose prose-slate prose-lg max-w-none text-[1.15rem] leading-[1.9] text-slate-800">
              <ReactMarkdown>{section.content || ''}</ReactMarkdown>
            </div>

            {/* Section Image */}
            {section.image && section.image.url && (
              <figure className="my-8 rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-lg max-w-2xl mx-auto">
                <img
                  src={section.image.url}
                  alt={String(section.image.alt || section.topic || '').trim()}
                  loading="lazy"
                  className="w-full h-auto max-h-[400px] object-contain bg-white"
                />
                {section.image.alt && (
                  <figcaption className="p-3 bg-slate-50 text-sm font-semibold text-slate-600 text-center">
                    {section.image.alt}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Example if present */}
            {section.example && (
              <div className="mt-6 bg-purple-50 p-6 rounded-2xl border border-purple-100">
                <h4 className="text-lg font-bold text-purple-900 mb-2 flex items-center gap-2">
                  <Star className="h-5 w-5 text-purple-600" /> Example
                </h4>
                <p className="text-[1.1rem] leading-[1.8] text-purple-800 italic font-medium">
                  "{section.example}"
                </p>
              </div>
            )}
          </div>
        ))}
      </article>

      {/* Study Tips */}
      {lesson.study_tips && lesson.study_tips.length > 0 && (
        <section className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-5">
          {lesson.study_tips.map((tip: string, i: number) => (
            <div key={i} className="bg-indigo-600 text-white p-6 rounded-2xl flex items-center gap-5 shadow-lg">
              <Lightbulb className="h-7 w-7 text-white shrink-0" />
              <p className="font-semibold text-[1.05rem] leading-relaxed">{tip}</p>
            </div>
          ))}
        </section>
      )}

      {/* Important Points / Recap */}
      {lesson.important_points && lesson.important_points.length > 0 && (
        <section className="mb-10 bg-slate-100 p-8 rounded-3xl border border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-green-600" />
            Key Points to Remember
          </h2>
          <ul className="space-y-3">
            {lesson.important_points.map((point: string, index: number) => (
              <li key={index} className="flex gap-3 items-start bg-white p-4 rounded-2xl border border-slate-100">
                <div className="h-7 w-7 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                  {index + 1}
                </div>
                <p className="text-[1.05rem] leading-relaxed text-slate-700 font-medium">{point}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Quick Recap */}
      {lesson.quick_recap && lesson.quick_recap.length > 0 && (
        <section className="mb-10 bg-slate-900 p-10 rounded-3xl text-white shadow-xl">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-emerald-400" /> Quick Recap
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {lesson.quick_recap.map((point: string, i: number) => (
              <div key={i} className="flex items-start gap-4 p-5 bg-white/5 rounded-2xl border border-white/10">
                <div className="h-7 w-7 rounded-full bg-emerald-400 text-slate-900 flex items-center justify-center font-bold shrink-0">
                  {i + 1}
                </div>
                <span className="font-semibold text-[1.05rem] leading-relaxed">{point}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Exam Prep */}
      {lesson.exam_prep && lesson.exam_prep.length > 0 && (
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">📝 Exam Preparation Questions</h2>
          <div className="space-y-4">
            {lesson.exam_prep.map((q: string, i: number) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-rose-100 shadow-md flex items-center gap-5">
                <div className="h-10 w-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold shrink-0">
                  Q{i + 1}
                </div>
                <p className="text-[1.1rem] text-slate-800 font-medium">{q}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Formulas */}
      {lesson.formulas && lesson.formulas.length > 0 && (
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">📐 Formulas</h2>
          <div className="flex flex-wrap gap-5">
            {lesson.formulas.map((f: string, i: number) => (
              <div key={i} className="bg-white px-8 py-6 rounded-2xl border border-slate-200 shadow-md text-center">
                <span className="text-slate-400 text-xs font-bold uppercase tracking-widest block mb-2">Formula {i + 1}</span>
                <div className="text-xl font-bold text-indigo-600 font-mono italic">{f}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Summary */}
      {lesson.summary && (
        <section className="mb-10 bg-white p-10 rounded-3xl border border-slate-100 shadow-lg">
          <h2 className="text-2xl font-bold text-slate-900 mb-5">Chapter Summary</h2>
          <div className="prose prose-slate prose-lg max-w-none text-[1.1rem] leading-[1.85] text-slate-700 italic">
            <ReactMarkdown>{lesson.summary}</ReactMarkdown>
          </div>
        </section>
      )}

      {/* Closing */}
      <section className="bg-gradient-to-r from-green-50 to-blue-50 p-8 rounded-3xl border border-green-100 text-center mb-10">
        <h3 className="text-2xl font-bold text-green-900 mb-3">Great Job Learning Today! 🎉</h3>
        <p className="text-[1.1rem] text-green-800 leading-relaxed font-medium">
          You have completed the chapter on <strong>{cleanName}</strong>. Keep revising and practicing!
        </p>
        <p className="text-[1.05rem] text-blue-800 mt-3 font-medium">— Puru Sir</p>
      </section>
    </div>
  );
}
