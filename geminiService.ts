
import { GoogleGenAI } from "@google/genai";
import { DayLog, LogStatus } from "./types";

// Always use the API key directly from process.env.API_KEY as per GenAI guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getSobrietyInsights(logs: DayLog[]) {
  const soberCount = logs.filter(l => l.status === LogStatus.SOBER).length;
  const drankCount = logs.filter(l => l.status === LogStatus.DRANK).length;
  
  const summary = `Stats: Sober days: ${soberCount}, Drinking days: ${drankCount}. History: ${logs.slice(-30).map(l => `${l.date}: ${l.status}`).join(', ')}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this alcohol consumption pattern and provide a supportive, medical-science based insight (max 3 sentences). Be encouraging and non-judgmental. ${summary}`,
    config: {
      temperature: 0.7,
      topP: 0.9,
    },
  });

  return response.text || "Keep focusing on your health goals! Every sober day is a win.";
}
