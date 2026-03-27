/**
 * AI Teacher Chapter Explainer Engine
 * Comprehensive NCERT teaching system with local vector database
 */

import { searchNCERT, NCERTChunk } from './vectorSearch';
import { fetchPexelsImages, fetchWikimediaImages, fetchYouTubeVideos, Video } from './mediaSearch';
import HumanTeacherPersonalityEngine from './humanTeacherPersonalityEngine';

// Types for the teaching system
export interface ChapterContext {
  class: string;
  subject: string;
  chapter: string;
  chunks: NCERTChunk[];
}

export interface TeachingLesson {
  chapter_intro: string;
  key_concepts: string[];
  explanations: {
    concept: string;
    explanation: string[];
    key_points: string[];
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
  videos: Video[];
  practice_questions: {
    short_answer: string[];
    long_answer: string[];
  };
  summary: string;
}

export interface PracticeQuestions {
  short_answer: string[];
  long_answer: string[];
}

/**
 * STEP 1: CHAPTER RETRIEVAL
 * Retrieves most relevant chunks from vector database for a specific chapter
 */
export async function getChapterContext(
  className: string, 
  subject: string, 
  chapter: string
): Promise<ChapterContext> {
  try {
    // Query vector database with chapter-specific search
    const searchQuery = `${className} ${subject} ${chapter} concepts definitions explanations`;
    const chunks = await searchNCERT(searchQuery, className, subject);
    
    // Filter chunks most relevant to this specific chapter
    const chapterChunks = chunks.filter(chunk => 
      chunk.class === className && 
      chunk.subject.toLowerCase() === subject.toLowerCase() &&
      chunk.text.toLowerCase().includes(chapter.toLowerCase())
    ).slice(0, 10); // Top 10 most relevant chunks
    
    return {
      class: className,
      subject,
      chapter,
      chunks: chapterChunks
    };
  } catch (error) {
    console.error('Error retrieving chapter context:', error);
    return {
      class: className,
      subject,
      chapter,
      chunks: []
    };
  }
}

/**
 * STEP 2: AI TEACHING STRUCTURE ENGINE
 * Creates structured lesson from retrieved chunks
 */
export async function createStructuredLesson(context: ChapterContext): Promise<TeachingLesson> {
  const teacherEngine = HumanTeacherPersonalityEngine.getInstance();
  const { class: className, subject, chapter, chunks } = context;
  
  // Combine all chunk text for AI processing
  const allContent = chunks.map(chunk => chunk.text).join('\n\n');
  
  // 1. Generate Chapter Introduction
  const chapterIntro = await generateChapterIntroduction(className, subject, chapter, allContent);
  
  // 2. Extract Key Concepts
  const keyConcepts = extractKeyConcepts(chunks);
  
  // 3. Create Detailed Explanations
  const explanations = await createDetailedExplanations(chunks, className);
  
  // 4. Generate Diagrams
  const diagrams = generateDiagrams(subject, keyConcepts);
  
  // 5. Search for Images
  const images = await searchEducationalImages(subject, chapter, keyConcepts);
  
  // 6. Find Videos
  const videos = await findEducationalVideos(className, subject, chapter);
  
  // 7. Generate Practice Questions
  const practiceQuestions = await generatePracticeQuestions(className, subject, chapter, chunks);
  
  // 8. Create Summary
  const summary = await generateChapterSummary(className, subject, chapter, keyConcepts);
  
  return {
    chapter_intro: chapterIntro,
    key_concepts: keyConcepts,
    explanations,
    diagrams,
    images,
    videos,
    practice_questions: practiceQuestions,
    summary
  };
}

/**
 * Generate chapter introduction with teacher personality
 */
async function generateChapterIntroduction(
  className: string, 
  subject: string, 
  chapter: string, 
  content: string
): Promise<string> {
  const teacherEngine = HumanTeacherPersonalityEngine.getInstance();
  
  const prompt = `You are Puru Sir, an expert NCERT teacher for Class ${className} ${subject}.
  
Create a warm, engaging introduction for the chapter "${chapter}".

Requirements:
- Make it friendly and encouraging
- Explain why this chapter is important for students
- Use simple language appropriate for Class ${className}
- Keep it under 100 words
- Include real-life relevance

Content to use: ${content.substring(0, 1000)}`;

  // This would call your AI service - for now, return structured intro
  const intro = `Hello my dear students of Class ${className}! Today we are going to learn about ${chapter} in ${subject}. This chapter is very important because it helps us understand fundamental concepts that will be useful in your exams and daily life. Let us explore this interesting topic step by step.`;
  
  return teacherEngine.transformToTeacherVoice(intro, {
    voiceTone: 'encouraging',
    teachingStyle: 'interactive',
    complexity: 'simple'
  });
}

/**
 * Extract key concepts from chunks
 */
function extractKeyConcepts(chunks: NCERTChunk[]): string[] {
  const concepts = new Set<string>();
  
  chunks.forEach(chunk => {
    // Look for definition patterns and important terms
    const sentences = chunk.text.split(/[.!?]+/);
    sentences.forEach(sentence => {
      // Look for key indicators
      if (sentence.includes('is defined as') || 
          sentence.includes('refers to') ||
          sentence.includes('means') ||
          sentence.includes('important') ||
          sentence.includes('concept')) {
        
        // Extract potential concept
        const words = sentence.split(/\s+/);
        words.forEach(word => {
          if (word.length > 4 && !['this', 'that', 'with', 'from', 'they', 'have', 'been'].includes(word.toLowerCase())) {
            concepts.add(word);
          }
        });
      }
    });
  });
  
  return Array.from(concepts).slice(0, 8); // Top 8 concepts
}

/**
 * Create concept-focused explanations for each key concept
 */
async function createDetailedExplanations(
  chunks: NCERTChunk[], 
  className: string
): Promise<TeachingLesson['explanations']> {
  const teacherEngine = HumanTeacherPersonalityEngine.getInstance();
  const explanations: TeachingLesson['explanations'] = [];
  
  // Group chunks by concept
  const conceptGroups = groupChunksByConcept(chunks);
  
  for (const [concept, conceptChunks] of Object.entries(conceptGroups)) {
    // Combine all relevant content for this concept
    const combinedContent = conceptChunks.map(chunk => chunk.text).join(' ');
    
    // Create a single, comprehensive explanation (not step-by-step)
    const conceptExplanation = teacherEngine.transformToTeacherVoice(combinedContent, {
      voiceTone: 'patient',
      teachingStyle: 'interactive',
      complexity: 'simple'
    });
    
    // Extract key definitions and principles (not examples)
    const keyPoints = extractKeyPoints(conceptChunks);
    
    const explanation = {
      concept,
      explanation: [conceptExplanation], // Single comprehensive explanation
      key_points: keyPoints, // Focus on key points instead of examples
      examples: [] // Remove examples as requested
    };
    
    explanations.push(explanation);
  }
  
  return explanations;
}

/**
 * Extract key points and definitions from chunks (focusing on concepts, not examples)
 */
function extractKeyPoints(chunks: NCERTChunk[]): string[] {
  const keyPoints: string[] = [];
  
  chunks.forEach(chunk => {
    const sentences = chunk.text.split(/[.!?]+/);
    
    sentences.forEach(sentence => {
      const trimmed = sentence.trim();
      
      // Focus on definitions, principles, and important facts
      if (trimmed.length > 20 && (
        trimmed.includes('is defined as') ||
        trimmed.includes('refers to') ||
        trimmed.includes('means that') ||
        trimmed.includes('important to note') ||
        trimmed.includes('principle') ||
        trimmed.includes('function') ||
        trimmed.includes('characteristic') ||
        trimmed.includes('property')
      )) {
        if (!keyPoints.includes(trimmed)) {
          keyPoints.push(trimmed);
        }
      }
    });
  });
  
  return keyPoints.slice(0, 3); // Top 3 key points per concept
}

/**
 * Group chunks by related concepts
 */
function groupChunksByConcept(chunks: NCERTChunk[]): Record<string, NCERTChunk[]> {
  const groups: Record<string, NCERTChunk[]> = {};
  
  chunks.forEach(chunk => {
    // Simple concept extraction - in real system, this would use more sophisticated NLP
    const words = chunk.text.split(/\s+/);
    const keyWords = words.filter(word => 
      word.length > 5 && 
      !['this', 'that', 'with', 'from', 'they', 'have', 'been', 'will', 'would', 'could'].includes(word.toLowerCase())
    );
    
    if (keyWords.length > 0) {
      const mainConcept = keyWords[0]; // Use first significant word as concept
      if (!groups[mainConcept]) {
        groups[mainConcept] = [];
      }
      groups[mainConcept].push(chunk);
    }
  });
  
  return groups;
}

/**
 * Extract example from text
 */
function extractExample(text: string): string | null {
  const sentences = text.split(/[.!?]+/);
  
  for (const sentence of sentences) {
    if (sentence.includes('example') || 
        sentence.includes('for instance') || 
        sentence.includes('such as')) {
      return sentence.trim();
    }
  }
  
  return null;
}

/**
 * STEP 3: DIAGRAM GENERATION
 */
function generateDiagrams(subject: string, concepts: string[]): TeachingLesson['diagrams'] {
  const diagrams: TeachingLesson['diagrams'] = [];
  
  // Subject-specific diagram mappings
  const diagramMappings: Record<string, string[]> = {
    'science': ['cell', 'atom', 'molecule', 'ecosystem', 'solar system', 'human body'],
    'physics': ['force', 'motion', 'energy', 'circuit', 'magnetic field'],
    'chemistry': ['chemical reaction', 'periodic table', 'atomic structure', 'bonding'],
    'biology': ['cell structure', 'dna', 'photosynthesis', 'food chain'],
    'geography': ['earth layers', 'water cycle', 'climate zones', 'map'],
    'history': ['timeline', 'empire expansion', 'trade routes'],
    'civics': ['government structure', 'democracy process', 'constitution']
  };
  
  const subjectDiagrams = diagramMappings[subject.toLowerCase()] || [];
  
  concepts.forEach(concept => {
    const lowerConcept = concept.toLowerCase();
    
    // Check if concept matches any diagram type
    for (const diagramType of subjectDiagrams) {
      if (lowerConcept.includes(diagramType) || diagramType.includes(lowerConcept)) {
        diagrams.push({
          concept,
          diagram_type: diagramType,
          description: `Diagram showing ${concept} for better understanding`,
          image_prompt: `Educational diagram of ${diagramType} for ${subject}, labeled, clear, NCERT style`
        });
        break;
      }
    }
  });
  
  return diagrams;
}

/**
 * STEP 4: IMAGE SEARCH
 */
async function searchEducationalImages(
  subject: string, 
  chapter: string, 
  concepts: string[]
): Promise<TeachingLesson['images']> {
  const images: TeachingLesson['images'] = [];
  
  for (const concept of concepts.slice(0, 5)) { // Limit to 5 concepts
    try {
      // Search Wikimedia for educational diagrams
      const wikiImages = await fetchWikimediaImages(`${subject} ${concept} diagram`);
      
      // Search Pexels for educational images
      const pexelImages = await fetchPexelsImages(`${subject} ${concept} educational`);
      
      // Add best images
      [...wikiImages, ...pexelImages].slice(0, 2).forEach(image => {
        images.push({
          url: image.url,
          alt: image.alt || `${concept} diagram for ${subject}`,
          concept
        });
      });
    } catch (error) {
      console.error(`Error searching images for ${concept}:`, error);
    }
  }
  
  return images;
}

/**
 * STEP 5: VIDEO SUGGESTION
 */
async function findEducationalVideos(
  className: string,
  subject: string, 
  chapter: string
): Promise<Video[]> {
  try {
    const videos = await fetchYouTubeVideos(`NCERT Class ${className} ${subject} ${chapter} explanation`);
    return videos;
  } catch (error) {
    console.error('Error finding educational videos:', error);
    return [];
  }
}

/**
 * STEP 6: PRACTICE QUESTIONS
 */
async function generatePracticeQuestions(
  className: string,
  subject: string,
  chapter: string,
  chunks: NCERTChunk[]
): Promise<PracticeQuestions> {
  const teacherEngine = HumanTeacherPersonalityEngine.getInstance();
  
  // Generate short answer questions
  const shortAnswerPrompts = [
    `What is the main concept of ${chapter} in Class ${className} ${subject}?`,
    `Define the key terms used in ${chapter}.`,
    `Explain one important process from ${chapter}.`,
    `What are the components of ${chapter}?`,
    `How does ${chapter} affect our daily life?`
  ];
  
  // Generate long answer questions
  const longAnswerPrompts = [
    `Explain the complete process of ${chapter} with examples.`,
    `Compare and contrast different aspects of ${chapter}.`,
    `Describe the importance of ${chapter} in ${subject}.`,
    `Analyze the applications of ${chapter} in real life.`,
    `Discuss the various types of ${chapter} with suitable examples.`
  ];
  
  // For now, return structured questions - in real system, this would use AI
  const shortAnswer = shortAnswerPrompts.slice(0, 5);
  const longAnswer = longAnswerPrompts.slice(0, 3);
  
  return {
    short_answer: shortAnswer,
    long_answer: longAnswer
  };
}

/**
 * STEP 7: SUMMARY GENERATION
 */
async function generateChapterSummary(
  className: string,
  subject: string,
  chapter: string,
  concepts: string[]
): Promise<string> {
  const teacherEngine = HumanTeacherPersonalityEngine.getInstance();
  
  const summaryText = `In this chapter on ${chapter}, we learned about ${concepts.slice(0, 3).join(', ')} and other important concepts. These topics are fundamental for Class ${className} ${subject} and will help you in your examinations. Remember to practice the key concepts and review them regularly.`;
  
  return teacherEngine.transformToTeacherVoice(summaryText, {
    voiceTone: 'encouraging',
    teachingStyle: 'storytelling',
    complexity: 'simple'
  });
}

/**
 * STEP 8: MAIN TEACHING FUNCTION
 * The main function that orchestrates the entire teaching process
 */
export async function teachChapter(
  className: string,
  subject: string,
  chapter: string
): Promise<TeachingLesson> {
  try {
    console.log(`🎓 Starting AI Teacher for ${className} ${subject} - ${chapter}`);
    
    // Step 1: Retrieve chapter context
    const context = await getChapterContext(className, subject, chapter);
    
    if (context.chunks.length === 0) {
      throw new Error(`No content found for ${className} ${subject} ${chapter}`);
    }
    
    // Step 2: Create structured lesson
    const lesson = await createStructuredLesson(context);
    
    console.log(`✅ Successfully generated lesson for ${chapter}`);
    return lesson;
    
  } catch (error) {
    console.error('Error in teachChapter:', error);
    throw error;
  }
}

export default {
  getChapterContext,
  createStructuredLesson,
  teachChapter
};
