/**
 * AI Teaching Page Component
 * Production-grade teaching interface with API-driven content
 * Replaces static file-based system with dynamic AI teaching
 */

import React, { useState, useEffect } from 'react';
import { fetchLesson, LessonRequest, LessonResponse, useAITeacher } from '../services/aiTeacherService';

interface AITeachingPageProps {
  className?: string;
}

const AITeachingPage: React.FC<AITeachingPageProps> = ({ className = '' }) => {
  // Form state
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'hi' | 'mr'>('en');
  const [teachingStyle, setTeachingStyle] = useState<'interactive' | 'storytelling' | 'step_by_step'>('interactive');

  // Teaching state
  const { loading, error, lesson, startLearning, clearError, clearLesson } = useAITeacher();
  const [isTyping, setIsTyping] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [showVideo, setShowVideo] = useState(false);

  // Available options
  const classes = ['6', '7', '8', '9', '10', '11', '12'];
  const subjects = [
    'Science', 'Mathematics', 'Social Science', 'English', 'Hindi',
    'Physics', 'Chemistry', 'Biology', 'History', 'Geography', 'Civics'
  ];
  
  const chapters = {
    'Science': ['Matter in Our Surroundings', 'Force and Pressure', 'Motion', 'Light', 'Electricity'],
    'Mathematics': ['Number Systems', 'Algebra', 'Geometry', 'Statistics', 'Probability'],
    'Social Science': ['The French Revolution', 'Democracy', 'Constitution', 'Elections', 'Rights'],
    'English': ['Grammar', 'Literature', 'Writing Skills', 'Reading Comprehension'],
    'Physics': ['Motion', 'Forces', 'Energy', 'Waves', 'Optics'],
    'Chemistry': ['Matter', 'Atoms', 'Reactions', 'Acids', 'Metals'],
    'Biology': ['Cell Structure', 'Tissues', 'Organisms', 'Life Processes'],
    'History': ['Ancient India', 'Medieval India', 'Modern India', 'World History'],
    'Geography': ['Earth', 'Climate', 'Resources', 'Population'],
    'Civics': ['Democracy', 'Constitution', 'Rights', 'Government']
  };

  // Typewriter effect for teaching content
  useEffect(() => {
    if (lesson?.data?.explanation && !isTyping) {
      setIsTyping(true);
      setDisplayedText('');
      
      const text = lesson.data.explanation;
      let index = 0;
      
      const typeWriter = () => {
        if (index < text.length) {
          setDisplayedText(text.substring(0, index + 1));
          index++;
          setTimeout(typeWriter, 30); // 30ms per character
        } else {
          setIsTyping(false);
        }
      };
      
      typeWriter();
    }
  }, [lesson?.data?.explanation]);

  // Handle lesson generation
  const handleStartLearning = async () => {
    if (!selectedClass || !selectedSubject || !selectedChapter) {
      alert('Please select Class, Subject, and Chapter');
      return;
    }

    clearError();
    clearLesson();
    setDisplayedText('');

    const request: LessonRequest = {
      className: selectedClass,
      subject: selectedSubject.toLowerCase(),
      chapter: selectedChapter,
      language: selectedLanguage,
      teachingStyle
    };

    await startLearning(request);
  };

  // Chapter options based on selected subject
  const chapterOptions = chapters[selectedSubject] || [];

  return (
    <div className={`ai-teaching-page ${className}`}>
      {/* Header */}
      <div className="teaching-header">
        <div className="header-content">
          <h1 className="header-title">
            <span className="teacher-icon">👨‍🏫</span>
            Puru Sir AI Teaching
          </h1>
          <p className="header-subtitle">
            Learn with AI-powered personalized teaching experience
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="teaching-container">
        {/* Control Panel */}
        <div className="control-panel">
          <div className="panel-header">
            <h2 className="panel-title">📚 Start Learning</h2>
          </div>
          
          <div className="form-section">
            <div className="form-grid">
              {/* Class Selection */}
              <div className="form-group">
                <label className="form-label">Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="form-select"
                  disabled={loading}
                >
                  <option value="">Select Class</option>
                  {classes.map(cls => (
                    <option key={cls} value={cls}>Class {cls}</option>
                  ))}
                </select>
              </div>

              {/* Subject Selection */}
              <div className="form-group">
                <label className="form-label">Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => {
                    setSelectedSubject(e.target.value);
                    setSelectedChapter(''); // Reset chapter when subject changes
                  }}
                  className="form-select"
                  disabled={loading}
                >
                  <option value="">Select Subject</option>
                  {subjects.map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>

              {/* Chapter Selection */}
              <div className="form-group">
                <label className="form-label">Chapter</label>
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  className="form-select"
                  disabled={loading || !selectedSubject}
                >
                  <option value="">Select Chapter</option>
                  {chapterOptions.map(chapter => (
                    <option key={chapter} value={chapter}>{chapter}</option>
                  ))}
                </select>
              </div>

              {/* Language Selection */}
              <div className="form-group">
                <label className="form-label">Language</label>
                <div className="language-selector">
                  {[
                    { code: 'en', label: 'English', flag: '🇬🇧' },
                    { code: 'hi', label: 'हिंदी', flag: '🇮🇳' },
                    { code: 'mr', label: 'मराठी', flag: '🇮🇳' }
                  ].map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => setSelectedLanguage(lang.code as any)}
                      className={`language-btn ${selectedLanguage === lang.code ? 'active' : ''}`}
                      disabled={loading}
                    >
                      <span className="flag">{lang.flag}</span>
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Teaching Style */}
              <div className="form-group">
                <label className="form-label">Teaching Style</label>
                <div className="style-selector">
                  {[
                    { code: 'interactive', label: 'Interactive', icon: '💬' },
                    { code: 'storytelling', label: 'Storytelling', icon: '📖' },
                    { code: 'step_by_step', label: 'Step by Step', icon: '📋' }
                  ].map(style => (
                    <button
                      key={style.code}
                      onClick={() => setTeachingStyle(style.code as any)}
                      className={`style-btn ${teachingStyle === style.code ? 'active' : ''}`}
                      disabled={loading}
                    >
                      <span className="icon">{style.icon}</span>
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={handleStartLearning}
              disabled={loading || !selectedClass || !selectedSubject || !selectedChapter}
              className="start-learning-btn"
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Puru Sir is preparing your lesson...
                </>
              ) : (
                <>
                  <span className="play-icon">▶️</span>
                  Start Learning with Puru Sir
                </>
              )}
            </button>
          </div>
        </div>

        {/* Teaching Area */}
        <div className="teaching-area">
          {/* Loading State */}
          {loading && (
            <div className="loading-state">
              <div className="loading-animation">
                <div className="teacher-avatar">👨‍🏫</div>
                <div className="loading-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
              <p className="loading-text">Puru Sir is teaching...</p>
              <p className="loading-subtext">Generating personalized content for you</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="error-state">
              <div className="error-icon">❌</div>
              <h3 className="error-title">Oops! Something went wrong</h3>
              <p className="error-message">{error}</p>
              <button onClick={clearError} className="retry-btn">
                Try Again
              </button>
            </div>
          )}

          {/* Lesson Content */}
          {lesson && lesson.success && lesson.data && (
            <div className="lesson-content">
              {/* Lesson Header */}
              <div className="lesson-header">
                <h2 className="lesson-title">
                  {lesson.data.title}
                </h2>
                <div className="lesson-metadata">
                  <span className="class-badge">Class {lesson.data.metadata.className}</span>
                  <span className="subject-badge">{lesson.data.metadata.subject}</span>
                  <span className="chapter-badge">{lesson.data.metadata.chapter}</span>
                </div>
              </div>

              {/* Teaching Content with Typewriter Effect */}
              <div className="teaching-text">
                <div className="text-content">
                  {displayedText || lesson.data.explanation}
                  {isTyping && <span className="typing-cursor">|</span>}
                </div>
              </div>

              {/* Key Points */}
              {lesson.data.key_points && lesson.data.key_points.length > 0 && (
                <div className="key-points-section">
                  <h3 className="section-title">🎯 Key Points to Remember</h3>
                  <ul className="key-points-list">
                    {lesson.data.key_points.map((point, index) => (
                      <li key={index} className="key-point-item">
                        <span className="point-number">{index + 1}</span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Examples */}
              {lesson.data.examples && lesson.data.examples.length > 0 && (
                <div className="examples-section">
                  <h3 className="section-title">💡 Real-Life Examples</h3>
                  <div className="examples-list">
                    {lesson.data.examples.map((example, index) => (
                      <div key={index} className="example-item">
                        <span className="example-icon">📌</span>
                        {example}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Videos */}
              {lesson.data.videos && lesson.data.videos.length > 0 && (
                <div className="videos-section">
                  <h3 className="section-title">📹 Educational Videos</h3>
                  <div className="video-grid">
                    {lesson.data.videos.map((video, index) => (
                      <div key={index} className="video-card">
                        <img 
                          src={video.thumbnail} 
                          alt={video.title}
                          className="video-thumbnail"
                        />
                        <div className="video-info">
                          <h4 className="video-title">{video.title}</h4>
                          <button
                            onClick={() => setShowVideo(true)}
                            className="watch-video-btn"
                          >
                            ▶️ Watch Video
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Summary */}
              {lesson.data.summary && (
                <div className="summary-section">
                  <h3 className="section-title">📝 Summary</h3>
                  <div className="summary-content">
                    {lesson.data.summary}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="action-buttons">
                <button 
                  onClick={handleStartLearning}
                  className="regenerate-btn"
                  disabled={loading}
                >
                  🔄 Regenerate Lesson
                </button>
                <button 
                  onClick={() => setDisplayedText(lesson.data!.explanation)}
                  className="show-full-text-btn"
                >
                  📄 Show Full Text
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Video Modal */}
      {showVideo && lesson?.data?.videos && lesson.data.videos.length > 0 && (
        <div className="video-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Educational Video</h3>
              <button onClick={() => setShowVideo(false)} className="close-btn">
                ✕
              </button>
            </div>
            <div className="video-container">
              <iframe
                src={`https://www.youtube.com/embed/${lesson.data.videos[0].videoId}`}
                title={lesson.data.videos[0].title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="video-iframe"
              />
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .ai-teaching-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }

        .teaching-header {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          padding: 2rem;
          text-align: center;
          color: white;
        }

        .header-title {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
        }

        .teacher-icon {
          font-size: 3rem;
        }

        .header-subtitle {
          font-size: 1.1rem;
          opacity: 0.9;
        }

        .teaching-container {
          display: grid;
          grid-template-columns: 400px 1fr;
          gap: 2rem;
          max-width: 1400px;
          margin: 0 auto;
          padding: 2rem;
        }

        .control-panel {
          background: white;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          height: fit-content;
        }

        .panel-header {
          margin-bottom: 1.5rem;
        }

        .panel-title {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1a1a1a;
        }

        .form-grid {
          display: grid;
          gap: 1rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-label {
          font-weight: 500;
          color: #374151;
          font-size: 0.9rem;
        }

        .form-select {
          padding: 0.75rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 0.95rem;
          transition: border-color 0.2s;
        }

        .form-select:focus {
          outline: none;
          border-color: #667eea;
        }

        .language-selector, .style-selector {
          display: flex;
          gap: 0.5rem;
        }

        .language-btn, .style-btn {
          flex: 1;
          padding: 0.75rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          font-size: 0.9rem;
        }

        .language-btn.active, .style-btn.active {
          border-color: #667eea;
          background: #667eea;
          color: white;
        }

        .start-learning-btn {
          width: 100%;
          padding: 1rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-top: 1.5rem;
        }

        .start-learning-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
        }

        .start-learning-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }

        .spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .teaching-area {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          min-height: 600px;
        }

        .loading-state {
          text-align: center;
          padding: 4rem 2rem;
        }

        .loading-animation {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .teacher-avatar {
          font-size: 4rem;
          animation: bounce 2s infinite;
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .loading-dots {
          display: flex;
          gap: 0.5rem;
        }

        .loading-dots span {
          width: 12px;
          height: 12px;
          background: #667eea;
          border-radius: 50%;
          animation: pulse 1.5s infinite;
        }

        .loading-dots span:nth-child(2) {
          animation-delay: 0.5s;
        }

        .loading-dots span:nth-child(3) {
          animation-delay: 1s;
        }

        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }

        .loading-text {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 0.5rem;
        }

        .loading-subtext {
          color: #6b7280;
        }

        .error-state {
          text-align: center;
          padding: 4rem 2rem;
        }

        .error-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
        }

        .error-title {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 1rem;
        }

        .error-message {
          color: #6b7280;
          margin-bottom: 2rem;
        }

        .retry-btn {
          padding: 0.75rem 2rem;
          background: #667eea;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
        }

        .lesson-content {
          animation: fadeIn 0.5s ease-in;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .lesson-header {
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #f3f4f6;
        }

        .lesson-title {
          font-size: 2rem;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 1rem;
        }

        .lesson-metadata {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .class-badge, .subject-badge, .chapter-badge {
          padding: 0.25rem 0.75rem;
          background: #f3f4f6;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 500;
        }

        .class-badge {
          background: #dbeafe;
          color: #1e40af;
        }

        .subject-badge {
          background: #dcfce7;
          color: #166534;
        }

        .chapter-badge {
          background: #fef3c7;
          color: #92400e;
        }

        .teaching-text {
          margin-bottom: 2rem;
        }

        .text-content {
          font-size: 1.1rem;
          line-height: 1.8;
          color: #374151;
          white-space: pre-wrap;
        }

        .typing-cursor {
          animation: blink 1s infinite;
          color: #667eea;
          font-weight: bold;
        }

        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }

        .section-title {
          font-size: 1.3rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .key-points-section, .examples-section, .videos-section, .summary-section {
          margin-bottom: 2rem;
          padding: 1.5rem;
          background: #f9fafb;
          border-radius: 12px;
        }

        .key-points-list {
          list-style: none;
          padding: 0;
        }

        .key-point-item {
          display: flex;
          gap: 1rem;
          padding: 0.75rem;
          margin-bottom: 0.5rem;
          background: white;
          border-radius: 8px;
          border-left: 4px solid #667eea;
        }

        .point-number {
          flex-shrink: 0;
          width: 24px;
          height: 24px;
          background: #667eea;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .examples-list {
          display: grid;
          gap: 1rem;
        }

        .example-item {
          display: flex;
          gap: 0.75rem;
          padding: 1rem;
          background: white;
          border-radius: 8px;
          border-left: 4px solid #f59e0b;
        }

        .example-icon {
          flex-shrink: 0;
          font-size: 1.2rem;
        }

        .video-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1rem;
        }

        .video-card {
          background: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .video-thumbnail {
          width: 100%;
          height: 180px;
          object-fit: cover;
        }

        .video-info {
          padding: 1rem;
        }

        .video-title {
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #1a1a1a;
        }

        .watch-video-btn {
          padding: 0.5rem 1rem;
          background: #667eea;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
        }

        .summary-content {
          background: white;
          padding: 1rem;
          border-radius: 8px;
          border-left: 4px solid #10b981;
          font-style: italic;
          color: #374151;
        }

        .action-buttons {
          display: flex;
          gap: 1rem;
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 2px solid #f3f4f6;
        }

        .regenerate-btn, .show-full-text-btn {
          padding: 0.75rem 1.5rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .regenerate-btn:hover {
          border-color: #667eea;
          color: #667eea;
        }

        .show-full-text-btn:hover {
          border-color: #10b981;
          color: #10b981;
        }

        .video-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          max-width: 800px;
          width: 90%;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #6b7280;
        }

        .video-container {
          position: relative;
          padding-bottom: 56.25%; /* 16:9 aspect ratio */
          height: 0;
        }

        .video-iframe {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          border-radius: 8px;
        }

        @media (max-width: 1024px) {
          .teaching-container {
            grid-template-columns: 1fr;
          }
          
          .control-panel {
            max-width: 600px;
            margin: 0 auto;
          }
        }

        @media (max-width: 640px) {
          .header-title {
            font-size: 1.8rem;
          }
          
          .teaching-container {
            padding: 1rem;
            gap: 1rem;
          }
          
          .control-panel, .teaching-area {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default AITeachingPage;
