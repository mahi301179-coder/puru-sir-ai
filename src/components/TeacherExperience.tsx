/**
 * Teacher Experience Components
 * Production-grade UI components for immersive teaching experience
 */

import React, { useState, useEffect } from 'react';

// Typewriter Text Component
interface TypewriterTextProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  className?: string;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({ 
  text, 
  speed = 30, 
  onComplete, 
  className = '' 
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!text) return;

    setIsTyping(true);
    setDisplayedText('');
    let index = 0;

    const typeWriter = () => {
      if (index < text.length) {
        setDisplayedText(text.substring(0, index + 1));
        index++;
        setTimeout(typeWriter, speed);
      } else {
        setIsTyping(false);
        onComplete?.();
      }
    };

    typeWriter();
  }, [text, speed, onComplete]);

  return (
    <div className={`typewriter-text ${className}`}>
      {displayedText}
      {isTyping && <span className="typing-cursor">|</span>}
      <style jsx>{`
        .typing-cursor {
          animation: blink 1s infinite;
          color: #667eea;
          font-weight: bold;
        }
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};

// Teacher Avatar Component
interface TeacherAvatarProps {
  isSpeaking?: boolean;
  mood?: 'happy' | 'thinking' | 'explaining' | 'excited';
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export const TeacherAvatar: React.FC<TeacherAvatarProps> = ({ 
  isSpeaking = false, 
  mood = 'happy',
  size = 'medium',
  className = ''
}) => {
  const avatarConfig = {
    happy: { emoji: '😊', color: '#10b981' },
    thinking: { emoji: '🤔', color: '#6366f1' },
    explaining: { emoji: '👨‍🏫', color: '#667eea' },
    excited: { emoji: '🤗', color: '#f59e0b' }
  };

  const sizeConfig = {
    small: { width: '40px', height: '40px' },
    medium: { width: '60px', height: '60px' },
    large: { width: '80px', height: '80px' }
  };

  const config = avatarConfig[mood];
  const sizeStyle = sizeConfig[size];

  return (
    <div className={`teacher-avatar ${className}`}>
      <div 
        className="avatar-circle"
        style={{
          width: sizeStyle.width,
          height: sizeStyle.height,
          backgroundColor: config.color
        }}
      >
        <span className="avatar-emoji">{config.emoji}</span>
        {isSpeaking && (
          <div className="speaking-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}
      </div>
      <style jsx>{`
        .teacher-avatar {
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .avatar-circle {
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease;
        }
        .avatar-circle:hover {
          transform: scale(1.05);
        }
        .avatar-emoji {
          font-size: ${size === 'small' ? '20px' : size === 'medium' ? '30px' : '40px'};
        }
        .speaking-indicator {
          position: absolute;
          bottom: -8px;
          right: -8px;
          display: flex;
          gap: 2px;
        }
        .speaking-indicator span {
          width: 6px;
          height: 6px;
          background: #667eea;
          border-radius: 50%;
          animation: pulse 1s infinite;
        }
        .speaking-indicator span:nth-child(2) {
          animation-delay: 0.3s;
        }
        .speaking-indicator span:nth-child(3) {
          animation-delay: 0.6s;
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

// Progress Bar Component
interface ProgressBarProps {
  progress: number;
  showPercentage?: boolean;
  color?: string;
  height?: number;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ 
  progress, 
  showPercentage = true, 
  color = '#667eea',
  height = 8,
  className = ''
}) => {
  return (
    <div className={`progress-bar ${className}`}>
      <div 
        className="progress-track"
        style={{ height: `${height}px` }}
      >
        <div 
          className="progress-fill"
          style={{ 
            width: `${Math.min(100, Math.max(0, progress))}%`,
            backgroundColor: color
          }}
        />
      </div>
      {showPercentage && (
        <span className="progress-text">{Math.round(progress)}%</span>
      )}
      <style jsx>{`
        .progress-bar {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .progress-track {
          flex: 1;
          background: #e5e7eb;
          border-radius: 4px;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 0.3s ease;
        }
        .progress-text {
          font-size: 0.875rem;
          font-weight: 500;
          color: #6b7280;
          min-width: 40px;
        }
      `}</style>
    </div>
  );
};

// Floating Action Button Component
interface FloatingActionButtonProps {
  icon: string;
  label: string;
  onClick: () => void;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  color?: string;
  disabled?: boolean;
  className?: string;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  icon,
  label,
  onClick,
  position = 'bottom-right',
  color = '#667eea',
  disabled = false,
  className = ''
}) => {
  const positionStyles = {
    'bottom-right': { bottom: '20px', right: '20px' },
    'bottom-left': { bottom: '20px', left: '20px' },
    'top-right': { top: '20px', right: '20px' },
    'top-left': { top: '20px', left: '20px' }
  };

  return (
    <button
      className={`fab ${className}`}
      onClick={onClick}
      disabled={disabled}
      style={{
        backgroundColor: color,
        ...positionStyles[position]
      }}
    >
      <span className="fab-icon">{icon}</span>
      <span className="fab-label">{label}</span>
      <style jsx>{`
        .fab {
          position: fixed;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 1rem 1.5rem;
          border: none;
          border-radius: 50px;
          color: white;
          font-weight: 500;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
          transition: all 0.3s ease;
          z-index: 1000;
        }
        .fab:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
        }
        .fab:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .fab-icon {
          font-size: 1.2rem;
        }
        .fab-label {
          font-size: 0.9rem;
        }
      `}</style>
    </button>
  );
};

// Voice Assistant Component
interface VoiceAssistantProps {
  isListening?: boolean;
  isSpeaking?: boolean;
  onToggleListening?: () => void;
  onToggleSpeaking?: () => void;
  className?: string;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({
  isListening = false,
  isSpeaking = false,
  onToggleListening,
  onToggleSpeaking,
  className = ''
}) => {
  return (
    <div className={`voice-assistant ${className}`}>
      <div className="voice-controls">
        <button
          className={`voice-btn listening-btn ${isListening ? 'active' : ''}`}
          onClick={onToggleListening}
          disabled={!onToggleListening}
        >
          <span className="voice-icon">🎤</span>
          <span className="voice-text">
            {isListening ? 'Listening...' : 'Ask Question'}
          </span>
        </button>
        
        <button
          className={`voice-btn speaking-btn ${isSpeaking ? 'active' : ''}`}
          onClick={onToggleSpeaking}
          disabled={!onToggleSpeaking}
        >
          <span className="voice-icon">🔊</span>
          <span className="voice-text">
            {isSpeaking ? 'Speaking...' : 'Read Aloud'}
          </span>
        </button>
      </div>
      
      {isListening && (
        <div className="listening-indicator">
          <div className="sound-wave">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      )}
      
      <style jsx>{`
        .voice-assistant {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .voice-controls {
          display: flex;
          gap: 1rem;
        }
        .voice-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }
        .voice-btn:hover:not(:disabled) {
          border-color: #667eea;
          color: #667eea;
        }
        .voice-btn.active {
          border-color: #667eea;
          background: #667eea;
          color: white;
        }
        .voice-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .voice-icon {
          font-size: 1.1rem;
        }
        .voice-text {
          font-size: 0.9rem;
        }
        .listening-indicator {
          display: flex;
          justify-content: center;
          padding: 1rem;
        }
        .sound-wave {
          display: flex;
          gap: 3px;
          align-items: center;
        }
        .sound-wave span {
          width: 4px;
          height: 20px;
          background: #667eea;
          border-radius: 2px;
          animation: soundWave 1s infinite;
        }
        .sound-wave span:nth-child(2) { animation-delay: 0.1s; }
        .sound-wave span:nth-child(3) { animation-delay: 0.2s; }
        .sound-wave span:nth-child(4) { animation-delay: 0.3s; }
        .sound-wave span:nth-child(5) { animation-delay: 0.4s; }
        @keyframes soundWave {
          0%, 100% { height: 10px; }
          50% { height: 30px; }
        }
      `}</style>
    </div>
  );
};

// Interactive Quiz Component
interface InteractiveQuizProps {
  questions: Array<{
    id: string;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
  }>;
  onComplete?: (score: number) => void;
  className?: string;
}

export const InteractiveQuiz: React.FC<InteractiveQuizProps> = ({
  questions,
  onComplete,
  className = ''
}) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return;

    const isCorrect = selectedAnswer === questions[currentQuestion].correctAnswer;
    if (isCorrect) setScore(score + 1);
    
    setAnswers([...answers, selectedAnswer]);
    setShowResult(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      onComplete?.(score + (selectedAnswer === questions[currentQuestion].correctAnswer ? 1 : 0));
    }
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className={`interactive-quiz ${className}`}>
      <div className="quiz-header">
        <h3 className="quiz-title">📝 Quick Quiz</h3>
        <ProgressBar progress={progress} showPercentage />
      </div>

      <div className="quiz-content">
        <div className="question">
          <h4 className="question-text">
            Question {currentQuestion + 1} of {questions.length}
          </h4>
          <p className="question-prompt">
            {questions[currentQuestion].question}
          </p>
        </div>

        <div className="options">
          {questions[currentQuestion].options.map((option, index) => (
            <button
              key={index}
              className={`option-btn ${
                selectedAnswer === index ? 'selected' : ''
              } ${
                showResult && index === questions[currentQuestion].correctAnswer
                  ? 'correct'
                  : ''
              } ${
                showResult && 
                selectedAnswer === index && 
                index !== questions[currentQuestion].correctAnswer
                  ? 'incorrect'
                  : ''
              }`}
              onClick={() => !showResult && handleAnswerSelect(index)}
              disabled={showResult}
            >
              <span className="option-label">{String.fromCharCode(65 + index)}</span>
              <span className="option-text">{option}</span>
            </button>
          ))}
        </div>

        {showResult && questions[currentQuestion].explanation && (
          <div className="explanation">
            <h5 className="explanation-title">Explanation:</h5>
            <p className="explanation-text">
              {questions[currentQuestion].explanation}
            </p>
          </div>
        )}
      </div>

      <div className="quiz-actions">
        {!showResult ? (
          <button
            className="submit-btn"
            onClick={handleSubmitAnswer}
            disabled={selectedAnswer === null}
          >
            Submit Answer
          </button>
        ) : (
          <button
            className="next-btn"
            onClick={handleNextQuestion}
          >
            {currentQuestion < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
          </button>
        )}
      </div>

      <style jsx>{`
        .interactive-quiz {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        }
        .quiz-header {
          margin-bottom: 1.5rem;
        }
        .quiz-title {
          font-size: 1.3rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 1rem;
        }
        .question-text {
          font-size: 0.9rem;
          color: #6b7280;
          margin-bottom: 0.5rem;
        }
        .question-prompt {
          font-size: 1.1rem;
          font-weight: 500;
          color: #1a1a1a;
          margin-bottom: 1.5rem;
        }
        .options {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }
        .option-btn {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          text-align: left;
          transition: all 0.2s;
        }
        .option-btn:hover:not(:disabled) {
          border-color: #667eea;
        }
        .option-btn.selected {
          border-color: #667eea;
          background: #f0f4ff;
        }
        .option-btn.correct {
          border-color: #10b981;
          background: #ecfdf5;
        }
        .option-btn.incorrect {
          border-color: #ef4444;
          background: #fef2f2;
        }
        .option-btn:disabled {
          cursor: not-allowed;
        }
        .option-label {
          flex-shrink: 0;
          width: 24px;
          height: 24px;
          background: #f3f4f6;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
          font-weight: 600;
          color: #6b7280;
        }
        .option-btn.selected .option-label {
          background: #667eea;
          color: white;
        }
        .option-btn.correct .option-label {
          background: #10b981;
          color: white;
        }
        .option-btn.incorrect .option-label {
          background: #ef4444;
          color: white;
        }
        .option-text {
          flex: 1;
        }
        .explanation {
          background: #f9fafb;
          padding: 1rem;
          border-radius: 8px;
          border-left: 4px solid #667eea;
        }
        .explanation-title {
          font-size: 0.9rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 0.5rem;
        }
        .explanation-text {
          font-size: 0.9rem;
          color: #6b7280;
          line-height: 1.5;
        }
        .quiz-actions {
          display: flex;
          justify-content: flex-end;
        }
        .submit-btn, .next-btn {
          padding: 0.75rem 1.5rem;
          background: #667eea;
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        .submit-btn:hover:not(:disabled), .next-btn:hover {
          background: #5a67d8;
        }
        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

// Study Timer Component
interface StudyTimerProps {
  onTimeUpdate?: (seconds: number) => void;
  onComplete?: () => void;
  className?: string;
}

export const StudyTimer: React.FC<StudyTimerProps> = ({
  onTimeUpdate,
  onComplete,
  className = ''
}) => {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [targetMinutes, setTargetMinutes] = useState(25);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && seconds < targetMinutes * 60) {
      interval = setInterval(() => {
        setSeconds(s => {
          const newSeconds = s + 1;
          onTimeUpdate?.(newSeconds);
          
          if (newSeconds >= targetMinutes * 60) {
            setIsRunning(false);
            onComplete?.();
            return newSeconds;
          }
          
          return newSeconds;
        });
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isRunning, seconds, targetMinutes, onTimeUpdate, onComplete]);

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggle = () => {
    if (seconds >= targetMinutes * 60) {
      setSeconds(0);
      setIsRunning(true);
    } else {
      setIsRunning(!isRunning);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setSeconds(0);
  };

  const progress = (seconds / (targetMinutes * 60)) * 100;

  return (
    <div className={`study-timer ${className}`}>
      <div className="timer-display">
        <div className="time-text">{formatTime(seconds)}</div>
        <div className="timer-controls">
          <button
            className={`timer-btn ${isRunning ? 'pause' : 'play'}`}
            onClick={handleToggle}
          >
            {isRunning ? '⏸️' : '▶️'}
          </button>
          <button className="timer-btn reset" onClick={handleReset}>
            🔄
          </button>
        </div>
      </div>
      
      <div className="timer-settings">
        <label className="settings-label">Study Duration (minutes):</label>
        <input
          type="number"
          min="1"
          max="120"
          value={targetMinutes}
          onChange={(e) => setTargetMinutes(parseInt(e.target.value) || 25)}
          className="duration-input"
          disabled={isRunning}
        />
      </div>
      
      <ProgressBar progress={progress} color="#10b981" />
      
      <style jsx>{`
        .study-timer {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        }
        .timer-display {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1rem;
        }
        .time-text {
          font-size: 2rem;
          font-weight: 700;
          color: #1a1a1a;
          font-family: 'Courier New', monospace;
        }
        .timer-controls {
          display: flex;
          gap: 0.5rem;
        }
        .timer-btn {
          width: 40px;
          height: 40px;
          border: none;
          border-radius: 50%;
          background: #667eea;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          transition: all 0.2s;
        }
        .timer-btn:hover {
          transform: scale(1.1);
        }
        .timer-btn.pause {
          background: #f59e0b;
        }
        .timer-btn.reset {
          background: #6b7280;
        }
        .timer-settings {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .settings-label {
          font-size: 0.9rem;
          color: #6b7280;
        }
        .duration-input {
          width: 80px;
          padding: 0.5rem;
          border: 2px solid #e5e7eb;
          border-radius: 6px;
          font-size: 0.9rem;
        }
        .duration-input:focus {
          outline: none;
          border-color: #667eea;
        }
        .duration-input:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};
