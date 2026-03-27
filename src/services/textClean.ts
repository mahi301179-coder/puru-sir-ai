function normalizeWhitespace(s: string): string {
  return s.replace(/\r\n/g, "\n").replace(/\s+/g, " ").trim();
}

const BROKEN_WORD_CORRECTIONS: Record<string, string> = {
  'th e': 'the', 'lea rning': 'learning', 'te aching': 'teaching',
  'st udy': 'study', 'wi th': 'with', 'wi thout': 'without',
  'some ti me': 'sometimes', 'some thing': 'something',
  'd o': 'do', 'a re': 'are', 'ma y': 'may', 'ma ny': 'many',
  've ry': 'very', 'fo r': 'for', 'o f': 'of', 'i n': 'in',
  'i s': 'is', 'i t': 'it', 'a t': 'at', 'b e': 'be',
  'b y': 'by', 'o n': 'on', 'u p': 'up',
};

function normalizeBrokenWords(s: string): string {
  let out = s;
  for (const [broken, correct] of Object.entries(BROKEN_WORD_CORRECTIONS)) {
    const re = new RegExp(`\\b${broken.replace(/\s/g, '\\s')}\\b`, 'gi');
    out = out.replace(re, correct);
  }
  return out;
}

function removeArtifacts(s: string): string {
  return s.split('\n').filter(l => {
    const hasIndd = /\.indd/i.test(l);
    const hasStamp = /\b\d{2}-[A-Za-z]{3}-\d{2}\b.*\b\d{1,2}:\d{2}:\d{2}\s*(AM|PM)\b/i.test(l);
    const hasPageNumbers = /^page\s+\d+$/i.test(l);
    const hasHeaders = /^(chapter|section|lesson)\s+\d+$/i.test(l);
    const hasRandomChars = /^[^\w\s]{5,}$/i.test(l); // Random symbols
    const hasPlaceholders = /\[.*placeholder.*\]|\{.*\}|<.*>/i.test(l);
    const isEmptyOrWhitespace = /^\s*$/.test(l);
    const hasFileReferences = /\.(jpg|png|pdf|doc|txt)$/i.test(l);
    
    return !(hasIndd || hasStamp || hasPageNumbers || hasHeaders || hasRandomChars || hasPlaceholders || isEmptyOrWhitespace || hasFileReferences);
  }).join('\n');
}

function removeIsolatedTokens(s: string): string {
  const lines = s.split(/\n+/).map(l => l.trim());
  const merged = lines.filter(l => l.split(" ").length > 2).join(" ");
  return merged;
}

function removeDuplicateWords(s: string): string {
  let out = s;
  let prev = "";
  const regex = /\b(\w+)\s+\1\b/gi;
  while (out !== prev) {
    prev = out;
    out = out.replace(regex, "$1");
  }
  return out;
}

function removeEducationalNoise(s: string): string {
  // Remove common educational document artifacts
  const noisePatterns = [
    /\b(ncert|cbse|chapter|lesson|exercise|question|answer)\s*(\d+\s*[:.]?\s*)+/gi,
    /\b(fig|figure|table|diagram)\s*\d+[:.\s]*/gi,
    /\b(page|pg)\s*\d+/gi,
    /\b(example|ex)\s*\d+[:.\s]*/gi,
    /\b(note|important|remember)\s*[:.]\s*/gi,
    /\b(www\.|http|https)\S+/gi, // URLs
    /^\s*[-*•]\s*$/gm, // Empty bullet points
  ];
  
  let cleaned = s;
  noisePatterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '');
  });
  
  return cleaned;
}

function ensureEducationalFlow(s: string): string {
  // Ensure proper educational flow and remove abrupt transitions
  const sentences = s.split(/(?<=[.!?])\s+/).filter(Boolean);
  const educationalSentences: string[] = [];
  
  sentences.forEach(sentence => {
    const trimmed = sentence.trim();
    
    // Skip sentences that are too short or don't add educational value
    if (trimmed.length < 10) return;
    
    // Skip sentences that are just references or citations
    if (/^\d+\.$/.test(trimmed) || /^\(\d+\)/.test(trimmed)) return;
    
    // Skip sentences that are just single words or random characters
    if (/^\w+$/.test(trimmed) && trimmed.length < 5) return;
    
    educationalSentences.push(trimmed);
  });
  
  return educationalSentences.join(' ');
}

function ensureSentencePunctuation(s: string): string {
  const tokens = s.split(/\s+/);
  const sentences: string[] = [];
  let current: string[] = [];
  tokens.forEach((t) => {
    current.push(t);
    const joined = current.join(" ");
    const hasEnd = /[.!?]\s*$/.test(joined);
    const length = current.length >= 14;
    if (hasEnd || length) {
      let text = joined.replace(/\s*([.!?])\s*$/g, "$1");
      if (!/[.!?]$/.test(text)) text = text + ".";
      sentences.push(text);
      current = [];
    }
  });
  if (current.length) {
    let text = current.join(" ");
    if (!/[.!?]$/.test(text)) text = text + ".";
    sentences.push(text);
  }
  return sentences.join(" ");
}

function paragraphize(s: string): string {
  const sentences = s.split(/(?<=[.!?])\s+/).filter(Boolean);
  const paragraphs: string[] = [];
  let currentWords = 0;
  let currentPara = [];
  
  for (const sentence of sentences) {
    const wordCount = sentence.split(/\s+/).length;
    currentPara.push(sentence);
    currentWords += wordCount;
    
    // Chunk size: 300-500 words per paragraph
    if (currentWords >= 300) {
      paragraphs.push(currentPara.join(" "));
      currentPara = [];
      currentWords = 0;
    }
  }
  
  if (currentPara.length > 0) {
    paragraphs.push(currentPara.join(" "));
  }
  
  return paragraphs.join("\n\n");
}

export function cleanText(input: string): string {
  let s = normalizeWhitespace(input);
  s = normalizeBrokenWords(s);
  s = removeArtifacts(s);
  s = removeEducationalNoise(s);
  
  // Remove duplicate lines globally
  const lines = s.split("\n").map(l => l.trim()).filter(Boolean);
  const seen = new Set<string>();
  const uniqueLines = lines.filter(l => {
    const norm = l.toLowerCase();
    if (seen.has(norm)) return false;
    seen.add(norm);
    return true;
  });
  s = uniqueLines.join("\n");
  
  s = removeIsolatedTokens(s);
  s = removeDuplicateWords(s);
  s = ensureEducationalFlow(s);
  s = ensureSentencePunctuation(s);
  s = paragraphize(s);
  return s;
}

// Enhanced cleaning for lesson content specifically
export function cleanLessonContent(input: string): string {
  let s = cleanText(input);
  
  // Additional lesson-specific cleaning
  s = s.replace(/\b(lesson|chapter)\s*\d+[:.\s]*/gi, ''); // Remove lesson numbers
  s = s.replace(/\b(figure|fig|table)\s*\d+[:.\s]*/gi, ''); // Remove figure references
  s = s.replace(/\b(page|pg)\s*\d+/gi, ''); // Remove page references
  s = s.replace(/\[see\s+figure\s+\d+\]/gi, ''); // Remove figure references
  s = s.replace(/\(refer\s+to\s+figure\s+\d+\)/gi, ''); // Remove figure references
  
  // Ensure educational coherence
  const sentences = s.split(/(?<=[.!?])\s+/).filter(Boolean);
  const coherentSentences = sentences.filter(sentence => {
    const trimmed = sentence.trim();
    
    // Keep sentences that have educational value
    if (trimmed.length < 15) return false; // Too short for educational content
    
    // Remove sentences that are just references
    if (/^\d+\.$/.test(trimmed) || /^\(\d+\)/.test(trimmed)) return false;
    
    // Remove sentences that are just labels
    if (/^(introduction|conclusion|summary|example|note)\s*[:.]$/i.test(trimmed)) return false;
    
    return true;
  });
  
  return coherentSentences.join(' ');
}
