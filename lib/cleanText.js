/**
 * Data Cleaning Engine for NCERT Text Sources — Production Grade
 * Ensures only clean, structured content is used for AI teaching
 */

// ─── Broken-word patterns (OCR / copy-paste artefacts) ───────────────────────
const BROKEN_WORD_PATTERNS = [
  /\b(th e|lea rning|te aching|st udy|wi th|wi thout|some ti me|some thing|d o|a re|ma y|ma ny|ve ry|fo r|o f|i n|i s|i t|a t|b e|b y|o n|u p)\b/gi,
];

// Correction map for broken words
const BROKEN_WORD_CORRECTIONS = {
  'th e': 'the', 'lea rning': 'learning', 'te aching': 'teaching',
  'st udy': 'study', 'wi th': 'with', 'wi thout': 'without',
  'some ti me': 'sometimes', 'some thing': 'something',
  'd o': 'do', 'a re': 'are', 'ma y': 'may', 'ma ny': 'many',
  've ry': 'very', 'fo r': 'for', 'o f': 'of', 'i n': 'in',
  'i s': 'is', 'i t': 'it', 'a t': 'at', 'b e': 'be',
  'b y': 'by', 'o n': 'on', 'u p': 'up',
};

// ─── Garbage character patterns ───────────────────────────────────────────────
const GARBAGE_PATTERNS = [
  /[^\w\s.,!?;:\-()[\]"'/\n]/g,   // non-text chars except basic punctuation
  /\s{2,}/g,                        // multiple spaces → single
  /\n{3,}/g,                        // 3+ newlines → double
];

// ─── Document artefact patterns ──────────────────────────────────────────────
const ARTEFACT_PATTERNS = [
  /\.indd\b/gi,
  /\b\d{2}-[A-Za-z]{3}-\d{2}\b.*\b\d{1,2}:\d{2}:\d{2}\s*(AM|PM)\b/gi,
  /^page\s+\d+$/gim,
  /^(chapter|section|lesson)\s+\d+$/gim,
  /\[.*?placeholder.*?\]/gi,
  /\b(www\.|https?:\/\/)\S+/gi,
  /\b(fig|figure|table|diagram)\s*\d+[:.]\s*/gi,
  /\b(page|pg)\s*\d+/gi,
  /\b(example|ex)\s*\d+[:.]\s*/gi,
];

// ─── Minimum quality thresholds ───────────────────────────────────────────────
const MIN_SENTENCE_WORDS = 5;
const MIN_PARAGRAPH_CHARS = 40;

// ─────────────────────────────────────────────────────────────────────────────
// CORE FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fix broken words caused by OCR / bad copy-paste
 */
function normalizeText(text) {
  if (!text || typeof text !== 'string') return '';
  let out = text;
  for (const [broken, correct] of Object.entries(BROKEN_WORD_CORRECTIONS)) {
    const re = new RegExp(`\\b${broken.replace(/\s/g, '\\s')}\\b`, 'gi');
    out = out.replace(re, correct);
  }
  return out;
}

/**
 * Strip garbage characters and normalise whitespace
 */
function removeGarbageCharacters(text) {
  let out = text
    .replace(/[^\w\s.,!?;:\-()[\]"'/\n]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return out;
}

/**
 * Remove document artefacts (page numbers, file stamps, etc.)
 */
function removeArtefacts(text) {
  let out = text;
  for (const pattern of ARTEFACT_PATTERNS) {
    out = out.replace(pattern, '');
  }
  return out;
}

/**
 * Merge short broken lines into proper paragraphs
 */
function mergeLinesIntoParagraphs(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const paragraphs = [];
  let current = '';

  for (const line of lines) {
    if (line.length < 40) {
      // Short line — likely a fragment; append to current
      current += (current ? ' ' : '') + line;
    } else {
      if (current) paragraphs.push(current);
      current = line;
    }
  }
  if (current) paragraphs.push(current);

  return paragraphs.join('\n\n');
}

/**
 * Validate a single sentence for educational quality
 */
function isValidSentence(sentence) {
  const t = sentence.trim();
  if (!t) return false;
  if (t.split(/\s+/).length < MIN_SENTENCE_WORDS) return false;
  if (!/[.!?]$/.test(t)) return false;                    // must end with punctuation
  if (!/^[A-Z]/.test(t)) return false;                    // must start with capital
  for (const pattern of BROKEN_WORD_PATTERNS) {
    pattern.lastIndex = 0;
    if (pattern.test(t)) return false;
  }
  return true;
}

/**
 * Remove duplicate lines (case-insensitive)
 */
function removeDuplicateLines(text) {
  const seen = new Set();
  return text
    .split('\n')
    .filter(line => {
      const key = line.trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join('\n');
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN EXPORT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Full pipeline: clean raw NCERT text for AI consumption
 */
function cleanText(rawText) {
  if (!rawText || typeof rawText !== 'string') return '';

  let text = rawText;

  // 1. Fix broken words
  text = normalizeText(text);

  // 2. Remove document artefacts
  text = removeArtefacts(text);

  // 3. Strip garbage characters
  text = removeGarbageCharacters(text);

  // 4. Remove duplicate lines
  text = removeDuplicateLines(text);

  // 5. Merge fragments into paragraphs
  text = mergeLinesIntoParagraphs(text);

  // 6. Filter sentences for quality
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(Boolean);

  const valid = sentences.filter(s => {
    if (!s.endsWith('.') && !s.endsWith('!') && !s.endsWith('?')) s += '.';
    return isValidSentence(s);
  });

  // 7. Reconstruct clean paragraphs (4 sentences each)
  const paragraphs = [];
  for (let i = 0; i < valid.length; i += 4) {
    paragraphs.push(valid.slice(i, i + 4).join(' '));
  }

  const result = paragraphs.join('\n\n').trim();

  // 8. Final safety check — if nothing survived, return a safe fallback
  if (result.length < MIN_PARAGRAPH_CHARS) {
    return '';
  }

  return result;
}

/**
 * Batch-clean multiple text files
 */
function cleanTextFiles(textsMap) {
  const results = {};
  for (const [filename, content] of Object.entries(textsMap)) {
    results[filename] = cleanText(content);
  }
  return results;
}

// ─── Exports ──────────────────────────────────────────────────────────────────
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    cleanText,
    cleanTextFiles,
    normalizeText,
    removeGarbageCharacters,
    removeArtefacts,
    mergeLinesIntoParagraphs,
    isValidSentence,
    removeDuplicateLines,
    BROKEN_WORD_PATTERNS,
    GARBAGE_PATTERNS,
  };
}

export {
  cleanText,
  cleanTextFiles,
  normalizeText,
  removeGarbageCharacters,
  removeArtefacts,
  mergeLinesIntoParagraphs,
  isValidSentence,
  removeDuplicateLines,
  BROKEN_WORD_PATTERNS,
  GARBAGE_PATTERNS,
};
