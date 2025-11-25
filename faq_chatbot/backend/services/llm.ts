import { GoogleGenerativeAI } from "@google/generative-ai";
import { GEMINI_API_KEY } from "../config";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || "");

export const generateResponse = async (prompt: string, audioData?: Buffer, mimeType?: string): Promise<{ reply: string; transcription?: string }> => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error("Gemini API Key is missing.");
    }
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); 

    let parts: any[] = [];
    let transcription: string | undefined;
    
    if (audioData && mimeType) {
      // First, get transcription
      const transcriptionParts = [
        {
          inlineData: {
            data: audioData.toString("base64"),
            mimeType: mimeType
          }
        },
        { text: "Transcribe this audio exactly. Only return the transcription, nothing else." }
      ];
      
      try {
        const transcriptionResult = await model.generateContent(transcriptionParts);
        const transcriptionResponse = await transcriptionResult.response;
        transcription = transcriptionResponse.text().trim();
      } catch (e) {
        console.error("Transcription failed:", e);
        transcription = "[Could not transcribe audio]";
      }
      
      // Then, generate response
      parts.push({
        inlineData: {
          data: audioData.toString("base64"),
          mimeType: mimeType
        }
      });
      parts.push({ text: prompt || "Listen to this audio and respond naturally." });
    } else {
      parts.push({ text: prompt });
    }

    const result = await model.generateContent(parts);
    const response = await result.response;
    const text = response.text();
    return { reply: text, transcription };
  } catch (error) {
    console.error("Error generating response from Gemini:", error);
    return { reply: "Sorry, I am having trouble connecting to my brain right now." };
  }
};
