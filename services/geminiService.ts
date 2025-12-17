import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION, MOCK_BUNDLES } from "../constants";

let aiClient: GoogleGenAI | null = null;

const getClient = () => {
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return aiClient;
};

export const sendMessageToGemini = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[]
): Promise<string> => {
  try {
    const client = getClient();
    const model = 'gemini-2.5-flash-lite';

    const chat = client.chats.create({
      model: model,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
      history: history,
    });

    const response: GenerateContentResponse = await chat.sendMessage({ message });
    
    return response.text || "Sorry, I'm having trouble connecting to the network right now.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm currently offline (API Key issue or Network error). Please try again later, Bossu.";
  }
};

export const getRecommendedBundles = async (userContext?: string): Promise<string[]> => {
  try {
    const client = getClient();
    const model = 'gemini-2.5-flash-lite';
    
    const context = userContext || "someone looking for good value data deals with no expiry";
    
    // Prepare concise bundle list for the prompt
    const bundleList = MOCK_BUNDLES.map(b => ({ 
        id: b.id, 
        name: b.name, 
        data: b.dataAmount, 
        price: b.price, 
        validity: b.validity,
        category: b.category
    }));

    const prompt = `
      Context: ${context}
      Available Bundles: ${JSON.stringify(bundleList)}
      
      Task: Select the top 3 best matching bundles for this user profile from the list.
      Output: A JSON array of strings containing ONLY the 'id' of the selected bundles.
      Example: ["mtn-1", "tel-2", "at-3"]
      Do not format as markdown. Return only the raw JSON array.
    `;

    const response = await client.models.generateContent({
      model: model,
      contents: prompt,
    });
    
    const text = response.text || "[]";
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    try {
        const ids = JSON.parse(cleanText);
        return Array.isArray(ids) ? ids : [];
    } catch (e) {
        return [];
    }
  } catch (error) {
    console.error("Recommendation Error:", error);
    return [];
  }
};