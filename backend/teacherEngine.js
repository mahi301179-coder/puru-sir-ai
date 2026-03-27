const fetch = require("node-fetch");
const { cleanChapterName } = require("./utils");
const { getChapterContent } = require("./retriever");

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

async function aiCall(prompt) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2
    })
  });

  const data = await res.json();
  return data.choices[0].message.content;
}

async function generateChapter(rawTopic) {

  const topic = cleanChapterName(rawTopic);
  const content = getChapterContent(topic);

  return aiCall(`
You are generating NCERT textbook content.

STRICT RULES:
- Use ONLY the provided content
- DO NOT add external knowledge
- DO NOT create examples
- DO NOT explain beyond text
- DO NOT repeat sentences

FORMAT:
Title: ${topic}

Content:
${content}

Now refine this into:
- Clean paragraphs
- Logical structure
- Professional textbook tone
`);
}

async function answerDoubt(rawTopic, question) {

  const topic = cleanChapterName(rawTopic);
  const content = getChapterContent(topic);

  return aiCall(`
Answer using ONLY this NCERT content:

${content}

Question:
${question}

Rules:
- Answer must come only from content
- Keep it short
- No extra explanation
`);
}

module.exports = {
  generateChapter,
  answerDoubt
};
