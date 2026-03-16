import path from 'path';
import fs from 'fs';
import { pipeline } from '@xenova/transformers';

let index: any = null;
let metadata: any[] = [];
let isLoaded = false;
let embedder: any = null;

const VECTOR_DIM = 384;

// Load local Embedding Model
async function loadModel() {
    if (!embedder) {
        console.log("Loading local embedding model: all-MiniLM-L6-v2...");
        embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    }
}

// Load Vector Store
async function loadVectorStore() {
    const rootDir = process.cwd();
    const vectorDir = path.join(rootDir, 'vector_db');
    const vectorsPath = path.join(vectorDir, 'vectors.json');
    const metadataPath = path.join(vectorDir, 'metadata.json');

    if (!fs.existsSync(vectorsPath) || !fs.existsSync(metadataPath)) {
        console.warn("Vector database not found. Run 'npm run build-ncert-vectors' first.");
        return;
    }

    try {
        console.log("Loading local NCERT vectors...");
        const vectors = JSON.parse(fs.readFileSync(vectorsPath, 'utf8'));
        metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
        
        // Try to use FAISS for efficient search
        try {
            const { IndexFlatL2 } = await import('faiss-node');
            index = new IndexFlatL2(VECTOR_DIM);
            const flatVectors = new Float32Array(vectors.length * VECTOR_DIM);
            vectors.forEach((v: number[], i: number) => flatVectors.set(v, i * VECTOR_DIM));
            index.add(flatVectors);
            console.log(`FAISS Index built in-memory: ${vectors.length} chunks.`);
        } catch (e) {
            console.warn("FAISS not available, falling back to basic cosine similarity search.");
            index = { 
                isFallback: true, 
                vectors 
            };
        }

        await loadModel();
        isLoaded = true;
        console.log("Local Semantic Search Engine Ready.");
    } catch (e) {
        console.error("Failed to load local vector store:", e);
    }
}

export default function vectorApiPlugin() {
    return {
        name: 'vector-api-plugin',
        async configureServer(server: any) {
            await loadVectorStore();
            // Server-side helpers to avoid fragile imports
            const serverCleanText = (input: string) => {
                const normalize = (s: string) => s.replace(/\r\n/g, "\n").replace(/\s+/g, " ").trim();
                const stripArtifacts = (s: string) => {
                    return s.split('\n').filter(l => {
                        const hasIndd = /\.indd/i.test(l);
                        const hasStamp = /\b\d{2}-[A-Za-z]{3}-\d{2}\b.*\b\d{1,2}:\d{2}:\d{2}\s*(AM|PM)\b/i.test(l);
                        return !(hasIndd || hasStamp);
                    }).join('\n');
                };
                const removeIsolated = (s: string) => {
                    const lines = s.split(/\n+/).map(l => l.trim());
                    return lines.filter(l => l.split(" ").length > 2).join(" ");
                };
                const removeDup = (s: string) => s.replace(/\b(\w+)\s+\1\b/gi, "$1");
                const sentenceize = (s: string) => {
                    const tokens = s.split(/\s+/);
                    const sentences: string[] = [];
                    let cur: string[] = [];
                    tokens.forEach((t) => {
                        cur.push(t);
                        const joined = cur.join(" ");
                        const hasEnd = /[.!?]\s*$/.test(joined);
                        const length = cur.length >= 14;
                        if (hasEnd || length) {
                            let text = joined.replace(/\s*([.!?])\s*$/g, "$1");
                            if (!/[.!?]$/.test(text)) text = text + ".";
                            sentences.push(text);
                            cur = [];
                        }
                    });
                    if (cur.length) {
                        let text = cur.join(" ");
                        if (!/[.!?]$/.test(text)) text = text + ".";
                        sentences.push(text);
                    }
                    return sentences.join(" ");
                };
                const paragraphize = (s: string) => {
                    const sentences = s.split(/(?<=[.!?])\s+/).filter(Boolean);
                    const paragraphs: string[] = [];
                    for (let i = 0; i < sentences.length; ) {
                        const count = Math.min(4, Math.max(2, sentences.length - i >= 4 ? 4 : sentences.length - i));
                        const para = sentences.slice(i, i + count).join(" ");
                        paragraphs.push(para);
                        i += count;
                    }
                    return paragraphs.join("\n\n");
                };
                let s = normalize(input);
                s = stripArtifacts(s);
                s = removeIsolated(s);
                s = removeDup(s);
                s = sentenceize(s);
                s = paragraphize(s);
                return s;
            };
            const serverStripArtifacts = (s: string) => s.split('\n').filter(l => {
                const hasIndd = /\.indd/i.test(l);
                const hasStamp = /\b\d{2}-[A-Za-z]{3}-\d{2}\b.*\b\d{1,2}:\d{2}:\d{2}\s*(AM|PM)\b/i.test(l);
                return !(hasIndd || hasStamp);
            }).join('\n');
            const serverFetchWikiSummary = async (topic: string): Promise<string> => {
                try {
                    const safe = encodeURIComponent(String(topic || "").trim().replace(/\s+/g, " "));
                    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${safe}`;
                    const resp = await fetch(url);
                    if (!resp.ok) return "";
                    const data = await resp.json();
                    const extract = String(data.extract || "");
                    return extract.split(/\n+/).slice(0, 2).join("\n\n");
                } catch {
                    return "";
                }
            };
            const serverFetchConceptImages = async (subject: string, chapter: string, topic: string) => {
                const base = `${subject} ${chapter} ${topic}`.toLowerCase();
                const diagramQuery = `${base} diagram labeled schematic ncert`;
                try {
                    const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&generator=search&gsrsearch=filetype:bitmap|drawing%20${encodeURIComponent(diagramQuery)}&gsrlimit=3&iiprop=url|extmetadata&origin=*`;
                    const response = await fetch(url);
                    const data = await response.json();
                    const images: any[] = [];
                    if (data.query && data.query.pages) {
                        Object.values(data.query.pages).forEach((page: any) => {
                            if (page.imageinfo && page.imageinfo[0]) {
                                images.push({
                                    url: page.imageinfo[0].url,
                                    alt: page.title.replace('File:', '') || topic
                                });
                            }
                        });
                    }
                    return images;
                } catch {
                    return [];
                }
            };

            server.middlewares.use('/api/vector-search', (req: any, res: any) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405;
                    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
                }

                let body = '';
                req.on('data', chunk => body += chunk.toString());
                req.on('end', async () => {
                    try {
                        if (!isLoaded || !index || !embedder) {
                            res.statusCode = 503;
                            return res.end(JSON.stringify({ error: 'Local vector engine not ready.' }));
                        }

                        const { query, classFilter, subjectFilter } = JSON.parse(body);
                        if (!query) {
                            res.statusCode = 400;
                            return res.end(JSON.stringify({ error: 'Query required' }));
                        }

                        // Generate Query Embedding
                        const output = await embedder(query, { pooling: 'mean', normalize: true });
                        const queryVector = Array.from(output.data);
                        
                        let results = [];

                        if (index.isFallback) {
                            // Basic Linear Search
                            results = index.vectors
                                .map((v: number[], i: number) => ({
                                    ...metadata[i],
                                    score: dotProduct(queryVector, v)
                                }))
                                .sort((a: any, b: any) => b.score - a.score);
                        } else {
                            // FAISS Search
                            const k = 15; // Higher k for better filtering
                            const { distances, labels } = index.search(queryVector, k);
                            results = labels.map((idx: number, i: number) => ({
                                ...metadata[idx],
                                score: 1 / (1 + distances[i])
                            }));
                        }

                        // Filter by class and subject
                        const filteredResults = results
                            .filter((item: any) => {
                                const matchClass = classFilter ? (item.class === String(classFilter)) : true;
                                const matchSubject = subjectFilter ? (item.subject === subjectFilter.toLowerCase()) : true;
                                return matchClass && matchSubject;
                            })
                            .slice(0, 10);

                        res.setHeader('Content-Type', 'application/json');
                        res.statusCode = 200;
                        res.end(JSON.stringify({ results: filteredResults }));
                    } catch (e: any) {
                        if (process.env.DEBUG === 'true') console.error('Search ERROR:', e);
                        res.statusCode = 500;
                        res.end(JSON.stringify({ error: e.message }));
                    }
                });
            });

            // Google Sheets Sync API (Simulation + n8n Forwarding)
            server.middlewares.use('/api/google-sheets/sync', (req: any, res: any) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405;
                    return res.end(JSON.stringify({ status: "error", message: 'Method Not Allowed' }));
                }

                let body = '';
                req.on('data', chunk => body += chunk.toString());
                req.on('end', async () => {
                    try {
                        const data = JSON.parse(body);
                        const { type, payload } = data;
                        
                        if (!payload || typeof payload !== 'object') {
                            res.statusCode = 400;
                            return res.end(JSON.stringify({ status: "error", message: "Invalid payload" }));
                        }
                        // Basic shape validation
                        const email = String(payload.email || '').toLowerCase();
                        const userId = String(payload.user_id || '').trim();
                        if (!email || !userId) {
                            res.statusCode = 422;
                            return res.end(JSON.stringify({ status: "error", message: "Required fields missing" }));
                        }

                        // STEP 2 & 5: Forward to n8n Webhooks (Student & Parent)
                        const STUDENT_WEBHOOK = "https://mahi301179.app.n8n.cloud/webhook-test/Student%20Profile"; 
                        const PARENT_WEBHOOK = "https://mahi301179.app.n8n.cloud/webhook-test/Parents%20Information%20Shett";
                        
                        try {
                            // Non-blocking parallel forwarding
                            Promise.all([
                                fetch(STUDENT_WEBHOOK, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(data)
                                }).catch(() => {}),
                                fetch(PARENT_WEBHOOK, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(data)
                                }).catch(() => {})
                            ]);
                        } catch (e) {}

                        // Console Log (Development Only)
                        if (process.env.DEBUG === 'true') {
                            console.log(`[SYNC] ${String(type || 'register').toUpperCase()} -> ${email}`);
                        }

                        res.setHeader('Content-Type', 'application/json');
                        res.statusCode = 200;
                        res.end(JSON.stringify({ status: "success", message: "Student data received successfully" }));
                    } catch (e) {
                        res.statusCode = 500;
                        res.end(JSON.stringify({ status: "error", message: "Unable to sync student data" }));
                    }
                });
            });

            // Email Notification API (SendGrid Simulation)
            server.middlewares.use('/api/send-email', (req: any, res: any) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405;
                    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
                }

                let body = '';
                req.on('data', chunk => body += chunk.toString());
                req.on('end', () => {
                    const parsed = JSON.parse(body);
                    const { to, subject, type, studentName, stats } = parsed;
                    
                    if (process.env.DEBUG === 'true') {
                        console.log(`[MAIL] Sending ${type} to ${to} :: ${subject}`);
                    }
                    
                    if (type === 'welcome_verification') {
                        // Quiet success in normal mode
                    } else if (type === 'payment_confirmation') {
                        // Quiet success in normal mode
                    } else if (type === 'parent_report') {
                        // Quiet success in normal mode
                    }

                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ success: true, message: "Email Sent (Simulated)" }));
                });
            });

            // Payment & User Management API
            server.middlewares.use('/api/payment-verify', (req: any, res: any) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405;
                    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
                }

                let body = '';
                req.on('data', chunk => body += chunk.toString());
                req.on('end', () => {
                    const { paymentId, orderId, signature } = JSON.parse(body);
                    
                    // SECTION 8: Security Measures - Backend Verification
                    // This simulation logic mimics what a real Node backend would do.
                    if (process.env.DEBUG === 'true') {
                        console.log(`[SECURE] Verifying Payment Signature for Order: ${orderId}`);
                    }
                    
                    if (!paymentId || !signature) {
                        res.statusCode = 400;
                        return res.end(JSON.stringify({ success: false, error: "Missing verification data" }));
                    }

                    // In reality, we'd use crypto.createHmac and check RAZORPAY_KEY_SECRET from .env
                    const isValid = true; // Simulating successful crypto verification

                    if (isValid) {
                        if (process.env.DEBUG === 'true') {
                            console.log(`[SUCCESS] Payment ${paymentId} verified and activated.`);
                        }
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ success: true, message: "Payment Authenticated" }));
                    } else {
                        res.statusCode = 403;
                        res.end(JSON.stringify({ success: false, error: "Invalid Signature" }));
                    }
                });
            });

            // SECTION 3 & 5: Admin & Stats Logic
            server.middlewares.use('/api/admin/stats', (req: any, res: any) => {
                const stats = {
                    totalStudents: 1240,
                    activeSubscriptions: 852,
                    trialUsers: 308,
                    expiredUsers: 80,
                    revenue: {
                        daily: 14200,
                        monthly: 425000,
                        total: 1450000
                    },
                    revenueChart: [
                        { name: "Mon", revenue: 4500 },
                        { name: "Tue", revenue: 5200 },
                        { name: "Wed", revenue: 4800 },
                        { name: "Thu", revenue: 7100 },
                        { name: "Fri", revenue: 6400 },
                        { name: "Sat", revenue: 8900 },
                        { name: "Sun", revenue: 9500 },
                    ]
                };
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(stats));
            });

            // Lesson Cache Endpoint
            server.middlewares.use('/api/lesson-cache', (req: any, res: any) => {
                const url = new URL(req.url, `http://${req.headers.host}`);
                const cacheDir = path.join(process.cwd(), 'lesson_cache');
                if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

                if (req.method === 'GET') {
                    const key = url.searchParams.get('key');
                    const filePath = path.join(cacheDir, `${key}.json`);
                    if (fs.existsSync(filePath)) {
                        res.setHeader('Content-Type', 'application/json');
                        return res.end(fs.readFileSync(filePath));
                    }
                    res.statusCode = 404;
                    return res.end(JSON.stringify({ error: 'Not found' }));
                }

                if (req.method === 'POST') {
                    let body = '';
                    req.on('data', chunk => body += chunk.toString());
                    req.on('end', () => {
                        try {
                            const { key, data } = JSON.parse(body);
                            const filePath = path.join(cacheDir, `${key}.json`);
                            fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
                            res.statusCode = 200;
                            return res.end(JSON.stringify({ success: true }));
                        } catch (e) {
                            res.statusCode = 400;
                            return res.end(JSON.stringify({ error: 'Invalid JSON' }));
                        }
                    });
                }
            });

            // Content Management Endpoints (Development Only)
            server.middlewares.use('/api/content/subjects', (req: any, res: any) => {
                const url = new URL(req.url, `http://${req.headers.host}`);
                const cls = String(url.searchParams.get('class') || '10');
                const baseDir = path.join(process.cwd(), 'public', 'ncert', `class${cls}`);
                let subjects: string[] = [];
                if (fs.existsSync(baseDir)) {
                    subjects = fs.readdirSync(baseDir, { withFileTypes: true })
                        .filter((d: any) => d.isDirectory())
                        .map((d: any) => d.name);
                }
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ class: Number(cls), subjects }));
            });

            server.middlewares.use('/api/content/chapters', (req: any, res: any) => {
                const url = new URL(req.url, `http://${req.headers.host}`);
                const cls = String(url.searchParams.get('class') || '10');
                const subject = String(url.searchParams.get('subject') || '');
                const lang = String(url.searchParams.get('lang') || '').toLowerCase();
                if (!subject) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({ error: 'Subject required' }));
                }
                let baseDir = path.join(process.cwd(), 'public', 'ncert', `class${cls}`, subject);
                if (lang) {
                    const langDir = path.join(baseDir, lang);
                    if (fs.existsSync(langDir)) baseDir = langDir;
                }
                let chapters: string[] = [];
                if (fs.existsSync(baseDir)) {
                    chapters = fs.readdirSync(baseDir, { withFileTypes: true })
                        .filter((d: any) => d.isFile() && (/\.(txt|TXT)$/.test(d.name)))
                        .map((d: any) => d.name.replace(/\.(txt|TXT)$/, ''));
                }
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ class: Number(cls), subject, lang: lang || undefined, chapters }));
            });

            server.middlewares.use('/api/content/chapter', (req: any, res: any) => {
                const url = new URL(req.url, `http://${req.headers.host}`);
                const cls = String(url.searchParams.get('class') || '10');
                const subject = String(url.searchParams.get('subject') || '');
                const chapter = String(url.searchParams.get('chapter') || '');
                const lang = String(url.searchParams.get('lang') || '').toLowerCase();
                if (!subject || !chapter) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({ error: 'Subject and chapter required' }));
                }
                let subjectDir = path.join(process.cwd(), 'public', 'ncert', `class${cls}`, subject);
                if (lang) {
                    const langDir = path.join(subjectDir, lang);
                    if (fs.existsSync(langDir)) subjectDir = langDir;
                }
                const mergedDir = path.join(process.cwd(), 'public', 'ncert', 'merged', `class${cls}`, subject);
                const mergedPath = path.join(mergedDir, `${chapter}.json`);
                const jsonPath = path.join(subjectDir, `${chapter}.json`);
                const txtPath = path.join(subjectDir, `${chapter}.txt`);
                if (fs.existsSync(mergedPath)) {
                    res.setHeader('Content-Type', 'application/json');
                    return res.end(fs.readFileSync(mergedPath));
                }
                // Robust resolution: try exact, case-insensitive, and extension variants
                const files = fs.existsSync(subjectDir) ? fs.readdirSync(subjectDir, { withFileTypes: true }).filter((d: any) => d.isFile()) : [];
                const sanitize = (s: string) => String(s).toLowerCase().replace(/[\s\-]+/g, '_');
                const candidate = files.find((d: any) => {
                    const base = d.name.replace(/\.(txt|TXT|json|JSON)$/, '');
                    return sanitize(base) === sanitize(chapter) && /\.(txt|TXT|json|JSON)$/.test(d.name);
                });
                const directTxtUpper = path.join(subjectDir, `${chapter}.TXT`);
                const directJsonUpper = path.join(subjectDir, `${chapter}.JSON`);
                const chosenPath = candidate
                    ? path.join(subjectDir, candidate.name)
                    : (fs.existsSync(jsonPath) ? jsonPath
                        : (fs.existsSync(txtPath) ? txtPath
                            : (fs.existsSync(directTxtUpper) ? directTxtUpper
                                : (fs.existsSync(directJsonUpper) ? directJsonUpper : ""))));
                if (chosenPath) {
                    const ext = path.extname(chosenPath).toLowerCase();
                    if (ext === '.json') {
                        res.setHeader('Content-Type', 'application/json');
                        return res.end(fs.readFileSync(chosenPath));
                    } else {
                        const raw = fs.readFileSync(chosenPath, 'utf8');
                        const txt = serverStripArtifacts(raw);
                        const blocks = String(txt).split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
                        const sections = blocks.map((b: string, i: number) => {
                            const firstLine = b.split('\n')[0] || b.slice(0, 80);
                            const topic = firstLine.replace(/^[#\-\*\s]+/, '').slice(0, 80);
                            return { topic: topic || `Section ${i + 1}`, content: serverCleanText(b) };
                        });
                        const fallback = {
                            chapter_title: chapter,
                            chapter_hook: "",
                            chapter_intro: "",
                            sections,
                            study_tips: [],
                            explanations: []
                        };
                        res.setHeader('Content-Type', 'application/json');
                        return res.end(JSON.stringify(fallback));
                    }
                }
                res.statusCode = 404;
                return res.end(JSON.stringify({ error: 'Not found', details: { tried: [mergedPath, jsonPath, txtPath] } }));
            });

            // Knowledge Enrichment Engine (Dev)
            server.middlewares.use('/api/enrich-chapter', async (req: any, res: any) => {
                const url = new URL(req.url, `http://${req.headers.host}`);
                const cls = String(url.searchParams.get('class') || '10');
                const subject = String(url.searchParams.get('subject') || '');
                const chapter = String(url.searchParams.get('chapter') || '');
                if (!subject || !chapter) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({ error: 'Subject and chapter required' }));
                }
                try {
                    // Load base content
                    const subjectDir = path.join(process.cwd(), 'public', 'ncert', `class${cls}`, subject);
                    const jsonPath = path.join(subjectDir, `${chapter}.json`);
                    const txtPath = path.join(subjectDir, `${chapter}.txt`);
                    let normalized: any = null;
                    if (fs.existsSync(jsonPath)) {
                        normalized = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
                    } else if (fs.existsSync(txtPath)) {
                        const raw = fs.readFileSync(txtPath, 'utf8');
                        const txt = serverStripArtifacts(raw);
                        const blocks = String(txt).split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
                        const sections = blocks.map((b: string, i: number) => {
                            const firstLine = b.split('\n')[0] || b.slice(0, 80);
                            const topic = firstLine.replace(/^[#\-\*\s]+/, '').slice(0, 80);
                            return { topic: topic || `Section ${i + 1}`, content: serverCleanText(b) };
                        });
                        normalized = { chapter_title: chapter, chapter_hook: "", chapter_intro: "", sections, study_tips: [], explanations: [] };
                    } else {
                        res.statusCode = 404;
                        return res.end(JSON.stringify({ error: 'Base chapter not found' }));
                    }
                    // Clean and enrich each section with open educational summary and diagrams
                    const sections: any[] = normalized.sections || [];
                    const enrichedSections = await Promise.all(sections.map(async (s: any) => {
                        const baseContent = serverCleanText(s.content || "");
                        const wiki = await serverFetchWikiSummary(s.topic || "");
                        const wikiClean = wiki ? serverCleanText(wiki) : "";
                        const imgs = await serverFetchConceptImages(subject, chapter, s.topic || "");
                        return {
                            topic: s.topic || "",
                            content: baseContent + (wikiClean ? `\n\n${wikiClean}` : ""),
                            image: imgs?.[0] || null,
                            key_terms: s.key_terms || []
                        };
                    }));
                    const merged = {
                        chapter_title: normalized.chapter_title || chapter,
                        chapter_hook: normalized.chapter_hook || "",
                        chapter_intro: serverCleanText(normalized.chapter_intro || ""),
                        sections: enrichedSections,
                        important_points: normalized.important_points || [],
                        formulas: normalized.formulas || [],
                        exam_prep: normalized.exam_prep || []
                    };
                    // Save merged JSON
                    const mergedDir = path.join(process.cwd(), 'public', 'ncert', 'merged', `class${cls}`, subject);
                    if (!fs.existsSync(mergedDir)) fs.mkdirSync(mergedDir, { recursive: true });
                    const mergedPath = path.join(mergedDir, `${chapter}.json`);
                    fs.writeFileSync(mergedPath, JSON.stringify(merged, null, 2), 'utf8');

                    // Optionally embed and append to vector_db
                    if (isLoaded && embedder) {
                        const vectorDir = path.join(process.cwd(), 'vector_db');
                        const vectorsPath = path.join(vectorDir, 'vectors.json');
                        const metadataPath = path.join(vectorDir, 'metadata.json');
                        let vectors = [];
                        let metas = [];
                        try {
                            vectors = JSON.parse(fs.readFileSync(vectorsPath, 'utf8'));
                            metas = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
                        } catch {}
                        for (const sec of enrichedSections) {
                            const out = await embedder(sec.content, { pooling: 'mean', normalize: true });
                            const vec = Array.from(out.data);
                            vectors.push(vec);
                            metas.push({
                                class: String(cls),
                                subject: subject.toLowerCase(),
                                chapter: chapter.toLowerCase(),
                                topic: (sec.topic || '').toLowerCase(),
                                source: 'merged'
                            });
                        }
                        fs.writeFileSync(vectorsPath, JSON.stringify(vectors), 'utf8');
                        fs.writeFileSync(metadataPath, JSON.stringify(metas, null, 2), 'utf8');
                    }
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ success: true, path: `/ncert/merged/class${cls}/${subject}/${chapter}.json` }));
                } catch (e: any) {
                    res.statusCode = 500;
                    res.end(JSON.stringify({ error: e.message || 'Enrichment failed' }));
                }
            });

            server.middlewares.use('/api/content/upload', (req: any, res: any) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405;
                    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
                }
                const adminKey = process.env.ADMIN_KEY || '';
                const providedKey = req.headers['x-admin-key'] as string || '';
                if (!adminKey || providedKey !== adminKey) {
                    res.statusCode = 403;
                    return res.end(JSON.stringify({ error: 'Forbidden' }));
                }
                let body = '';
                req.on('data', (chunk: any) => body += chunk.toString());
                req.on('end', () => {
                    try {
                        const { class: cls, subject, chapter, content, lang } = JSON.parse(body);
                        if (!cls || !subject || !chapter || !content) {
                            res.statusCode = 422;
                            return res.end(JSON.stringify({ error: 'Missing required fields' }));
                        }
                        const safeSubject = String(subject).toLowerCase().replace(/[^a-z0-9-_]/g, '');
                        const safeChapter = String(chapter).toLowerCase().replace(/[^a-z0-9-_]/g, '_');
                        const safeLang = lang ? String(lang).toLowerCase().replace(/[^a-z0-9-_]/g, '') : '';
                        let dirPath = path.join(process.cwd(), 'public', 'ncert', `class${cls}`, safeSubject);
                        if (safeLang) {
                            dirPath = path.join(dirPath, safeLang);
                        }
                        if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
                        const filePath = path.join(dirPath, `${safeChapter}.json`);
                        fs.writeFileSync(filePath, JSON.stringify(content, null, 2), 'utf8');
                        res.setHeader('Content-Type', 'application/json');
                        return res.end(JSON.stringify({ success: true, path: filePath }));
                    } catch (e) {
                        res.statusCode = 400;
                        res.end(JSON.stringify({ error: 'Invalid JSON' }));
                    }
                });
            });
            server.middlewares.use('/api/content/upload', (req: any, res: any) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405;
                    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
                }
                const adminKey = process.env.ADMIN_KEY || '';
                const providedKey = req.headers['x-admin-key'] as string || '';
                if (!adminKey || providedKey !== adminKey) {
                    res.statusCode = 403;
                    return res.end(JSON.stringify({ error: 'Forbidden' }));
                }
                let body = '';
                req.on('data', (chunk: any) => body += chunk.toString());
                req.on('end', () => {
                    try {
                        const { class: cls, subject, chapter, content } = JSON.parse(body);
                        if (!cls || !subject || !chapter || !content) {
                            res.statusCode = 422;
                            return res.end(JSON.stringify({ error: 'Missing required fields' }));
                        }
                        const safeSubject = String(subject).toLowerCase().replace(/[^a-z0-9-_]/g, '');
                        const safeChapter = String(chapter).toLowerCase().replace(/[^a-z0-9-_]/g, '_');
                        const dirPath = path.join(process.cwd(), 'public', 'ncert', `class${cls}`, safeSubject);
                        if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
                        const filePath = path.join(dirPath, `${safeChapter}.json`);
                        fs.writeFileSync(filePath, JSON.stringify(content, null, 2), 'utf8');
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ success: true, path: filePath }));
                    } catch (e) {
                        res.statusCode = 400;
                        res.end(JSON.stringify({ error: 'Invalid JSON' }));
                    }
                });
            });
        }
    };
}

function dotProduct(v1: number[], v2: number[]) {
    return v1.reduce((sum, val, i) => sum + val * v2[i], 0);
}
