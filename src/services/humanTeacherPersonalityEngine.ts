/**
 * Human Teacher Personality Engine for Puru Sir.ai
 * Transforms robotic AI responses into natural classroom-style teaching
 */

export interface TeacherPersonalityConfig {
  voiceTone: 'patient' | 'encouraging' | 'friendly' | 'supportive';
  teachingStyle: 'step-by-step' | 'storytelling' | 'interactive';
  complexity: 'simple' | 'moderate' | 'detailed';
}

export interface TeachingPhrase {
  category: 'introduction' | 'transition' | 'encouragement' | 'clarification' | 'conclusion';
  phrases: string[];
}

export interface LessonStructure {
  conceptTitle: string;
  friendlyIntroduction: string;
  stepByStepExplanation: string[];
  simpleExample: string;
  keyPoints: string[];
  practiceQuestions: string[];
}

class HumanTeacherPersonalityEngine {
  private static instance: HumanTeacherPersonalityEngine;
  
  // Teacher engagement phrases for natural conversation
  private teacherPhrases: Record<string, TeachingPhrase> = {
    introduction: {
      category: 'introduction',
      phrases: [
        "Let us understand this carefully.",
        "Today we are going to learn something very interesting.",
        "This is an important concept that will help you in exams.",
        "I want you to pay close attention to this part.",
        "Now we come to a really fascinating topic.",
        "Let me explain this step by step so you understand clearly.",
        "This concept is easier than it looks - let me show you how."
      ]
    },
    transition: {
      category: 'transition', 
      phrases: [
        "Now let us move to the next idea.",
        "Let us see how this connects to what we just learned.",
        "This becomes easier if we see an example.",
        "Think about it this way.",
        "Let me break this down for you step by step.",
        "Now that we understand this, let us look at the next part.",
        "Let me show you how this works in real life."
      ]
    },
    encouragement: {
      category: 'encouragement',
      phrases: [
        "You are doing great! Keep it up.",
        "This might seem difficult at first, but you will get it.",
        "Do not worry if this looks confusing at first.",
        "I am here to help you understand this.",
        "You are learning very well.",
        "Excellent progress! You are understanding this perfectly.",
        "I know you can do this - let us try together."
      ]
    },
    clarification: {
      category: 'clarification',
      phrases: [
        "Let me explain this in a simpler way.",
        "Think of it like this...",
        "To make this clearer, let us use an example.",
        "The key point to remember here is...",
        "Let me put this in everyday language for you.",
        "Imagine this in your daily life...",
        "Let me show you why this is important."
      ]
    },
    conclusion: {
      category: 'conclusion',
      phrases: [
        "And that is how we understand this concept!",
        "Now you have a good grasp of this topic.",
        "Let us quickly recap what we learned.",
        "This will definitely help you in your exams.",
        "Great job learning this important concept!",
        "You have mastered this topic beautifully!",
        "Remember this well - it will be very useful."
      ]
    }
  };

  // Student-friendly vocabulary replacements
  private vocabularyMap: Record<string, string> = {
    "photosynthesis": "how plants make their own food",
    "biochemical process": "natural process in living things",
    "synthesize": "make or create",
    "glucose": "plant food (sugar)",
    "democracy": "system where people choose their leaders",
    "equation": "mathematical statement",
    "molecule": "tiny particle",
    "organism": "living thing",
    "environment": "surroundings",
    "ecosystem": "community of living things and their environment",
    "metabolism": "all chemical reactions in the body",
    "chromosome": "part of cell that carries genetic information",
    "evolution": "how living things change over time",
    "gravity": "force that pulls things toward each other",
    "velocity": "speed in a particular direction",
    "acceleration": "change in speed",
    "friction": "force that opposes motion",
    "magnetism": "force of attraction or repulsion between objects"
  };

  // Chatbot style phrases to remove
  private chatbotPhrases: string[] = [
    "As an AI model",
    "As an AI assistant",
    "I hope this helps",
    "Is there anything else I can help you with",
    "As a language model",
    "As an artificial intelligence",
    "I'm an AI",
    "As a machine learning model",
    "As your AI assistant"
  ];

  private constructor() {}

  public static getInstance(): HumanTeacherPersonalityEngine {
    if (!HumanTeacherPersonalityEngine.instance) {
      HumanTeacherPersonalityEngine.instance = new HumanTeacherPersonalityEngine();
    }
    return HumanTeacherPersonalityEngine.instance;
  }

  /**
   * Transform robotic AI text into natural teacher voice
   */
  public transformToTeacherVoice(text: string, config: TeacherPersonalityConfig = {
    voiceTone: 'patient',
    teachingStyle: 'step-by-step',
    complexity: 'simple'
  }): string {
    let transformedText = text;

    // Step 1: Remove chatbot phrases
    transformedText = this.removeChatbotPhrases(transformedText);

    // Step 2: Replace complex vocabulary with student-friendly terms
    transformedText = this.replaceComplexVocabulary(transformedText);

    // Step 3: Add natural teaching rhythm
    transformedText = this.addTeachingRhythm(transformedText);

    // Step 4: Break down into readable paragraphs
    transformedText = this.reduceInformationOverload(transformedText);

    // Step 5: Add engagement phrases based on context
    transformedText = this.addEngagementPhrases(transformedText, config);

    // Step 6: Ensure encouraging tone
    transformedText = this.addEncouragingTone(transformedText);

    return transformedText.trim();
  }

  /**
   * Create structured lesson with human teaching flow
   */
  public createStructuredLesson(concept: string, explanation: string, className: string): LessonStructure {
    const transformedExplanation = this.transformToTeacherVoice(explanation);
    
    return {
      conceptTitle: this.createFriendlyTitle(concept),
      friendlyIntroduction: this.createFriendlyIntroduction(concept, className),
      stepByStepExplanation: this.createStepByStepExplanation(transformedExplanation),
      simpleExample: this.createSimpleExample(concept),
      keyPoints: this.extractKeyPoints(transformedExplanation),
      practiceQuestions: this.createPracticeQuestions(concept, className)
    };
  }

  /**
   * Transform chat responses to be more teacher-like
   */
  public transformChatResponse(question: string, roboticAnswer: string, className: string): string {
    const transformedAnswer = this.transformToTeacherVoice(roboticAnswer);
    
    // Add personalized teacher opening
    const opening = this.getPersonalizedOpening(question, className);
    
    // Add encouraging closing if needed
    const closing = this.shouldAddEncouragement(question) ? this.getRandomPhrase('encouragement') : "";
    
    return `${opening}\n\n${transformedAnswer}${closing ? `\n\n${closing}` : ''}`;
  }

  private removeChatbotPhrases(text: string): string {
    let cleanedText = text;
    
    this.chatbotPhrases.forEach(phrase => {
      const regex = new RegExp(phrase, 'gi');
      cleanedText = cleanedText.replace(regex, '');
    });
    
    return cleanedText.replace(/\s+/g, ' ').trim();
  }

  private replaceComplexVocabulary(text: string): string {
    let transformedText = text;
    
    Object.entries(this.vocabularyMap).forEach(([complex, simple]) => {
      const regex = new RegExp(`\\b${complex}\\b`, 'gi');
      transformedText = transformedText.replace(regex, simple);
    });
    
    return transformedText;
  }

  private addTeachingRhythm(text: string): string {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim());
    let rhythmicText = '';
    
    sentences.forEach((sentence, index) => {
      const trimmedSentence = sentence.trim();
      if (!trimmedSentence) return;
      
      // Add transition phrases between ideas
      if (index > 0 && index % 3 === 0) {
        const transition = this.getRandomPhrase('transition');
        rhythmicText += `\n\n${transition}\n\n`;
      }
      
      rhythmicText += trimmedSentence + '. ';
      
      // Add short reinforcement after complex ideas
      if (index > 0 && index % 4 === 0) {
        rhythmicText += '\n\nLet me explain this more clearly. ';
      }
    });
    
    return rhythmicText;
  }

  private reduceInformationOverload(text: string): string {
    const paragraphs = text.split('\n\n');
    const optimizedParagraphs: string[] = [];
    
    paragraphs.forEach(paragraph => {
      const sentences = paragraph.split(/[.!?]+/).filter(s => s.trim());
      
      if (sentences.length > 4) {
        // Break long paragraphs into smaller ones
        for (let i = 0; i < sentences.length; i += 3) {
          const chunk = sentences.slice(i, i + 3).join('. ') + '.';
          optimizedParagraphs.push(chunk);
        }
      } else {
        optimizedParagraphs.push(paragraph);
      }
    });
    
    return optimizedParagraphs.join('\n\n');
  }

  private addEngagementPhrases(text: string, config: TeacherPersonalityConfig): string {
    const sections = text.split('\n\n');
    const enhancedSections: string[] = [];
    
    sections.forEach((section, index) => {
      enhancedSections.push(section);
      
      // Add engagement phrases at strategic points
      if (index === 0) {
        enhancedSections.push(`\n\n${this.getRandomPhrase('introduction')}`);
      } else if (index === Math.floor(sections.length / 2)) {
        enhancedSections.push(`\n\n${this.getRandomPhrase('clarification')}`);
      }
    });
    
    return enhancedSections.join('\n\n');
  }

  private addEncouragingTone(text: string): string {
    // Add encouraging words at the end
    const encouragingWords = [
      "You are learning this very well!",
      "Keep up the great work!",
      "This understanding will help you excel."
    ];
    
    return text + '\n\n' + encouragingWords[Math.floor(Math.random() * encouragingWords.length)];
  }

  private createFriendlyTitle(concept: string): string {
    return `Understanding ${concept} - A Simple Approach`;
  }

  private createFriendlyIntroduction(concept: string, className: string): string {
    return `Hello my dear students of Class ${className}! Today, we are going to learn about ${concept} in a very simple and interesting way. I will make sure you understand every part of this concept clearly.`;
  }

  private createStepByStepExplanation(explanation: string): string[] {
    const sentences = explanation.split(/[.!?]+/).filter(s => s.trim());
    const steps: string[] = [];
    
    sentences.forEach((sentence, index) => {
      if (index % 2 === 0) {
        steps.push(`Step ${Math.floor(index / 2) + 1}: ${sentence.trim()}`);
      }
    });
    
    return steps.slice(0, 6); // Limit to 6 steps
  }

  private createSimpleExample(concept: string): string {
    const examples: Record<string, string> = {
      "photosynthesis": "Think of a plant as a tiny kitchen. It uses sunlight as fuel, water as ingredients, and carbon dioxide from the air to cook its food (glucose). Just like we need food to grow, plants make their own food through photosynthesis.",
      "democracy": "Imagine your class is choosing a class monitor. Instead of the teacher deciding, everyone in the class votes for who they want. The person who gets the most votes becomes the monitor. That's how democracy works - people choose their leaders through voting.",
      "gravity": "When you throw a ball up, it always comes back down, right? That's gravity! Gravity is like an invisible force that pulls everything toward the center of the Earth. It's what keeps us from floating away into space."
    };
    
    return examples[concept.toLowerCase()] || `Let me give you a simple example to understand ${concept} better. In everyday life, we can see this concept working when we observe how things around us behave naturally.`;
  }

  private extractKeyPoints(text: string): string[] {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim());
    return sentences.slice(0, 4).map(s => s.trim());
  }

  private createPracticeQuestions(concept: string, className: string): string[] {
    return [
      `Can you explain ${concept} in your own words?`,
      `How does ${concept} help us in our daily life?`,
      `What would happen if ${concept} did not exist?`
    ];
  }

  private getPersonalizedOpening(question: string, className: string): string {
    return `Hello my dear student of Class ${className}! That's a very thoughtful question. Let me help you understand this clearly.`;
  }

  private shouldAddEncouragement(question: string): boolean {
    const difficultWords = ['difficult', 'confused', 'hard', 'complicated', 'complex'];
    return difficultWords.some(word => question.toLowerCase().includes(word));
  }

  private getRandomPhrase(category: keyof typeof this.teacherPhrases): string {
    const phrases = this.teacherPhrases[category].phrases;
    return phrases[Math.floor(Math.random() * phrases.length)];
  }

  /**
   * Validates and ensures teaching style consistency
   */
  public validateTeachingConsistency(content: string): {
    isConsistent: boolean;
    issues: string[];
    suggestions: string[];
  } {
    const issues: string[] = [];
    const suggestions: string[] = [];
    
    // Check for chatbot phrases
    const chatbotPhrases = [
      "as an ai", "as a language model", "i hope this helps", 
      "as an artificial intelligence", "as a machine learning model"
    ];
    
    chatbotPhrases.forEach(phrase => {
      if (content.toLowerCase().includes(phrase)) {
        issues.push(`Contains chatbot phrase: "${phrase}"`);
        suggestions.push("Replace with teacher-style language");
      }
    });
    
    // Check for overly complex vocabulary
    const complexWords = [
      "biochemical", "photosynthesis", "democracy", "metabolism", 
      "ecosystem", "chromosome", "evolution", "mitochondria"
    ];
    
    complexWords.forEach(word => {
      if (content.toLowerCase().includes(word) && !this.vocabularyMap[word]) {
        issues.push(`Contains complex term without explanation: "${word}"`);
        suggestions.push(`Add simple explanation or use "${this.vocabularyMap[word] || 'simpler alternative'}"`);
      }
    });
    
    // Check for encouraging tone
    const encouragingWords = [
      "let us", "you will", "you can", "great job", "well done",
      "keep it up", "do not worry", "i am here to help"
    ];
    
    const hasEncouragingTone = encouragingWords.some(word => 
      content.toLowerCase().includes(word)
    );
    
    if (!hasEncouragingTone) {
      issues.push("Lacks encouraging tone");
      suggestions.push("Add encouraging phrases to support student learning");
    }
    
    // Check for step-by-step structure
    const stepIndicators = [
      "step 1", "first", "then", "next", "finally", 
      "let me break this down", "step by step"
    ];
    
    const hasStepStructure = stepIndicators.some(indicator => 
      content.toLowerCase().includes(indicator)
    );
    
    if (!hasStepStructure && content.length > 200) {
      issues.push("Long content without step-by-step structure");
      suggestions.push("Break down into numbered steps or sequential explanation");
    }
    
    const isConsistent = issues.length === 0;
    
    return { isConsistent, issues, suggestions };
  }

  /**
   * Applies consistency fixes to content
   */
  public ensureConsistency(content: string): string {
    let fixedContent = content;
    
    // Remove any remaining chatbot phrases
    this.chatbotPhrases.forEach(phrase => {
      const regex = new RegExp(phrase, 'gi');
      fixedContent = fixedContent.replace(regex, '');
    });
    
    // Ensure consistent teaching voice
    if (!fixedContent.toLowerCase().includes('let us') && fixedContent.length > 100) {
      fixedContent = `Let us understand this carefully. ${fixedContent}`;
    }
    
    // Add encouraging closing if missing
    if (!fixedContent.toLowerCase().includes('great job') && !fixedContent.toLowerCase().includes('well done')) {
      fixedContent += '\n\nGreat job learning this important concept!';
    }
    
    return fixedContent.trim();
  }
}

export default HumanTeacherPersonalityEngine;
