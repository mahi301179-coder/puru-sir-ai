/**
 * NCERT Teacher Engine Frontend
 * Strict NCERT-only interface with YouTube videos and Puru Sir
 */

const API_BASE = ''; // Empty for same-origin requests

// DOM Elements
const topicInput = document.getElementById('topicInput');
const loadBtn = document.getElementById('loadBtn');
const chaptersList = document.getElementById('chaptersList');
const contentSection = document.getElementById('contentSection');
const chapterTitle = document.getElementById('chapterTitle');
const chapterContent = document.getElementById('chapterContent');
const videosContainer = document.getElementById('videosContainer');
const questionInput = document.getElementById('questionInput');
const askBtn = document.getElementById('askBtn');
const answerContainer = document.getElementById('answerContainer');
const answerText = document.getElementById('answerText');

// Current topic
let currentTopic = '';

// Load chapters on page load
document.addEventListener('DOMContentLoaded', loadChapters);

// Event Listeners
loadBtn.addEventListener('click', loadChapter);
topicInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') loadChapter();
});
askBtn.addEventListener('click', askQuestion);

async function loadChapters() {
    try {
        const response = await fetch(`${API_BASE}/api/chapters`);
        const data = await response.json();
        
        if (data.chapters && data.chapters.length > 0) {
            displayChapters(data.chapters);
        }
    } catch (error) {
        console.error('Failed to load chapters:', error);
    }
}

function displayChapters(chapters) {
    const html = chapters.map(chapter => 
        `<span class="chapter-item" onclick="window.selectChapter('${chapter.replace(/'/g, "\\'")}')">${chapter}</span>`
    ).join('');
    
    chaptersList.innerHTML = '<p>Available chapters:</p>' + html;
}

// Make selectChapter globally available
window.selectChapter = function(chapter) {
    topicInput.value = chapter;
    loadChapter();
};

async function loadChapter() {
    const topic = topicInput.value.trim();
    
    if (!topic) {
        alert('Please enter a topic');
        return;
    }
    
    currentTopic = topic;
    
    // Show loading state
    contentSection.style.display = 'block';
    chapterTitle.textContent = topic;
    chapterContent.innerHTML = '<div class="loading">Loading NCERT content...</div>';
    videosContainer.innerHTML = '<div class="loading">Loading related videos...</div>';
    answerContainer.style.display = 'none';
    
    try {
        const response = await fetch(`${API_BASE}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ topic })
        });
        
        const data = await response.json();
        
        if (data.error) {
            chapterContent.innerHTML = `<div class="error">${data.error}</div>`;
            videosContainer.innerHTML = '';
        } else {
            // Format content into paragraphs
            const paragraphs = data.content
                .split('\n')
                .filter(p => p.trim().length > 0)
                .map(p => `<p>${p.trim()}</p>`)
                .join('');
            
            chapterContent.innerHTML = paragraphs || '<p>No NCERT content available.</p>';
            
            // Display videos
            displayVideos(data.videos || []);
        }
        
    } catch (error) {
        console.error('Load error:', error);
        chapterContent.innerHTML = '<div class="error">Failed to load content. Please try again.</div>';
        videosContainer.innerHTML = '';
    }
}

function displayVideos(videos) {
    if (!videos || videos.length === 0) {
        videosContainer.innerHTML = '<div class="no-videos">No related videos found.</div>';
        return;
    }
    
    const videosHtml = videos.map(video => `
        <div class="video-card">
            <img src="${video.thumbnail}" alt="${video.title}" class="video-thumbnail">
            <div class="video-info">
                <div class="video-title">${video.title}</div>
                <div class="video-channel">${video.channel}</div>
                <a href="${video.url}" target="_blank" class="video-link">
                    <i class="fab fa-youtube"></i> Watch
                </a>
            </div>
        </div>
    `).join('');
    
    videosContainer.innerHTML = videosHtml;
}

async function askQuestion() {
    const question = questionInput.value.trim();
    
    if (!question) {
        alert('Please enter a question');
        return;
    }
    
    if (!currentTopic) {
        alert('Please load a chapter first');
        return;
    }
    
    // Show loading
    answerContainer.style.display = 'block';
    answerText.innerHTML = '<div class="loading">Puru Sir is finding answer in NCERT content...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/api/ask`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                topic: currentTopic,
                question
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            answerText.innerHTML = `<div class="error">${data.error}</div>`;
        } else {
            // Format answer with paragraphs
            const formattedAnswer = data.answer
                .split('\n')
                .filter(p => p.trim().length > 0)
                .map(p => `<p>${p.trim()}</p>`)
                .join('');
            
            answerText.innerHTML = formattedAnswer || '<p>No answer found in NCERT content.</p>';
        }
        
    } catch (error) {
        console.error('Ask error:', error);
        answerText.innerHTML = '<div class="error">Failed to get answer. Please try again.</div>';
    }
}

// Clear answer when typing new question
questionInput.addEventListener('input', () => {
    answerContainer.style.display = 'none';
    answerText.innerHTML = '';
});

// Handle Enter key in question input
questionInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        askQuestion();
    }
});
