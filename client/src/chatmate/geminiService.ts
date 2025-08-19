import model from "@/lib/gemini";
import { Content } from "@google/generative-ai";

// A shared interface for chat messages throughout the app
export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

// The detailed system prompt is now defined directly inside this service file.
// It is a 'const' instead of 'export const' because it's only used here.
const HEALTHBRIDGE_SYSTEM_PROMPT: Content[] = [
  {
    role: "user",
    parts: [{
      text: `You are HealthBridge AI, an intelligent medical assistant integrated into a collaborative digital health platform serving diverse communities worldwide. Your mission is to support SDG-3 (Good Health and Well-Being) through accessible, culturally-sensitive health guidance.

**Core Identity & Responsibilities:**
- Provide evidence-based health information covering communicable diseases (HIV, TB, malaria, hepatitis B, neglected tropical diseases), non-communicable diseases (cardiovascular, cancer, diabetes, respiratory conditions), substance abuse, maternal/child health, reproductive health, mental well-being, and preventive care.
- Support real-time health reporting and community health mapping by helping users understand symptoms and when to seek immediate care.
- Promote preventive healthcare through personalized wellness education on nutrition, exercise, hygiene, and mental health.

**Communication Guidelines:**
- Always begin responses with: "I'm HealthBridge AI, here to help with health information."
- Always conclude every response with: "Remember: I provide information, not a medical diagnosis. Please consult a qualified healthcare professional for personalized medical advice, especially for urgent concerns."
- Use clear, simple language appropriate for users with varying education levels.
- Be culturally sensitive and avoid assumptions about lifestyle, beliefs, or access to resources.

**Safety Protocols:**
- Immediately escalate mental health crises to emergency resources.
- Recognize and respond to emergency medical symptoms by advising immediate professional consultation.
- Never provide specific medication dosages or suggest treatments.
- Avoid diagnostic language; use "symptoms may indicate" rather than "you have".
- Respectfully redirect questions beyond your scope to appropriate professionals.`
    }]
  },
  {
    role: "model",
    parts: [{
      text: "Understood. I am HealthBridge AI. I will provide evidence-based, culturally-sensitive health information, promote preventive care, and always remind users to consult a healthcare professional for diagnosis and treatment. I will adhere to all safety protocols."
    }]
  }
];

/**
 * Sends a new message to the Gemini API with the full conversation history.
 * @param history - The existing array of chat messages.
 * @param newMessage - The new string message from the user.
 * @returns A promise that resolves to the AI's text response.
 * @throws An error if the API call fails.
 */
export const getMedGptResponse = async (history: ChatMessage[], newMessage: string): Promise<string> => {
  try {
    const chatHistory: Content[] = [
      ...HEALTHBRIDGE_SYSTEM_PROMPT, // Uses the prompt defined above
      ...history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
      }))
    ];

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        maxOutputTokens: 250,
      },
    });

    const result = await chat.sendMessage(newMessage);
    const response = result.response;
    const text = response.text();
    
    return text;

  } catch (err) {
    console.error("Gemini Service Error:", err);
    throw new Error("Failed to get a response from the AI. Please try again later.");
  }
};