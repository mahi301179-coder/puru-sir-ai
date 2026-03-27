/**
 * Test and Validation for Human Teacher Personality Engine
 */

import HumanTeacherPersonalityEngine from '../services/humanTeacherPersonalityEngine';

// Test cases to validate the teacher personality transformation
const testCases = [
  {
    name: "Photosynthesis Explanation",
    input: "Photosynthesis is a biochemical process through which plants synthesize glucose using sunlight, water, and carbon dioxide.",
    expectedTransformation: "Should contain simpler language and teacher phrases"
  },
  {
    name: "Chatbot Response",
    input: "As an AI model, I can explain that democracy is a system of government where power belongs to the people. I hope this helps.",
    expectedTransformation: "Should remove AI references and sound like a teacher"
  },
  {
    name: "Complex Scientific Topic",
    input: "The mitochondria is the powerhouse of the cell, responsible for cellular respiration and ATP production through oxidative phosphorylation.",
    expectedTransformation: "Should simplify complex terms and add examples"
  }
];

export function runTeacherPersonalityTests() {
  const engine = HumanTeacherPersonalityEngine.getInstance();
  const results: any[] = [];

  console.log("🧑‍🏫 Testing Human Teacher Personality Engine...\n");

  testCases.forEach((testCase, index) => {
    console.log(`Test ${index + 1}: ${testCase.name}`);
    console.log(`Input: ${testCase.input}`);
    
    const transformed = engine.transformToTeacherVoice(testCase.input);
    console.log(`Output: ${transformed}`);
    
    // Validate transformation
    const hasTeacherPhrases = /let us|think about|let me explain|you are|great job/i.test(transformed);
    const hasNoChatbotPhrases = !/as an ai|as a language model|i hope this helps/i.test(transformed);
    const hasSimplerLanguage = transformed.length > testCase.input.length * 0.8; // Should be more detailed but not too long
    
    const passed = hasTeacherPhrases && hasNoChatbotPhrases && hasSimplerLanguage;
    
    results.push({
      test: testCase.name,
      passed,
      hasTeacherPhrases,
      hasNoChatbotPhrases,
      hasSimplerLanguage
    });
    
    console.log(`✅ Passed: ${passed}`);
    console.log(`   - Has teacher phrases: ${hasTeacherPhrases}`);
    console.log(`   - No chatbot phrases: ${hasNoChatbotPhrases}`);
    console.log(`   - Appropriate length: ${hasSimplerLanguage}`);
    console.log('');
  });

  // Test structured lesson creation
  console.log("Testing Structured Lesson Creation...");
  const structuredLesson = engine.createStructuredLesson(
    "Photosynthesis",
    "Photosynthesis is the process by which plants make their own food using sunlight.",
    "10"
  );
  
  const hasRequiredFields = structuredLesson.conceptTitle && 
                           structuredLesson.friendlyIntroduction && 
                           structuredLesson.stepByStepExplanation.length > 0 &&
                           structuredLesson.simpleExample;
  
  results.push({
    test: "Structured Lesson Creation",
    passed: hasRequiredFields,
    hasConceptTitle: !!structuredLesson.conceptTitle,
    hasFriendlyIntroduction: !!structuredLesson.friendlyIntroduction,
    hasStepByStep: structuredLesson.stepByStepExplanation.length > 0,
    hasSimpleExample: !!structuredLesson.simpleExample
  });
  
  console.log(`✅ Structured Lesson: ${hasRequiredFields}`);
  console.log('');

  // Test chat response transformation
  console.log("Testing Chat Response Transformation...");
  const chatResponse = engine.transformChatResponse(
    "What is photosynthesis?",
    "Photosynthesis is how plants make food using sunlight.",
    "10"
  );
  
  const hasPersonalizedOpening = /hello my dear|class 10/i.test(chatResponse);
  const isTeacherLike = /let me|i will|you will/i.test(chatResponse);
  
  results.push({
    test: "Chat Response Transformation",
    passed: hasPersonalizedOpening && isTeacherLike,
    hasPersonalizedOpening,
    isTeacherLike
  });
  
  console.log(`✅ Chat Response: ${hasPersonalizedOpening && isTeacherLike}`);
  console.log('');

  // Summary
  const passedTests = results.filter(r => r.passed).length;
  const totalTests = results.length;
  
  console.log("📊 Test Summary:");
  console.log(`Passed: ${passedTests}/${totalTests}`);
  console.log(`Success Rate: ${((passedTests/totalTests) * 100).toFixed(1)}%`);
  
  if (passedTests === totalTests) {
    console.log("🎉 All tests passed! Human Teacher Personality Engine is working correctly.");
  } else {
    console.log("⚠️ Some tests failed. Please review the implementation.");
  }
  
  return results;
}

// Export for use in development
export default runTeacherPersonalityTests;
