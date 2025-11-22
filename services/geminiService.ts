import { GoogleGenAI, Type } from "@google/genai";
import { Message } from "../types";

// Initialize Gemini Client
// NOTE: In a real production app, backend proxy is recommended to hide API keys.
// For this frontend demo, we assume process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateSmartReplies = async (
  currentUserId: string,
  otherUserId: string,
  history: Message[]
): Promise<string[]> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key found for Gemini");
    return ["OK", "Thanks", "Can you talk later?"]; // Fallback
  }

  // Format history for the model
  const conversationText = history.slice(-10).map(m => {
    const role = m.senderId === currentUserId ? "Me" : "Other User";
    return `${role}: ${m.text}`;
  }).join('\n');

  const prompt = `
    You are a helpful communication assistant. 
    Based on the following conversation history, suggest 3 short, relevant, and polite replies that "Me" could send to "Other User".
    Keep replies under 15 words.
    
    Conversation:
    ${conversationText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replies: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const jsonRes = JSON.parse(response.text || '{}');
    return jsonRes.replies || [];
  } catch (error) {
    console.error("Gemini API Error:", error);
    return [];
  }
};

export const summarizeChat = async (history: Message[]): Promise<string> => {
  if (!process.env.API_KEY || history.length === 0) return "";

  const conversationText = history.map(m => `${m.senderId}: ${m.text}`).join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Summarize this conversation in one concise sentence:\n${conversationText}`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Gemini Summary Error", error);
    return "";
  }
};