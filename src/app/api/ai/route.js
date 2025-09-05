import OpenAI from "openai";

// Gemini AI (Google Generative Language API)
const GEMINI_API_KEY = process.env["GEMINI_API_KEY"];

async function geminiGenerateContent(prompt) {
  console.log("[Gemini API] Request prompt:", prompt);
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );
  console.log("[Gemini API] Response status:", response.status);
  const data = await response.json();
  console.log("[Gemini API] Response data:", data);
  return data;
}

const formalExample = {
  japanese: [
    { word: "日本", reading: "にほん" },
    { word: "に" },
    { word: "住んで", reading: "すんで" },
    { word: "います" },
    { word: "か" },
    { word: "?" },
  ],
  grammarBreakdown: [
    {
      english: "Do you live in Japan?",
      japanese: [
        { word: "日本", reading: "にほん" },
        { word: "に" },
        { word: "住んで", reading: "すんで" },
        { word: "います" },
        { word: "か" },
        { word: "?" },
      ],
      chunks: [
        {
          japanese: [{ word: "日本", reading: "にほん" }],
          meaning: "Japan",
          grammar: "Noun",
        },
        {
          japanese: [{ word: "に" }],
          meaning: "in",
          grammar: "Particle",
        },
        {
          japanese: [{ word: "住んで", reading: "すんで" }, { word: "います" }],
          meaning: "live",
          grammar: "Verb + て form + います",
        },
        {
          japanese: [{ word: "か" }],
          meaning: "question",
          grammar: "Particle",
        },
        {
          japanese: [{ word: "?" }],
          meaning: "question",
          grammar: "Punctuation",
        },
      ],
    },
  ],
};

const casualExample = {
  japanese: [
    { word: "日本", reading: "にほん" },
    { word: "に" },
    { word: "住んで", reading: "すんで" },
    { word: "いる" },
    { word: "の" },
    { word: "?" },
  ],
  grammarBreakdown: [
    {
      english: "Do you live in Japan?",
      japanese: [
        { word: "日本", reading: "にほん" },
        { word: "に" },
        { word: "住んで", reading: "すんで" },
        { word: "いる" },
        { word: "の" },
        { word: "?" },
      ],
      chunks: [
        {
          japanese: [{ word: "日本", reading: "にほん" }],
          meaning: "Japan",
          grammar: "Noun",
        },
        {
          japanese: [{ word: "に" }],
          meaning: "in",
          grammar: "Particle",
        },
        {
          japanese: [{ word: "住んで", reading: "すんで" }, { word: "いる" }],
          meaning: "live",
          grammar: "Verb + て form + いる",
        },
        {
          japanese: [{ word: "の" }],
          meaning: "question",
          grammar: "Particle",
        },
        {
          japanese: [{ word: "?" }],
          meaning: "question",
          grammar: "Punctuation",
        },
      ],
    },
  ],
};

export async function GET(req) {
  // WARNING: Do not expose your keys
  // WARNING: If you host publicly your project, add an authentication layer to limit the consumption of ChatGPT resources

  const speech = req.nextUrl.searchParams.get("speech") || "formal";
  const speechExample = speech === "formal" ? formalExample : casualExample;
  // Compose prompt for Gemini
  const question = req.nextUrl.searchParams.get("question") || "Have you ever been to Japan?";
  const prompt = `You are a Japanese language teacher.\nYour student asks you how to say something from English to Japanese.\nYou should respond with:\n- english: the english version ex: \"Do you live in Japan?\"\n- japanese: the japanese translation split into words ex: ${JSON.stringify(speechExample.japanese)}\n- grammarBreakdown: an explanation of the grammar structure per sentence ex: ${JSON.stringify(speechExample.grammarBreakdown)}\nYou always respond with a JSON object with the following format: {\n  \"english\": \"\",\n  \"japanese\": [{\n    \"word\": \"\",\n    \"reading\": \"\"\n  }],\n  \"grammarBreakdown\": [{\n    \"english\": \"\",\n    \"japanese\": [{\n      \"word\": \"\",\n      \"reading\": \"\"\n    }],\n    \"chunks\": [{\n      \"japanese\": [{\n        \"word\": \"\",\n        \"reading\": \"\"\n      }],\n      \"meaning\": \"\",\n      \"grammar\": \"\"\n    }]\n  }]\n}\nHow to say ${question} in Japanese in ${speech} speech?`;
  const geminiResponse = await geminiGenerateContent(prompt);
  // Gemini returns a different structure, so extract the text
  let result = {};
  try {
    let text = geminiResponse.candidates?.[0]?.content?.parts?.[0]?.text;
    console.log("[Gemini API] Extracted text:", text);
    if (text && text.startsWith('```json')) {
      text = text.replace(/^```json|```$/g, '').trim();
    }
    result = JSON.parse(text);
  } catch (e) {
    console.error("[Gemini API] Failed to parse response:", e, geminiResponse);
    result = { error: "Failed to parse Gemini response", raw: geminiResponse };
  }
  console.log("[Gemini API] Final result:", result);
  return Response.json(result);
}
