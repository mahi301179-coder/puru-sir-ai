import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const key = process.env.GEMINI_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
const resp = await fetch(url);
const data = await resp.json();

const embeddingModels = (data.models || []).filter(m => m.supportedGenerationMethods.includes('embedContent'));
console.log('Available embedding models:');
embeddingModels.forEach(m => console.log(' -', m.name, '|', m.displayName));
