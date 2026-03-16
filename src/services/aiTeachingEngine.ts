import { OpenAI } from 'openai';
import { Groq } from 'groq-sdk';
import { Mistral } from '@mistralai/mistralai';
import { searchKnowledge } from './vectorSearch';
import { fetchPexelsImages, fetchYouTubeVideos, fetchWikimediaImages, fetchConceptImages } from './mediaSearch';
import { cleanText } from './textClean';
import { makeAsciiDiagram } from './visualFallback';

const lessonCache = new Map<string, any>();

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
    const results = await searchKnowledge(query, className, subject);
    const chapterResults = results.filter(r => r.chapter.toLowerCase().includes(chapter.toLowerCase()));
    const finalResults = chapterResults.length > 8 ? chapterResults : results;
    const combined = finalResults.slice(0, 20).map(r => r.text).join("\n\n---\n\n");
    return cleanText(combined);
}

/**
 * Main function to teach a chapter
 */
export async function teachChapter(className: string, subject: string, chapter: string, language: string = "English") {
    const cacheKey = `lesson_${className}_${subject}_${chapter}_${language}`;
    
    // 1. Check persistent/memory cache
    if (lessonCache.has(cacheKey)) return lessonCache.get(cacheKey);

    try {
        // Try to fetch from local disk cache via API
        const diskResp = await fetch(`/api/lesson-cache?key=${cacheKey}`);
        if (diskResp.ok) {
            const cachedData = await diskResp.json();
            lessonCache.set(cacheKey, cachedData);
            return cachedData;
        }
    } catch (e) {}

    // console.log(`Generating AI Lesson for ${className} ${subject}: ${chapter}...`);

    // 2. Retrieve local knowledge context
    const context = await getChapterContext(className, subject, chapter);

    // 3. Build AI prompt with strict structure
    const prompt = `
Puru Sir Visual Learning Engine
Role: NCERT classroom teacher with 20+ years experience. Teach strictly within NCERT syllabus.
Class: ${className} • Subject: ${subject} • Chapter: ${chapter} • Language: ${language}
Reference:
${context}
Output JSON:
{
  "chapter_title": "${chapter}",
  "chapter_hook": "Engaging intro explaining why the chapter matters.",
  "chapter_intro": "Clear overview of what we will learn.",
  "sections": [
    {
      "topic": "Concept Title",
      "content": "Detailed markdown explanation. Prefer visual-friendly flowcharts or tables when relevant.",
      "key_terms": [{ "term": "Term", "definition": "Definition" }],
      "example": "Real-life example.",
      "visual_search_query": "Diagram search term",
      "micro_quiz": { "question": "Concept check", "answer": "Answer" },
      "step_by_step": ["Step 1", "Step 2"]
    }
  ],
  "important_points": ["Point 1", "Point 2"],
  "formulas": ["Formula 1"],
  "exam_prep": ["Board-pattern question 1", "Board-pattern question 2"],
  "practice_questions_structured": {
    "conceptual": "Question",
    "application": "Question",
    "board": "Question"
  }
}
`;

    // 4. Generate lesson data from AI
    let lessonData: any = null;
    try {
        lessonData = await callAI(prompt, 'deepseek');
    } catch {
        lessonData = await callAI(prompt, 'groq');
    }

    // 5. Enrich with Media (Parallel & Section-specific)
    const sections = lessonData.sections || [];
    
    // Fetch images for each section in parallel for speed
    const sectionImagesPromises = sections.map((s: any) => 
        fetchPexelsImages(s.visual_search_query || s.topic)
    );

    const [sectionImages, generalImages, wikiImages, videos] = await Promise.all([
        Promise.all(sectionImagesPromises),
        fetchPexelsImages(`${chapter} ${subject} educational study`),
        fetchWikimediaImages(`${subject} ${chapter} diagram`),
        fetchYouTubeVideos(`NCERT ${chapter} class ${className} ${subject} explanation animation in ${language}`)
    ]);

    // Attach images directly to sections for relevance
    const enrichedSections = await Promise.all(sections.map(async (s: any, idx: number) => {
        const conceptImgs = await fetchConceptImages(subject, chapter, s.topic || s.title || "");
        const fallback = sectionImages[idx]?.[0] || null;
        const image = conceptImgs?.[0] || fallback;
        let content = cleanText(s.content || "");
        if (!image && (subject.toLowerCase().includes("science") || subject.toLowerCase().includes("geography"))) {
            const ascii = makeAsciiDiagram(subject, s.topic || s.title || "");
            if (ascii) content = `${content}\n\nDiagram:\n\`\`\`text\n${ascii}\n\`\`\``;
        }
        return { ...s, content, image };
    }));

    const finalLesson = {
        metadata: { class: className, subject, chapter, language },
        ...lessonData,
        sections: enrichedSections,
        images: [...wikiImages, ...generalImages].slice(0, 6),
        videos: videos.slice(0, 3)
    };
    if (!finalLesson.practice_questions && finalLesson.practice_questions_structured) {
        finalLesson.practice_questions = {
            conceptual: finalLesson.practice_questions_structured.conceptual,
            application: finalLesson.practice_questions_structured.application,
            board: finalLesson.practice_questions_structured.board
        };
    }

    // 6. Save to cache (memory and disk)
    lessonCache.set(cacheKey, finalLesson);
    try {
        await fetch('/api/lesson-cache', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key: cacheKey, data: finalLesson })
        });
    } catch (e) {}

    return finalLesson;
}

/**
 * Handles real-time student questions
 */
export async function chatWithPuru(question: string, className: string, subject: string, chapter?: string) {
    // 1. Get context if possible
    let context = "";
    if (chapter) {
        context = await getChapterContext(className, subject, chapter);
    } else {
        const results = await searchKnowledge(question, className, subject);
        context = results.slice(0, 5).map(r => r.text).join("\n\n---\n\n");
    }

    const prompt = `
    You are Puru Sir, a friendly AI teacher for Indian students. 
    A student in Class ${className} is asking about ${subject}${chapter ? ` (${chapter})` : ''}.
    
    CONTEXT KNOWLEDGE:
    ${context}
    
    STUDENT QUESTION:
    ${question}
    
    YOUR GOAL:
    - Answer the question clearly in simple language.
    - Use NCERT-aligned information.
    - Be encouraging and helpful.
    - If context is missing, use your general knowledge but focus on school curriculum.
    `;

    try {
        return await callAIText(prompt, 'deepseek');
    } catch {
        return await callAIText(prompt, 'groq');
    }
}

// Keeping for backward compatibility
export const generateAILesson = (data: any) => teachChapter(data.class, data.subject, data.chapter, data.language);
