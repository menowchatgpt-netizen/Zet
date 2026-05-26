/**
 * Gemini wrapper.
 *
 * Two entry points:
 *   - chat()      — streams a conversational reply.
 *   - generate()  — single-shot, deterministic-ish JSON generation.
 */
import {
  GoogleGenerativeAI,
  HarmBlockThreshold,
  HarmCategory,
  type Content,
  type GenerativeModel,
} from '@google/generative-ai';

import { env } from '@/config/env';
import type { ChatMessage } from '@/types/chat';

let _client: GoogleGenerativeAI | null = null;
const getClient = (): GoogleGenerativeAI => {
  if (_client) return _client;
  if (!env.gemini.apiKey) {
    throw new Error(
      'EXPO_PUBLIC_GEMINI_API_KEY is missing. Get a free key at https://aistudio.google.com/app/apikey',
    );
  }
  _client = new GoogleGenerativeAI(env.gemini.apiKey);
  return _client;
};

const safetySettings = [
  HarmCategory.HARM_CATEGORY_HARASSMENT,
  HarmCategory.HARM_CATEGORY_HATE_SPEECH,
  HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
  HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
].map((category) => ({ category, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE }));

const buildModel = (systemInstruction: string, json = false): GenerativeModel =>
  getClient().getGenerativeModel({
    model: env.gemini.model,
    systemInstruction,
    safetySettings,
    generationConfig: {
      temperature: json ? 0.3 : 0.6,
      topP: 0.9,
      maxOutputTokens: json ? 2048 : 1024,
      responseMimeType: json ? 'application/json' : 'text/plain',
    },
  });

const toGeminiHistory = (messages: ChatMessage[]): Content[] =>
  messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

export const gemini = {
  /**
   * Stream a chat response. Calls `onToken` for each chunk and resolves
   * with the full text. Errors propagate.
   */
  async chat(opts: {
    systemPrompt: string;
    history: ChatMessage[];
    userMessage: string;
    onToken?: (chunk: string) => void;
  }): Promise<string> {
    const model = buildModel(opts.systemPrompt);
    const chatSession = model.startChat({
      history: toGeminiHistory(opts.history),
    });

    const result = await chatSession.sendMessageStream(opts.userMessage);
    let full = '';
    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        full += text;
        opts.onToken?.(text);
      }
    }
    return full;
  },

  /** Single-shot text generation (no history). */
  async generate(systemPrompt: string, userPrompt: string): Promise<string> {
    const model = buildModel(systemPrompt);
    const result = await model.generateContent(userPrompt);
    return result.response.text();
  },

  /** Single-shot JSON generation (responseMimeType=json). */
  async generateJSON<T>(systemPrompt: string, userPrompt: string): Promise<T> {
    const model = buildModel(systemPrompt, true);
    const result = await model.generateContent(userPrompt);
    const raw = result.response.text();
    return JSON.parse(raw) as T;
  },
};
