/**
 * PDF Manager for NCERT Classes 6-12
 * Integrates PDF reading with your existing system
 */

import fs from ('fs');
import path from ('path');
import pdf from ('pdf-parse');

class PDFManager {
  constructor() {
    // Use your existing NCERT folder structure
    this.basePath = path.join(__dirname, '../public/ncert');
    this.cachePath = path.join(__dirname, '../lesson_cache');
    
    // Create cache directory if it doesn't exist
    if (!fs.existsSync(this.cachePath)) {
      fs.mkdirSync(this.cachePath, { recursive: true });
    }
  }

  /**
   * Extract text from PDF file
   */
  async extractTextFromPDF(pdfPath) {
    try {
      const dataBuffer = fs.readFileSync(pdfPath);
      const data = await pdfParse(dataBuffer);
      return this.cleanPDFText(data.text);
    } catch (error) {
      console.error(`Error extracting PDF: ${pdfPath}`, error);
      return '';
    }
  }

  /**
   * Clean PDF text (removes page numbers, headers, etc.)
   */
  cleanPDFText(text) {
    return text
      // Remove page numbers
      .replace(/\n\s*\d+\s*\n/g, '\n')
      .replace(/Page \d+ of \d+/gi, '')
      // Remove headers/footers
      .replace(/^.*?(NCERT|Class|Chapter|Page).*?$/gim, '')
      // Remove multiple newlines
      .replace(/\n{3,}/g, '\n\n')
      // Remove extra spaces
      .replace(/[ \t]+/g, ' ')
      .trim();
  }

  /**
   * Extract chapter info from filename
   */
  extractChapterInfo(filename) {
    const patterns = [
      /(?:chapter|ch|unit|lesson)[\s_-]*(\d+)[\s_-]*(.*?)\.pdf/i,
      /(\d+)[\s_-]*(.*?)\.pdf/i
    ];

    for (const pattern of patterns) {
      const match = filename.match(pattern);
      if (match) {
        return {
          number: parseInt(match[1]),
          title: match[2] ? match[2].replace(/[_-]/g, ' ').trim() : `Chapter ${match[1]}`
        };
      }
    }

    return {
      number: 0,
      title: filename.replace('.pdf', '').replace(/[_-]/g, ' ')
    };
  }

  /**
   * Scan for PDFs in class folders
   */
  scanClassPDFs(className) {
    const classPath = path.join(this.basePath, `class${className}`);
    const pdfs = [];

    if (!fs.existsSync(classPath)) {
      return pdfs;
    }

    // Get all subject folders
    const subjects = fs.readdirSync(classPath)
      .filter(item => {
        const itemPath = path.join(classPath, item);
        return fs.statSync(itemPath).isDirectory();
      });

    subjects.forEach(subject => {
      const subjectPath = path.join(classPath, subject);
      const files = fs.readdirSync(subjectPath)
        .filter(file => file.toLowerCase().endsWith('.pdf'));

      files.forEach(file => {
        const chapterInfo = this.extractChapterInfo(file);
        pdfs.push({
          class: className,
          subject: subject,
          file: file,
          path: path.join(subjectPath, file),
          chapter: chapterInfo.number,
          title: chapterInfo.title,
          size: fs.statSync(path.join(subjectPath, file)).size
        });
      });
    });

    return pdfs.sort((a, b) => a.chapter - b.chapter);
  }

  /**
   * Get chapter content from PDF (with caching)
   */
  async getChapterContent(className, subject, chapterNumber) {
    try {
      // Check cache first
      const cacheFile = path.join(this.cachePath, `class${className}_${subject}_ch${chapterNumber}.json`);
      
      if (fs.existsSync(cacheFile)) {
        const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
        return cached.text;
      }

      // Find the PDF
      const classPath = path.join(this.basePath, `class${className}`, subject);
      if (!fs.existsSync(classPath)) {
        return null;
      }

      const files = fs.readdirSync(classPath)
        .filter(file => file.toLowerCase().endsWith('.pdf'));

      let targetFile = null;
      for (const file of files) {
        const info = this.extractChapterInfo(file);
        if (info.number === chapterNumber) {
          targetFile = file;
          break;
        }
      }

      if (!targetFile) {
        return null;
      }

      // Extract text from PDF
      const pdfPath = path.join(classPath, targetFile);
      const text = await this.extractTextFromPDF(pdfPath);

      // Cache the result
      fs.writeFileSync(cacheFile, JSON.stringify({
        text: text,
        chapter: chapterNumber,
        subject: subject,
        class: className,
        extracted: new Date().toISOString()
      }));

      return text;

    } catch (error) {
      console.error('Error getting chapter content:', error);
      return null;
    }
  }

  /**
   * Build complete index of all PDFs
   */
  buildIndex() {
    const index = {};
    
    for (let classNum = 6; classNum <= 12; classNum++) {
      const className = classNum.toString();
      const pdfs = this.scanClassPDFs(className);
      
      if (pdfs.length > 0) {
        index[className] = {};
        
        pdfs.forEach(pdf => {
          if (!index[className][pdf.subject]) {
            index[className][pdf.subject] = [];
          }
          
          index[className][pdf.subject].push({
            chapter: pdf.chapter,
            title: pdf.title,
            file: pdf.file
          });
        });
      }
    }
    
    // Save index
    const indexPath = path.join(this.cachePath, 'pdf-index.json');
    fs.writeFileSync(indexPath, JSON.stringify(index, null, 2));
    
    return index;
  }
}

export default PDFManager;