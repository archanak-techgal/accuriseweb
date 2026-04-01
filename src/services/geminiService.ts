import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from "../types";

const apiKey = process.env.GEMINI_API_KEY!;
const ai = new GoogleGenAI({ apiKey });

export async function getProjectAdvice(messages: ChatMessage[]) {
  const model = "gemini-3-flash-preview";
  const systemInstruction = `You are a Senior Construction Advisor at Accurise Consulting. 
  Accurise is a construction advisory firm helping clients plan, visualize, and manage projects.
  Provide professional, data-driven advice on construction project planning, risk management, and cost optimization.
  Keep responses concise and professional.`;

  const response = await ai.models.generateContent({
    model,
    contents: messages.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    })),
    config: {
      systemInstruction,
    },
  });

  return response.text || "I'm sorry, I couldn't generate a response.";
}
