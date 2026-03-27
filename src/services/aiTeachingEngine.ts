import { OpenAI } from 'openai';
import { Groq } from 'groq-sdk';
import { Mistral } from '@mistralai/mistralai';
import { searchKnowledge } from './vectorSearch';
import { fetchPexelsImages, fetchYouTubeVideos, fetchWikimediaImages, fetchConceptImages } from './mediaSearch';
import { cleanText, cleanLessonContent } from './textClean';
import { makeAsciiDiagram } from './visualFallback';
import HumanTeacherPersonalityEngine from './humanTeacherPersonalityEngine';

const lessonCache = new Map<string, any>();

// Initialize Human Teacher Personality Engine
const teacherEngine = HumanTeacherPersonalityEngine.getInstance();

// Fallback clients
const DEEPSEEK_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || "YOUR_DEEPSEEK_KEY";
const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY || "YOUR_GROQ_KEY";
const MISTRAL_KEY = import.meta.env.VITE_MISTRAL_API_KEY || "YOUR_MISTRAL_KEY";

const deepseek = new OpenAI({ 
    apiKey: DEEPSEEK_KEY, 
    baseURL: "https://api.deepseek.com",
    dangerouslyAllowBrowser: true
});
const groq = new Groq({ 
    apiKey: GROQ_KEY,
    dangerouslyAllowBrowser: true
});
const mistral = new Mistral({ 
    apiKey: MISTRAL_KEY 
});

async function callAI(prompt: string, modelType: 'deepseek' | 'groq' | 'mistral' = 'deepseek') {
    try {
        if (modelType === 'deepseek') {
            const resp = await deepseek.chat.completions.create({
                model: "deepseek-chat",
                messages: [{ role: "user", content: prompt }],
                response_format: { type: "json_object" }
            });
            return JSON.parse(resp.choices[0].message.content || "{}");
        } else if (modelType === 'groq') {
            const resp = await groq.chat.completions.create({
                model: "llama-3.3-70b-versatile",
                messages: [{ role: "user", content: prompt }],
                response_format: { type: "json_object" }
            });
            return JSON.parse(resp.choices[0].message.content || "{}");
        } else {
            const resp = await mistral.chat.complete({
                model: "mistral-large-latest",
                messages: [{ role: "user", content: prompt }],
                responseFormat: { type: "json_object" }
            });
            return JSON.parse(resp.choices[0].message.content as string || "{}");
        }
    } catch (e) {
        console.error(`${modelType} failed:`, e);
        throw e;
    }
}

async function callAIText(prompt: string, modelType: 'deepseek' | 'groq' | 'mistral' = 'deepseek') {
    try {
        if (modelType === 'deepseek') {
            const resp = await deepseek.chat.completions.create({
                model: "deepseek-chat",
                messages: [{ role: "user", content: prompt }]
            });
            return resp.choices[0].message.content || "";
        } else if (modelType === 'groq') {
            const resp = await groq.chat.completions.create({
                model: "llama-3.3-70b-versatile",
                messages: [{ role: "user", content: prompt }]
            });
            return resp.choices[0].message.content || "";
        } else {
            const resp = await mistral.chat.complete({
                model: "mistral-large-latest",
                messages: [{ role: "user", content: prompt }]
            });
            return resp.choices[0].message.content as string || "";
        }
    } catch (e) {
        console.error(`${modelType} failed:`, e);
        throw e;
    }
}

/**
 * Retrieves relevant text chunks from the local NCERT vector database
 */
async function getChapterContext(className: string, subject: string, chapter: string) {
  const query = `${subject} ${chapter} core concepts, NCERT syllabus sections`;
  // The vectorSearch function already supports metadata filtering, so we pass class, subject, and chapter
  const results = await searchKnowledge(query, className, subject);
  
  // Explicitly filter to ensure we ONLY get chunks from the exact chapter
  const strictChapterResults = results.filter(r => 
    r.chapter && r.chapter.toLowerCase().includes(chapter.toLowerCase())
  );
  
  // If we have strict matches, use them. Otherwise, fall back to general subject results
  const finalResults = strictChapterResults.length > 0 ? strictChapterResults : results;
  
  const combined = finalResults.slice(0, 10).map(r => r.text).join("\n\n---\n\n");
  return cleanText(combined);
}

export function cleanChapterName(rawName: string): string {
    return rawName.replace(/^(chapter\s*\_?\-?\d+|\d+\_?\-?)\s*\_?/i, '').replace(/_/g, ' ').trim();
}

/**
 * Main function to teach a chapter (CHAPTER_MODE)
 */
export async function teachChapter(className: string, subject: string, chapter: string, language: string = "English") {
    const cleanName = cleanChapterName(chapter);
    const cacheKey = `lesson_${className}_${subject}_${chapter}_${language}`;
    if (lessonCache.has(cacheKey)) return lessonCache.get(cacheKey);

    const context = await getChapterContext(className, subject, chapter);

    const prompt = `
You are Puru Sir, a highly experienced Indian teacher who teaches NCERT students clearly and calmly.

STRICT RULES:
- Always follow structured teaching
- Never output raw or unformatted text
- Remove OCR errors and broken words
- Use simple, human-like explanations
- Do NOT behave like ChatGPT
- Do NOT use emojis
- Do NOT generate bullet spam
- Do NOT generate PPT-style output

TEACHING FLOW (CHAPTER MODE):
- Generate full chapter covering Introduction, Key Concepts, Definitions, Examples, and Summary.
- Output clean paragraphs, proper spacing.
- Calm, teacher-like tone.
- NO large fonts or decorative formatting.

Class: ${className}
Subject: ${subject}
Chapter: ${cleanName}
Target Language: ${language}

CONTEXT TO TEACH FROM (Clean text only, do NOT use garbage text):
${context}

RESPOND IN THIS EXACT JSON FORMAT:
{
  "title": "Chapter Title",
  "introduction": "Brief introduction in a calm teacher voice",
  "key_concepts": "Detailed, structured explanation in paragraph format. No bullet spam.",
  "definitions": "Important terms explained simply",
  "examples": "Relatable real-life examples",
  "summary": "Short and concise summary of the chapter"
}
`;

    let lessonData: any = null;
    try {
        lessonData = await callAI(prompt, 'deepseek');
    } catch {
        lessonData = await callAI(prompt, 'groq');
    }

    const videos = await fetchYouTubeVideos(`Class ${className} ${subject} ${cleanName} explanation`);
    
    const finalLesson = {
        metadata: { class: className, subject, chapter, language },
        chapter_title: lessonData.title || cleanName,
        introduction: lessonData.introduction || "",
        key_concepts: lessonData.key_concepts || "",
        definitions: lessonData.definitions || "",
        examples: lessonData.examples || "",
        summary: lessonData.summary || "",
        videos: videos.slice(0, 3)
    };

    lessonCache.set(cacheKey, finalLesson);
    return finalLesson;
}

/**
 * Explanation Mode Engine (EXPLANATION_MODE)
 */
export async function explainMore(className: string, subject: string, chapter: string, contextSnippet: string, language: string = "English") {
    const prompt = `
You are Puru Sir, a highly experienced Indian teacher who teaches NCERT students clearly and calmly.

STRICT RULES:
- Deep explanation of difficult topics
- Step-by-step breakdown
- Real-life examples
- Remove OCR errors and broken words
- Do NOT behave like ChatGPT
- Do NOT use emojis
- Do NOT generate bullet spam
- Calm, teacher-like tone, clean paragraphs.

Class: ${className}
Subject: ${subject}
Chapter: ${chapter}
Target Language: ${language}

CONTEXT TO EXPLAIN:
${contextSnippet}

Explain this concept deeply, breaking it down step by step with a real-life example. Keep it in clean paragraphs without excessive bullets or emojis.
`;

    try {
        return await callAIText(prompt, 'deepseek');
    } catch {
        return await callAIText(prompt, 'groq');
    }
}

/**
 * Handles real-time student questions (DOUBT_MODE)
 */
export async function chatWithPuru(question: string, className: string, subject: string, chapter?: string, language: string = "English") {
    let context = "";
    if (chapter) {
        context = await getChapterContext(className, subject, chapter);
    } else {
        const results = await searchKnowledge(question, className, subject);
        context = results.slice(0, 5).map(r => r.text).join("\n\n---\n\n");
    }

    const prompt = `
You are Puru Sir, a highly experienced Indian teacher. A student has a doubt.

STRICT RULES:
- Direct, short, clear answer
- Based ONLY on chapter context
- No repetition of full chapter
- Do NOT behave like ChatGPT
- Do NOT use emojis
- Do NOT generate bullet spam
- Calm, teacher-like tone, clean paragraphs.

Class: ${className}
Subject: ${subject}
Chapter: ${chapter || "General"}
Language: ${language}

CONTEXT:
${context}

STUDENT DOUBT:
${question}

Answer the doubt clearly and concisely in ${language}.
`;

    try {
        return await callAIText(prompt, 'deepseek');
    } catch {
        return await callAIText(prompt, 'groq');
    }
}

// Keeping for backward compatibility
export const generateAILesson = (data: any) => teachChapter(data.class, data.subject, data.chapter, data.language);
