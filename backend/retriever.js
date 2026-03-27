/**
 * UPDATED: NCERT Retriever with PDF support
 * Uses PDF files directly instead of scattered TXT files
 */

const fs = require('fs');
const path = require('path');
const PDFManager = require('./pdfManager');

// Initialize PDF Manager
const pdfManager = new PDFManager();

// Cache for index
let pdfIndex = null;

/**
 * Load PDF index
 */
function loadIndex() {
  if (pdfIndex) return pdfIndex;

  try {
    const indexPath = path.join(__dirname, '../lesson_cache/pdf-index.json');
    if (fs.existsSync(indexPath)) {
      pdfIndex = JSON.parse(fs.readFileSync(indexPath, 'utf-8'));
    } else {
      // Build index if it doesn't exist
      pdfIndex = pdfManager.buildIndex();
    }
  } catch (error) {
    console.error('Error loading PDF index:', error);
    pdfIndex = {};
  }

  return pdfIndex;
}

/**
 * Get available classes
 */
function getAvailableClasses() {
  const index = loadIndex();
  return Object.keys(index).map(className => ({
    class: className,
    subjects: Object.keys(index[className] || {})
  }));
}

/**
 * Get subjects for a class
 */
function getSubjects(className) {
  const index = loadIndex();
  return Object.keys(index[className] || {});
}

/**
 * Get chapters for a subject
 */
function getChapters(className, subject) {
  const index = loadIndex();
  return index[className]?.[subject] || [];
}

/**
 * Get chapter content (UPDATED to use PDFs)
 */
async function getChapterContent(topic) {
  try {
    // Parse topic (format: "class10 science chapter5 photosynthesis")
    const parsed = parseTopic(topic);

    if (!parsed.class || !parsed.subject || !parsed.chapter) {
      return await searchAndGetContent(topic);
    }

    // Get content from PDF
    const content = await pdfManager.getChapterContent(
      parsed.class,
      parsed.subject,
      parsed.chapter
    );

    return content || `No content found for ${topic}`;

  } catch (error) {
    console.error('Error in getChapterContent:', error);
    return '';
  }
}

/**
 * Parse topic string
 */
function parseTopic(topic) {
  const result = {
    class: null,
    subject: null,
    chapter: null,
    query: topic
  };

  const lower = topic.toLowerCase();

  // Extract class (6-12)
  const classMatch = lower.match(/class[\s_-]*(\d+)/i);
  if (classMatch) {
    result.class = classMatch[1];
  }

  // Extract chapter number
  const chapterMatch = lower.match(/(?:chapter|ch|unit)[\s_-]*(\d+)/i);
  if (chapterMatch) {
    result.chapter = parseInt(chapterMatch[1]);
  }

  // Common subjects
  const subjects = ['science', 'mathematics', 'maths', 'physics', 'chemistry',
                   'biology', 'history', 'geography', 'economics', 'english',
                   'hindi', 'sanskrit', 'social-science', 'sst'];

  for (const sub of subjects) {
    if (lower.includes(sub)) {
      result.subject = sub;
      break;
    }
  }

  return result;
}

/**
 * Search and get best matching content
 */
async function searchAndGetContent(query) {
  const index = loadIndex();
  const lowerQuery = query.toLowerCase();

  // Search through all PDFs
  for (const className of Object.keys(index)) {
    for (const subject of Object.keys(index[className])) {
      const chapters = index[className][subject];

      for (const chapter of chapters) {
        if (lowerQuery.includes(chapter.title.toLowerCase()) ||
            lowerQuery.includes(`chapter ${chapter.chapter}`)) {

          const content = await pdfManager.getChapterContent(
            className,
            subject,
            chapter.chapter
          );

          if (content) {
            return content;
          }
        }
      }
    }
  }

  return null;
}

/**
 * Answer doubt using PDFs
 */
async function answerDoubt(question, context) {
  // Parse context if provided
  if (context) {
    const parsed = parseTopic(context);
    if (parsed.class && parsed.subject && parsed.chapter) {
      const content = await pdfManager.getChapterContent(
        parsed.class,
        parsed.subject,
        parsed.chapter
      );

      if (content) {
        return searchAnswerInContent(content, question);
      }
    }
  }

  // Search across all PDFs
  const index = loadIndex();
  let bestAnswer = null;
  let bestScore = 0;

  for (const className of Object.keys(index)) {
    for (const subject of Object.keys(index[className])) {
      const chapters = index[className][subject];

      for (const chapter of chapters) {
        const content = await pdfManager.getChapterContent(
          className,
          subject,
          chapter.chapter
        );

        if (content) {
          const score = calculateRelevance(content, question);
          if (score > bestScore) {
            bestScore = score;
            bestAnswer = searchAnswerInContent(content, question);
          }
        }
      }
    }
  }

  return bestAnswer || "I couldn't find this information in the NCERT textbooks.";
}

/**
 * Search for answer in content
 */
function searchAnswerInContent(content, question) {
  const sentences = content.split(/[.!?]+/);
  const questionWords = question.toLowerCase().split(/\s+/);

  let bestSentence = '';
  let bestScore = 0;

  sentences.forEach(sentence => {
    const lowerSentence = sentence.toLowerCase();
    let score = 0;

    questionWords.forEach(word => {
      if (word.length > 3 && lowerSentence.includes(word)) {
        score++;
      }
    });

    if (score > bestScore) {
      bestScore = score;
      bestSentence = sentence;
    }
  });

  return bestSentence || "I couldn't find a direct answer in the NCERT content.";
}

/**
 * Calculate relevance score
 */
function calculateRelevance(content, query) {
  const words = query.toLowerCase().split(/\s+/);
  let score = 0;

  words.forEach(word => {
    if (word.length > 3) {
      const regex = new RegExp(word, 'gi');
      const matches = content.match(regex);
      if (matches) {
        score += matches.length;
      }
    }
  });

  return score;
}

module.exports = {
  getChapterContent,
  answerDoubt,
  getAvailableClasses,
  getSubjects,
  getChapters
};