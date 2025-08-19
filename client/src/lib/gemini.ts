import { GoogleGenerativeAI } from "@google/generative-ai";


const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;


if (!apiKey) {
  throw new Error("Missing Google Gemini API key. Please add NEXT_PUBLIC_GEMINI_API_KEY to your .env.local file.");
}


const genAI = new GoogleGenerativeAI(apiKey);


const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });


export default model;