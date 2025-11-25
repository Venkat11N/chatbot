import { GoogleGenerativeAI } from "@google/generative-ai";
import { GEMINI_API_KEY } from "./config";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || "");

async function listModels() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    // There isn't a direct listModels method on the client instance in some versions, 
    // but we can try to just run a simple prompt on a known model or use the API directly if needed.
    // Actually, the SDK usually doesn't expose listModels directly on the main class in all versions.
    // Let's try to just run a test on 'gemini-pro' and 'gemini-1.5-flash' to see which one works.
    
    console.log("Testing gemini-1.5-flash...");
    try {
        const m1 = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        await m1.generateContent("Test");
        console.log("SUCCESS: gemini-1.5-flash is working.");
    } catch (e: any) {
        console.log("FAILED: gemini-1.5-flash", e.message);
    }

    console.log("Testing gemini-pro...");
    try {
        const m2 = genAI.getGenerativeModel({ model: "gemini-pro" });
        await m2.generateContent("Test");
        console.log("SUCCESS: gemini-pro is working.");
    } catch (e: any) {
        console.log("FAILED: gemini-pro", e.message);
    }
    
    if (GEMINI_API_KEY === "your_actual_api_key_here") {
        console.error("CRITICAL: You have not replaced the placeholder API key in .env!");
    } else if (!GEMINI_API_KEY) {
        console.error("CRITICAL: GEMINI_API_KEY is missing or empty.");
    } else {
        console.log("API Key loaded: " + GEMINI_API_KEY.substring(0, 5) + "...");
    }

  } catch (error) {
    console.error("Error:", error);
  }
}

listModels();
