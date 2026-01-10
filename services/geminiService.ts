
import { GoogleGenAI } from "@google/genai";

// Fix: Update history parameter type to use Part array { text: string }[] instead of fixed tuple [{ text: string }]
export const getROS2Assistance = async (prompt: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) => {
  // Fix: Create a new GoogleGenAI instance right before making an API call to ensure it uses the most up-to-date API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: "You are an expert ROS 2 and Robotics Engineer. Help the user spawn robots in Gazebo. Provide clear code snippets in Python, URDF, or Bash. Focus on ROS 2 Humble/Iron/Jazzy conventions.",
        temperature: 0.7,
        thinkingConfig: { thinkingBudget: 4000 }
      }
    });
    
    // Fix: Directly access the .text property of the GenerateContentResponse object
    return response.text;
  } catch (error) {
    console.error("Error fetching Gemini response:", error);
    return "I'm sorry, I encountered an error while trying to process your request. Please ensure your environment is configured correctly.";
  }
};
