import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not set in environment variables");
}

export const ai = new GoogleGenAI({ apiKey });

export const generateStory = async (category: string, language: string, customPrompt?: string) => {
  let langInstruction = "";

  if (language === "hindi") {
    langInstruction = "Write the story completely in Hindi.";
  } else if (language === "hinglish") {
    langInstruction = "Write the story in Hinglish (Hindi + English mix).";
  } else {
    langInstruction = "Write the story in simple English.";
  }

  const prompt = `Write a magical and engaging kids story. 
Category: ${category}. 
${customPrompt ? `Include these ideas: ${customPrompt}.` : ""}
Include a clear moral lesson at the end. 
Length: 2000-2500 characters. 
${langInstruction}
Make it very descriptive and suitable for children.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        temperature: 0.8,
        topP: 0.95,
      }
    });

    return response.text || "Oops! The magic failed. Please try again.";
  } catch (error) {
    console.error("Error generating story:", error);
    throw error;
  }
};
