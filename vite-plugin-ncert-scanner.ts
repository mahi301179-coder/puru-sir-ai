import fs from 'fs';
import path from 'path';

export default function ncertScannerPlugin() {
  const ncertDir = path.resolve(__dirname, 'public/ncert');
  const outputFilePath = path.resolve(__dirname, 'src/data/ncertIndex.json');

  const scanDirectory = () => {
    if (!fs.existsSync(ncertDir)) return;

    const index: any = {};
    const classes = fs.readdirSync(ncertDir).filter(f => fs.statSync(path.join(ncertDir, f)).isDirectory());

    for (const c of classes) {
      index[c] = {};
      const classPath = path.join(ncertDir, c);
      const subjects = fs.readdirSync(classPath).filter(f => fs.statSync(path.join(classPath, f)).isDirectory());

      for (const s of subjects) {
        const subjectPath = path.join(classPath, s);
        const chapters = fs.readdirSync(subjectPath)
          .filter(f => f.endsWith('.txt'))
          .map(f => f.replace('.txt', '')); // Remove the .txt extension for clean display
        
        if (chapters.length > 0) {
           index[c][s] = chapters;
        }
      }
    }

    // Ensure the data directory exists
    const dataDir = path.dirname(outputFilePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    fs.writeFileSync(outputFilePath, JSON.stringify(index, null, 2));
    console.log('NCERT Chapter Index Generated!');
  };

  return {
    name: 'ncert-scanner',
    buildStart() {
      // Run once when build starts (dev or build mode)
      scanDirectory();
    },
    handleHotUpdate({ file }: { file: string }) {
      // Hot reload the index if a txt file changes in the ncert directory
      if (file.includes(path.join('public', 'ncert')) && file.endsWith('.txt')) {
        scanDirectory();
      }
    }
  };
}
