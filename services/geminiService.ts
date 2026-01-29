import { GoogleGenAI, Type } from '@google/genai';
import { PropertyData, GroundingChunk } from '../types';

// NOTE: process.env.API_KEY is injected by the environment.
const apiKey = process.env.API_KEY;

export const researchProperty = async (address: string): Promise<{ data: PropertyData | null; sources: string[] }> => {
  if (!apiKey) {
    console.error("No API Key found");
    throw new Error("API Key missing");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const systemInstruction = `You are a skeptical, data-driven real estate analyst. 
  Your goal is to find hard data about a property and expose potential downsides.
  Do not use flowery language. Be direct.
  If specific data (like exact sold price) is not found, give the best estimate or range found.`;

  const prompt = `Research the residential property at: "${address}".
  
  I need the following specific data points:
  1. Estimated current market value.
  2. Last sold price and date (if available).
  3. Price per square foot relative to the neighborhood average.
  4. Market trend (Up, Down, Flat) for this area.
  5. School district rating (summarize as X/10 or similar).
  6. Walk Score or walkability description.
  7. 3-4 Comparable sales in the area (Address, Price, Date, Beds/Baths).
  8. Any red flags (e.g., flood zone, high crime area, decreasing values, tax liens, bad HOA reputation).
  9. A short, brutal summary of the property's financial viability.

  Return the result as a structured JSON object.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedValue: { type: Type.STRING },
            lastSoldPrice: { type: Type.STRING },
            lastSoldDate: { type: Type.STRING },
            pricePerSqFt: { type: Type.STRING },
            marketTrend: { type: Type.STRING, enum: ['Up', 'Down', 'Flat', 'Unknown'] },
            schoolRating: { type: Type.STRING },
            walkScore: { type: Type.STRING },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            comparables: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  address: { type: Type.STRING },
                  soldPrice: { type: Type.STRING },
                  soldDate: { type: Type.STRING },
                  details: { type: Type.STRING }
                }
              }
            },
            summary: { type: Type.STRING }
          }
        }
      }
    });

    const resultText = response.text;
    
    // Extract sources if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] || [];
    const sources = groundingChunks
      .map(chunk => chunk.web?.uri)
      .filter((uri): uri is string => !!uri);

    if (!resultText) {
      throw new Error("Empty response from AI");
    }

    const data = JSON.parse(resultText) as PropertyData;
    return { data, sources: [...new Set(sources)] };

  } catch (error) {
    console.error("Error researching property:", error);
    return { data: null, sources: [] };
  }
};

export const askTaxQuestion = async (question: string): Promise<string> => {
    if (!apiKey) return "API Key missing.";
    const ai = new GoogleGenAI({ apiKey });
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Answer this real estate tax question accurately and simply for a regular homebuyer. No disclaimer fluff. Question: ${question}`,
             config: {
                 systemInstruction: "You are a tax expert. Be concise. Use examples.",
             }
        });
        return response.text || "Could not generate an answer.";
    } catch (e) {
        console.error(e);
        return "Error fetching answer. Please try again.";
    }
}
