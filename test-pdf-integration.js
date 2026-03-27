const PDFManager = require('./backend/pdfManager');
const retriever = require('./backend/retriever');

async function testPDFIntegration() {
  console.log('Testing PDF Integration System...');

  // Test PDF Manager
  const pdfManager = new PDFManager();
  console.log('PDF Manager initialized');

  // Test building index
  console.log('Building PDF index...');
  const index = pdfManager.buildIndex();
  console.log('PDF index built:', JSON.stringify(index, null, 2));

  // Test retriever functions
  console.log('\nTesting retriever functions...');
  const classes = retriever.getAvailableClasses();
  console.log('Available classes:', classes);

  if (classes.length > 0) {
    const firstClass = classes[0].class;
    const subjects = retriever.getSubjects(firstClass);
    console.log(`Subjects for class ${firstClass}:`, subjects);

    if (subjects.length > 0) {
      const firstSubject = subjects[0];
      const chapters = retriever.getChapters(firstClass, firstSubject);
      console.log(`Chapters for ${firstSubject} in class ${firstClass}:`, chapters);

      if (chapters.length > 0) {
        const firstChapter = chapters[0].chapter;
        console.log(`\nGetting content for chapter ${firstChapter}...`);
        const content = await retriever.getChapterContent(
          `class${firstClass} ${firstSubject} chapter${firstChapter}`
        );
        console.log('Content retrieved:', content.substring(0, 500) + '...');
      }
    }
  }

  console.log('\nPDF Integration Test Complete!');
}

testPDFIntegration().catch(console.error);