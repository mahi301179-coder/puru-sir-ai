/**
 * STRICT NCERT DATA CLEANING ENGINE
 * Removes all non-NCERT content, page numbers, and formatting
 */

function cleanNCERT(text) {
  if (!text) return '';
  
  return text
    // Remove page numbers (any standalone numbers 1-4 digits)
    .replace(/\b\d{1,4}\b/g, ' ')
    // Remove chapter headers
    .replace(/Chapter[_-\s]*\d+/gi, '')
    // Remove common non-content patterns
    .replace(/Reprint\s*\d+.*|Revised\s*Edition.*|Price.*|ISBN.*/gi, '')
    .replace(/Understanding.*|Let's Practice.*|Watch & Learn.*|Activity.*/gi, '')
    .replace(/Question\s*\d+.*|Exercise\s*\d+.*|Practice\s*Set.*/gi, '')
    // Remove table formatting
    .replace(/\|/g, ' ')
    // Clean up whitespace
    .replace(/\n\s*\n/g, '\n')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidContent(text) {
  if (!text || text.length < 200) return false;
  
  // Reject if contains any of these patterns
  const rejectPatterns = [
    /Reprint/i,
    /Practice/i,
    /Question/i,
    /Activity/i,
    /Exercise/i,
    /Worksheet/i,
    /Homework/i
  ];
  
  return !rejectPatterns.some(pattern => pattern.test(text));
}

function extractChapterName(filename) {
  return filename
    .replace(/\.txt$/i, '')
    .replace(/[_-]/g, ' ')
    .replace(/\d+$/, '')
    .trim();
}

module.exports = { cleanNCERT, isValidContent, extractChapterName };