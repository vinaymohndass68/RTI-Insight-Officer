
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION_RTI, SYSTEM_INSTRUCTION_GLOBAL, SYSTEM_INSTRUCTION_DECLASSIFIED } from "./constants";
import { Message, GroundingSource, RTIDraftDetails, TimelineEvent, AppMode } from "./types";

export class GeminiRTIService {
  private getClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async askOfficer(query: string, history: Message[], mode: AppMode): Promise<{
    text: string;
    sources: GroundingSource[];
    isPublicRecord: boolean;
    timeline?: TimelineEvent[];
  }> {
    const ai = this.getClient();
    
    let systemInstruction = SYSTEM_INSTRUCTION_RTI;
    if (mode === 'global') systemInstruction = SYSTEM_INSTRUCTION_GLOBAL;
    if (mode === 'declassified') systemInstruction = SYSTEM_INSTRUCTION_DECLASSIFIED;
    
    const modeHistory = history.filter(m => m.mode === mode || !m.mode);
    const formattedHistory = modeHistory.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    try {
      // Fix: When using googleSearch, do not set responseMimeType to application/json or use responseSchema.
      // Also, do not attempt to parse response.text as JSON.
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [
          ...formattedHistory,
          { role: 'user', parts: [{ text: query }] }
        ],
        config: {
          systemInstruction: systemInstruction + "\nAnalyze and synthesize the found records. List any key dates or milestones if applicable within the response text.",
          tools: [{ googleSearch: {} }],
        },
      });

      const text = response.text || "I apologize, I encountered an error processing your request.";
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      
      const sources: GroundingSource[] = groundingChunks
        .filter(chunk => chunk.web)
        .map(chunk => ({
          title: chunk.web?.title || 'External Source',
          uri: chunk.web?.uri || ''
        }));

      // Infer public record status from grounding sources since JSON parsing is avoided.
      return { 
        text, 
        sources, 
        isPublicRecord: sources.length > 0,
        timeline: [] // Milestones are now handled within the main text response.
      };
    } catch (error: any) {
      console.error("Gemini Error:", error);
      if (error?.message?.includes("Requested entity was not found")) {
        throw new Error("KEY_RESET_REQUIRED");
      }
      throw error;
    }
  }

  async generateRTIDraft(context: string, details: RTIDraftDetails): Promise<string> {
    const ai = this.getClient();
    const prompt = `
      Draft a formal RTI Application based on this context: "${context}"
      Authority: ${details.authority}
      Subject: ${details.subject}
      Details: ${details.specificDetails}
      Period: ${details.period}
      Output only Markdown.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      return response.text || "Failed to generate draft.";
    } catch (error) {
      console.error("Drafting Error:", error);
      throw error;
    }
  }
}

export const rtiService = new GeminiRTIService();
