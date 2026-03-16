/**
 * buildVectorDatabase.js
 * COMPLETE LOCAL NCERT VECTOR DATABASE SYSTEM
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pipeline, env } from '@xenova/transformers';

// Performance optimizations
env.allowRemoteModels = true;
env.useBrowserCache = false;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const ncertDir = path.join(rootDir, 'public', 'ncert');
const vectorDbDir = path.join(rootDir, 'vector_db');

const BATCH_SIZE = 32; // Balanced for consistency

async function buildVectorDatabase() {
    console.log('Scanning NCERT files...');

    if (!fs.existsSync(ncertDir)) {
        console.error(`NCERT directory not found at ${ncertDir}`);
        process.exit(1);
    }

    if (!fs.existsSync(vectorDbDir)) {
        fs.mkdirSync(vectorDbDir, { recursive: true });
    }

    console.log('Loading embedding model: all-MiniLM-L6-v2...');
    const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

    const docs = [];
    const classes = fs.readdirSync(ncertDir).filter(f => fs.statSync(path.join(ncertDir, f)).isDirectory());
    console.log(`Found classes: ${classes.join(', ')}`);

    for (const className of classes) {
        const classPath = path.join(ncertDir, className);
        const subjects = fs.readdirSync(classPath).filter(f => fs.statSync(path.join(classPath, f)).isDirectory());
        console.log(`  Processing ${className}: ${subjects.length} subjects found.`);
        
        for (const subject of subjects) {
            const subjectPath = path.join(classPath, subject);
            const chapters = fs.readdirSync(subjectPath).filter(f => f.endsWith('.txt'));
            
            for (const chapter of chapters) {
                try {
                    const chapterPath = path.join(subjectPath, chapter);
                    let rawText = fs.readFileSync(chapterPath, 'utf-8');
                    rawText = rawText.replace(/\r\n/g, '\n');
                    // Strip artifact lines like "Unit 2.indd 47 06-Mar-25 2:50:39 PM"
                    rawText = rawText.split('\n').filter(l => {
                        const hasIndd = /\.indd/i.test(l);
                        const hasStamp = /\b\d{2}-[A-Za-z]{3}-\d{2}\b.*\b\d{1,2}:\d{2}:\d{2}\s*(AM|PM)\b/i.test(l);
                        return !(hasIndd || hasStamp);
                    }).join('\n');
                    rawText = rawText.replace(/\s+/g, ' ').trim();
                    
                    if (!rawText || rawText.length < 50) continue;

                    const words = rawText.split(' ');
                    let chunkId = 0;
                    
                    for (let i = 0; i < words.length; i += 400) {
                        const chunkWords = words.slice(i, i + 600);
                        if (chunkWords.length < 50) continue;
                        
                        docs.push({
                            class: className.replace('class', ''),
                            subject: subject.toLowerCase(),
                            chapter: chapter.replace('.txt', ''),
                            chunk_id: `chunk_${chunkId++}`,
                            text: chunkWords.join(' ')
                        });
                    }
                } catch (e) {
                    console.error(`Error processing ${chapter}:`, e.message);
                }
            }
        }
    }

    console.log(`Total Chunks Generated: ${docs.length}`);
    console.log('Generating embeddings...');

    const allRecords = [];

    for (let i = 0; i < docs.length; i += BATCH_SIZE) {
        const batch = docs.slice(i, i + BATCH_SIZE);
        const progress = Math.min(i + BATCH_SIZE, docs.length);
        process.stdout.write(`\rProgress: ${Math.round((progress/docs.length)*100)}% (${progress}/${docs.length})`);

        try {
            const outputs = await embedder(batch.map(d => d.text), { pooling: 'mean', normalize: true });
            
            for (let j = 0; j < batch.length; j++) {
                const vector = Array.from(outputs[j].data);
                allRecords.push({
                    embedding: vector,
                    ...batch[j]
                });
            }
        } catch (err) {
            console.error(`\nBatch starting at ${i} failed:`, err.message);
        }
    }

    console.log('\nSaving vectors...');
    
    // Split into vectors.json and metadata.json as requested
    const vectorsOnly = allRecords.map(r => r.embedding);
    const metadataOnly = allRecords.map(({ embedding, ...rest }) => rest);

    fs.writeFileSync(path.join(vectorDbDir, 'vectors.json'), JSON.stringify(vectorsOnly));
    fs.writeFileSync(path.join(vectorDbDir, 'metadata.json'), JSON.stringify(metadataOnly, null, 2));

    console.log(`✅ Local Vector Database Built! Saved to ${vectorDbDir}`);
}

// Safe process handling wrapper
function safeKill(pid) {
    try {
        if (pid) process.kill(pid);
    } catch (error) {
        console.log("Process already stopped or not found");
    }
}

buildVectorDatabase().catch(err => {
    console.error('\nFatal error during build:', err);
    process.exit(1);
});
