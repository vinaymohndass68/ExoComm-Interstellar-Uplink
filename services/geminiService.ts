import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { AlienPersona } from '../types';

let chatSession: Chat | null = null;

// Initialize the AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const startAlienChat = (alien: AlienPersona) => {
  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: alien.systemInstruction,
      temperature: 0.9, // Higher temperature for more creative/alien responses
    },
  });
  return chatSession;
};

export const sendMessageToAlien = async function* (message: string): AsyncGenerator<string, void, unknown> {
  if (!chatSession) {
    throw new Error("Uplink not established. Select an alien frequency first.");
  }

  try {
    const resultStream = await chatSession.sendMessageStream({ message });
    
    for await (const chunk of resultStream) {
       const responseChunk = chunk as GenerateContentResponse;
       if (responseChunk.text) {
         yield responseChunk.text;
       }
    }
  } catch (error) {
    console.error("Transmission interruption:", error);
    yield "[CONNECTION LOST - SIGNAL INTERRUPTED]";
  }
};
