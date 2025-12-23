
import { GoogleGenAI, Type } from "@google/genai";
import { IPODetails, GroundingSource, AnalysisResult } from "../types";

const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const fetchIPOData = async (): Promise<{ ipos: IPODetails[], sources: GroundingSource[] }> => {
  const ai = getAiClient();
  const currentDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  try {
    const searchPrompt = `
      Search for the latest IPOs in India (Mainboard and SME) as of ${currentDate}.
      Check Chittorgarh, IPO Watch, and BSE/NSE.
      
      CRITICAL DATA POINTS NEEDED:
      1. Segment: Is it Mainboard or SME?
      2. Status: Open, Upcoming, Closed, or Listed.
      3. Subscription Ratio: What is the current subscription status for Retail, QIB, NII, and Total? (e.g., 2.5x).
      4. Standard Details: Dates, Price Band, Issue Size, Lot Size, and current GMP.

      Provide a detailed report on at least 8-10 active or recent companies.
    `;

    const searchResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const rawSearchText = searchResponse.text || "";
    const sources: GroundingSource[] = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Financial Source",
      uri: chunk.web?.uri || "#"
    })) || [];

    const parserPrompt = `
      Extract the IPO data from the provided text into a JSON array.
      If subscription data is missing for upcoming/listed, set them to "N/A" or "0.00x".
      
      JSON SCHEMA:
      Array<{
        "name": string,
        "segment": "Mainboard" | "SME",
        "status": "Open" | "Upcoming" | "Closed" | "Listed",
        "openDate": string,
        "closeDate": string,
        "priceBand": string,
        "lotSize": string,
        "issueSize": string,
        "gmp": string,
        "subscriptionRatio": {
          "retail": string,
          "qib": string,
          "nii": string,
          "total": string
        },
        "description": string
      }>

      TEXT CONTENT:
      ${rawSearchText}
    `;

    const parseResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: parserPrompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    return { 
      ipos: JSON.parse(parseResponse.text.trim()), 
      sources 
    };
  } catch (error) {
    console.error("fetchIPOData error:", error);
    throw error;
  }
};

export const analyzeIPO = async (companyName: string): Promise<AnalysisResult> => {
  const ai = getAiClient();
  const prompt = `
    Conduct a deep-dive investment analysis for ${companyName} IPO.
    Research latest financials, sector growth, and management.
    Provide:
    1. A summary verdict.
    2. A numerical probability score (0-100) representing the likelihood of positive listing gains and long-term value.
    3. A verdict (Strong Apply, Apply, Neutral, Avoid).
    4. Lists of specific strengths and risks.
  `;
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          probabilityScore: { type: Type.NUMBER },
          verdict: { type: Type.STRING },
          details: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              risks: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        },
        required: ["summary", "probabilityScore", "verdict", "details"]
      }
    },
  });

  return JSON.parse(response.text.trim());
};
