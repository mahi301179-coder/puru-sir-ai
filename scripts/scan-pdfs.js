/**
 * Scan all PDFs in your NCERT folders
 * Run: node scripts/scan-pdfs.js
 */

const PDFManager = require('../backend/pdfManager');

async function scanAllPDFs() {
  console.log('📚 Scanning NCERT PDFs (Classes 6-12)\n');

  const pdfManager = new PDFManager();

  // Build complete index
  const index = pdfManager.buildIndex();

  console.log('📊 SCAN RESULTS:\n');

  let totalPDFs = 0;

  for (let classNum = 6; classNum <= 12; classNum++) {
    const className = classNum.toString();

    if (index[className]) {
      console.log(`\n📖 Class ${className}:`);

      Object.keys(index[className]).forEach(subject => {
        const chapters = index[className][subject];
        console.log(`   📁 ${subject}: ${chapters.length} chapters`);
        totalPDFs += chapters.length;

        // Show first 3 chapters
        chapters.slice(0, 3).forEach(ch => {
          console.log(`      • Chapter ${ch.chapter}: ${ch.title || 'Untitled'}`);
        });

        if (chapters.length > 3) {
          console.log(`      • ... and ${chapters.length - 3} more`);
        }
      });
    }
  }

  console.log(`\n✅ Total PDFs found: ${totalPDFs}`);
  console.log('\n📁 PDFs are now indexed and ready to use!');
  console.log('   Your website will automatically use these PDFs.');
}

scanAllPDFs().catch(console.error);