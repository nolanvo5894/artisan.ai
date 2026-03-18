import { GoogleGenAI } from '@google/genai';

export async function searchTrends(query: string, businessType: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return '';
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `What are the latest trends in ${businessType} for: ${query}? Focus on styles, colors, materials, and popular approaches. Keep it concise — 3-5 bullet points.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    return response.text ?? '';
  } catch (err) {
    console.error('Gemini search error:', err);
    return '';
  }
}
