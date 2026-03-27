/**
 * NCERT Teacher Engine Server (Production Ready)
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { generateChapter, answerDoubt } = require('./teacherEngine');
const { getAllChapters } = require('./retriever');
const { getYouTubeVideos } = require('./youtube');

const app = express();
const PORT = process.env.PORT || 3000;

/* =========================
   MIDDLEWARE
========================= */

app.use(cors());
app.use(express.json({ limit: "2mb" }));

/* =========================
   STATIC FILES
========================= */

// Frontend build (IMPORTANT: use dist if using Vite build)
app.use(express.static(path.join(__dirname, '../frontend')));

// NCERT files
app.use('/public', express.static(path.join(__dirname, '../public')));

/* =========================
   API ROUTES
========================= */

// Get all chapters
app.get('/api/chapters', (req, res) => {
  try {
    const chapters = getAllChapters();
    res.json({ success: true, chapters });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Failed to fetch chapters' });
  }
});

// Generate chapter content
app.post('/api/generate', async (req, res) => {
  try {
    const { topic } = req.body;

    if (!topic || topic.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Valid topic is required'
      });
    }

    const content = await generateChapter(topic);
    const videos = await getYouTubeVideos(topic);

    res.json({
      success: true,
      topic,
      content,
      videos
    });

  } catch (error) {
    console.error('Generate error:', error);

    res.status(500).json({
      success: false,
      error: 'Content generation failed'
    });
  }
});

// Doubt solving
app.post('/api/ask', async (req, res) => {
  try {
    const { topic, question } = req.body;

    if (!topic || !question) {
      return res.status(400).json({
        success: false,
        error: 'Topic and question required'
      });
    }

    const answer = await answerDoubt(topic, question);

    res.json({
      success: true,
      answer
    });

  } catch (error) {
    console.error('Ask error:', error);

    res.status(500).json({
      success: false,
      error: 'Failed to process question'
    });
  }
});

/* =========================
   FRONTEND ROUTE
========================= */

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

/* =========================
   SERVER START
========================= */

app.listen(PORT, () => {
  console.log(`🚀 NCERT Engine running on http://localhost:${PORT}`);
});
