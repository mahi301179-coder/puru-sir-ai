/**
 * AI Response Pipeline — Production Grade
 * Robust API for fetching clean text and generating teacher-style lessons
 */

const fs = require('fs').promises;
const path = require('path');
const { cleanText } = require('../../lib/cleanText');
const { generateTeacherPrompt, validateContentQuality } = require('../../lib/teacherPrompt');

// Replace this with actual environment variable processing
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'sk-proj-xyz'; 

/**
 * Translations array for final mapping
 */
const TRANSLATIONS = {
  hi: { error: 'सामग्री तैयार की जा रही है। कृपया पुनः प्रयास करें।' },
  mr: { error: 'सामग्री तयार केली जात आहे. कृपया पुन्हा प्रयत्न करा.' },
  en: { error: 'Content is being prepared. Please try again.' }
};

/**
 * Fetch NCERT content from local files safely
 */
async function fetchNCERTContent(className, subject, chapter) {
  try {
    const ncertPath = path.join(process.cwd(), 'public', 'ncert', `class${className}`, subject);
    
    // Check if directory exists
    try {
      await fs.access(ncertPath);
    } catch {
      console.warn(`Directory not found: ${ncertPath}`);
      return '';
    }

    const files = await fs.readdir(ncertPath);
    const chapterFile = files.find(f => 
      f.toLowerCase().includes(chapter.toLowerCase()) && f.endsWith('.txt')
    );
    
    if (!chapterFile) {
      console.warn(`File not found for chapter: ${chapter}`);
      return '';
    }
    
    const content = await fs.readFile(path.join(ncertPath, chapterFile), 'utf8');
    return content;
  } catch (error) {
    console.error('Error fetching NCERT content:', error);
    return '';
  }
}

/**
 * Core AI Generation function
 */
async function generateLessonWithAI(className, subject, chapter, language = 'en', teachingStyle = 'interactive') {
  try {
    console.log(`🤖 Starting AI generation for ${className} ${subject} - ${chapter}`);
    
    // 1. Fetch raw content
    const rawContent = await fetchNCERTContent(className, subject, chapter);
    
    // 2. Clean content using the robust pipeline
    let cleanedContent = cleanText(rawContent);
    
    // 3. Validate content quality
    const qualityCheck = validateContentQuality(cleanedContent);
    if (!qualityCheck.isValid || !cleanedContent) {
      console.warn('⚠️ Content quality too low or missing. Falling back to knowledge-only generation.');
      cleanedContent = `[No clean text available. Teach the concept "${chapter}" for Class ${className} ${subject} based on standard NCERT syllabus knowledge.]`;
    }
    
    // 4. Generate strict system prompt
    const systemPrompt = generateTeacherPrompt(teachingStyle, chapter, className, language);
    const userPrompt = `Here is the clean lesson context to use:\n\n${cleanedContent}\n\nGenerate the structured JSON response now.`;
    
    // 5. Call OpenAI API (Using fetch for edge compatibility)
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini', // Production default
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });
    
    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    let lessonData;
    
    // 6. Parse response safely
    try {
      lessonData = JSON.parse(data.choices[0].message.content);
      
      // Ensure required structure exists
      lessonData = {
        lesson: lessonData.lesson || lessonData.explanation || 'Lesson content generated.',
        steps: Array.isArray(lessonData.steps) ? lessonData.steps : [],
        example: lessonData.example || '',
        key_points: Array.isArray(lessonData.key_points) ? lessonData.key_points : [],
        summary: lessonData.summary || '',
        videos: Array.isArray(lessonData.videos) ? lessonData.videos : []
      };
      
    } catch (parseError) {
      console.error('Failed to parse AI JSON response:', parseError);
      throw new Error('Invalid JSON format from AI');
    }
    
    return lessonData;
    
  } catch (error) {
    console.error('❌ Error generating lesson:', error);
    
    // Phase 8: Strict Error Handling
    const errMessage = TRANSLATIONS[language] ? TRANSLATIONS[language].error : TRANSLATIONS['en'].error;
    
    return {
      lesson: errMessage,
      steps: [],
      example: "",
      videos: [],
      error: true
    };
  }
}

/**
 * Next.js / Express API handler
 */
async function handleLessonRequest(req, res) {
  try {
    const { className, subject, chapter, language = 'en', teachingStyle = 'interactive' } = req.query || req.body;
    
    if (!className || !subject || !chapter) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: className, subject, chapter'
      });
    }
    
    const lesson = await generateLessonWithAI(className, subject, chapter, language, teachingStyle);
    
    // Phase 9: Final Output Format guaranteed
    res.status(200).json(lesson);
    
  } catch (error) {
    const errMessage = TRANSLATIONS[req.query?.language || 'en']?.error || TRANSLATIONS['en'].error;
    res.status(500).json({
      lesson: errMessage,
      steps: [],
      example: "",
      videos: [],
      error: true
    });
  }
}

module.exports = {
  handleLessonRequest,
  generateLessonWithAI,
  fetchNCERTContent
};
