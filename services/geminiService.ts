import { GoogleGenAI, Type } from "@google/genai";
import { MOCK_PRODUCTS } from '../constants';
import { AIReply } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const modelName = 'gemini-2.5-flash';

export const getGeminiRecommendation = async (userQuery: string, chatHistory: string[]): Promise<AIReply> => {
  if (!apiKey) {
    return {
      reply: "I'm sorry, I can't connect to my brain right now (API Key missing). But please browse our collection!",
      recommendedIds: []
    };
  }

  // Create a simplified inventory string to save tokens and avoid clutter
  const inventoryContext = MOCK_PRODUCTS.map(p => 
    `ID: ${p.id}, Name: ${p.name}, Series: ${p.series}, Category: ${p.category}, Price: $${p.price}`
  ).join('\n');

  const systemPrompt = `
    You are "Neko-chan", a helpful and enthusiastic anime shop assistant for "NekoNoHako".
    Your goal is to help users find anime merchandise from the provided inventory.
    
    Inventory:
    ${inventoryContext}
    
    Rules:
    1. Be friendly, slightly enthusiastic (use occasional anime emoji like ✨, 🌸, 🔥), but professional.
    2. Analyze the user's request and match it to items in the inventory.
    3. If they ask for a series not in stock, suggest something similar or say we don't have it yet.
    4. Return your response in strict JSON format.
    5. 'recommendedIds' should be an array of numbers corresponding to the product IDs that match the query.
    6. 'reply' should be your conversational text response.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: `History: ${chatHistory.join('\n')}\nUser: ${userQuery}`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                recommendedIds: {
                    type: Type.ARRAY,
                    items: { type: Type.INTEGER }
                },
                reply: {
                    type: Type.STRING
                }
            }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const parsed = JSON.parse(text) as AIReply;
    return parsed;

  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      reply: "Gomen nasai! (I'm sorry!) I had a bit of a glitch processing that. Could you try asking again?",
      recommendedIds: []
    };
  }
};
