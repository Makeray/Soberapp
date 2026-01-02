
import { GoogleGenAI } from "@google/genai";
import { DayLog, LogStatus } from "./types.ts";

export async function getSobrietyInsights(logs: DayLog[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const soberCount = logs.filter(l => l.status === LogStatus.SOBER).length;
  const drankCount = logs.filter(l => l.status === LogStatus.DRANK).length;
  const total = soberCount + drankCount;
  const ratio = total > 0 ? Math.round((soberCount / total) * 100) : 0;

  const prompt = `Пользователь ведет трекер алкоголя. 
  Данные: Всего дней отмечено: ${total}, Трезвых дней: ${soberCount}, Срывов: ${drankCount}, Процент трезвости: ${ratio}%.
  Дай один короткий, научно обоснованный медицинский факт или совет (максимум 2-3 предложения), основываясь на этой статистике. Будь краток и профессионален.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.5,
      },
    });

    return response.text || "Продолжайте фиксировать данные для более глубокого анализа.";
  } catch (error) {
    console.error("AI Insight error:", error);
    return "Старайтесь придерживаться выбранного пути. Стабильность — залог успеха.";
  }
}
