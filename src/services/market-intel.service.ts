
import { Injectable } from '@angular/core';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';

@Injectable({
  providedIn: 'root'
})
export class MarketIntelService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env['API_KEY']! });
  }

  // Feature 1: Scan the web for real-time XAUUSD sentiment
  async scanMarketSentiment(): Promise<{ text: string; sources: any[] }> {
    try {
      const model = 'gemini-2.5-flash';
      const prompt = `
        You are "Dark Killer", an elite XAUUSD (Gold) trader.
        Perform a Deep Web Scan (Google Search) for the latest news affecting Gold prices RIGHT NOW (last 24 hours).
        Focus on: Fed speeches, CPI/PPI data, Geopolitics, and DXY strength.
        
        Output format:
        1. "MARKET MOOD": Bullish / Bearish / Sideways (in Capital Letters).
        2. "INTEL REPORT": A short, aggressive summary of the news in Thai (Slang/Trader style).
        3. "WATCH OUT": Key levels or news events coming up.
      `;

      const response = await this.ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        }
      });

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks.map((chunk: any) => chunk.web).filter((w: any) => w);

      return {
        text: response.text || 'Encryption failed. No intel retrieved.',
        sources: sources
      };
    } catch (error) {
      console.error('Sentiment Scan Error:', error);
      throw error;
    }
  }

  // Feature 2: Analyze Chart Image
  async analyzeChart(imageBase64: string): Promise<string> {
    try {
      const model = 'gemini-2.5-flash';
      
      const imagePart = {
        inlineData: {
          mimeType: 'image/png', // Assuming PNG, but API handles others well if base64 is correct
          data: imageBase64
        }
      };

      const prompt = `
        You are "Dark Killer", the legendary XAUUSD sniper. 
        Analyze this chart image with extreme precision. 
        
        Your Mission: Find the "Kill Zone".
        
        Output exactly in this format (Use Thai language for descriptions, aggressive trader style):
        
        [SIGNAL STATUS]: 🟢 LONG or 🔴 SHORT or ⚪ WAIT
        
        🎯 **ENTRY (จุดเข้าฆ่า):** [Specific Price]
        🛑 **STOP LOSS (ยอมแพ้):** [Specific Price]
        💰 **TAKE PROFIT 1 (เก็บศพ 1):** [Specific Price]
        💰 **TAKE PROFIT 2 (เก็บศพ 2):** [Specific Price]
        
        💀 **LOGIC (เหตุผลสังหาร):**
        [Explain technical reasons: Support/Resistance, Trendline, Supply/Demand, Candle Pattern. Be brief and sharp.]
        
        ⚠️ **RISK (ความเสี่ยง):** [Low/Medium/High]
      `;

      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: model,
        contents: {
          parts: [imagePart, { text: prompt }]
        }
      });

      return response.text;
    } catch (error) {
      console.error('Chart Analysis Error:', error);
      return 'SYSTEM FAILURE: Could not analyze chart image.';
    }
  }
}
