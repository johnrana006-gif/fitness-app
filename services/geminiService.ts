
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_PROMPTS } from "../constants";
import { GoalMode } from "../types";

const API_KEY = process.env.API_KEY || '';

export const analyzeFoodText = async (text: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following meal: "${text}"`,
    config: {
      systemInstruction: SYSTEM_PROMPTS.FOOD_ANALYSIS,
      responseMimeType: "application/json"
    },
  });
  
  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return { items: [] };
  }
};

export const analyzeFoodImage = async (base64Data: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType: 'image/jpeg' } },
        { text: "Estimate the calories and nutrition of the food in this image." }
      ]
    },
    config: {
      systemInstruction: SYSTEM_PROMPTS.FOOD_ANALYSIS,
      responseMimeType: "application/json"
    },
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return { items: [] };
  }
};

export const getCoachResponse = async (history: { role: 'user' | 'model', text: string }[], goal: GoalMode) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: SYSTEM_PROMPTS.COACHING(goal)
    }
  });

  // Simple way to handle history: send the last message as a string
  const lastMessage = history[history.length - 1].text;
  const response = await chat.sendMessage({ message: lastMessage });
  return response.text || "I'm here to support you!";
};
