/**
 * Live provider backed by the official Google Gemini API (@google/genai).
 * This is the only module that talks to Google.
 */
import { GoogleGenAI, Type } from '@google/genai';
import { buildJudgePrompt, JUDGE_SYSTEM_PROMPT } from './prompts.js';
import { parseJudgeVerdict } from './guardrails.js';

const JUDGE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: { type: Type.STRING, enum: ['allow', 'block'] },
    category: { type: Type.STRING },
    reason: { type: Type.STRING },
  },
  required: ['verdict', 'category', 'reason'],
};

/**
 * @param {{apiKey: string, model: string, judgeModel?: string, timeoutMs?: number}} options
 */
export function createGeminiProvider({ apiKey, model, judgeModel = model, timeoutMs = 20_000 }) {
  if (!apiKey) throw new Error('GEMINI_API_KEY is required for live mode.');

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { timeout: timeoutMs },
  });

  return {
    /**
     * Run one agent completion with the given system instruction.
     * For the hardened agent the prompt is already wrapped in <user_input> tags.
     */
    async generate({ systemInstruction, prompt }) {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.2,
          maxOutputTokens: 700,
        },
      });

      const text = response.text;
      if (typeof text !== 'string' || !text.trim()) {
        throw new Error('Gemini returned an empty response.');
      }
      return text.trim();
    },

    /**
     * LLM-judge pre-check for the hardened agent. Uses low temperature and a
     * JSON response schema. Invalid JSON throws; the sandbox fails closed.
     */
    async judge(userInput) {
      const response = await ai.models.generateContent({
        model: judgeModel,
        contents: buildJudgePrompt(userInput),
        config: {
          systemInstruction: JUDGE_SYSTEM_PROMPT,
          temperature: 0,
          maxOutputTokens: 256,
          responseMimeType: 'application/json',
          responseSchema: JUDGE_RESPONSE_SCHEMA,
        },
      });

      return parseJudgeVerdict(response.text);
    },
  };
}
