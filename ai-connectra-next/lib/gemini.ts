import 'server-only';
import { GoogleGenAI } from '@google/genai';
import { db } from './db';

export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';

export type GeminiThinkingLevel = 'low' | 'medium' | 'high' | 'xhigh';

const globalForGemini = globalThis as unknown as {
  geminiClient?: GoogleGenAI;
  geminiClientKey?: string;
  mentorRateLimit?: Map<string, { day: string; count: number }>;
};

/** Returns the configured Gemini model ID, defaulting to Gemini 4 Hydrogen. */
export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
}

/** Returns true when a server-side Gemini API key is configured. */
export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

/** Returns a cached GoogleGenAI client configured with GEMINI_API_KEY. */
export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  if (!globalForGemini.geminiClient || globalForGemini.geminiClientKey !== apiKey) {
    globalForGemini.geminiClient = new GoogleGenAI({ apiKey });
    globalForGemini.geminiClientKey = apiKey;
  }
  return globalForGemini.geminiClient;
}

export interface CreateGeminiTextOptions {
  input: string;
  systemInstruction?: string;
  previousInteractionId?: string;
  thinkingLevel?: GeminiThinkingLevel;
  maxOutputTokens?: number;
  timeoutMs?: number;
}

/** Runs a non-streaming Interactions API turn and returns its interaction ID and output text. */
export async function createGeminiText({
  input,
  systemInstruction,
  previousInteractionId,
  thinkingLevel = 'medium',
  maxOutputTokens = 32768,
  timeoutMs = 25000,
}: CreateGeminiTextOptions): Promise<{ id: string; text: string; model: string }> {
  const client = getGeminiClient();
  const model = getGeminiModel();
  const interaction = await client.interactions.create(
    {
      model,
      input,
      system_instruction: systemInstruction,
      previous_interaction_id: previousInteractionId,
      store: true,
      generation_config: {
        max_output_tokens: Math.max(32768, maxOutputTokens),
        thinking_level: thinkingLevel,
      },
    },
    { timeout_ms: timeoutMs },
  );

  return {
    id: interaction.id,
    text: interaction.output_text ?? '',
    model,
  };
}

export interface StreamGeminiOptions {
  input: string;
  systemInstruction: string;
  previousInteractionId?: string;
  thinkingLevel?: GeminiThinkingLevel;
  signal?: AbortSignal;
}

/** Opens a streaming Interactions API turn with thinking summaries enabled. */
export async function streamGeminiInteraction({
  input,
  systemInstruction,
  previousInteractionId,
  thinkingLevel = 'medium',
  signal,
}: StreamGeminiOptions) {
  const client = getGeminiClient();
  const model = getGeminiModel();
  const stream = await client.interactions.create(
    {
      model,
      input,
      system_instruction: systemInstruction,
      previous_interaction_id: previousInteractionId,
      store: true,
      stream: true,
      generation_config: {
        max_output_tokens: 32768,
        thinking_level: thinkingLevel,
        thinking_summaries: 'auto',
      },
    },
    { signal, timeout_ms: 90000 },
  );

  return { model, stream };
}

/**
 * Increments a daily usage counter in PostgreSQL (`AiUsage`) when available,
 * falling back to an in-memory counter when running in local preview mode without a DB.
 */
export async function consumeDailyQuota(key: string, limit: number): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  const id = `${key}:${day}`;
  try {
    const usage = await db.aiUsage.upsert({
      where: { id },
      create: { id, count: 1 },
      update: { count: { increment: 1 } },
    });
    return usage.count <= limit;
  } catch {
    if (!globalForGemini.mentorRateLimit) {
      globalForGemini.mentorRateLimit = new Map();
    }
    const store = globalForGemini.mentorRateLimit;
    if (store.size > 500) {
      for (const [entryKey, entry] of store) {
        if (entry.day !== day) store.delete(entryKey);
      }
    }
    const current = store.get(id);
    const nextCount = current && current.day === day ? current.count + 1 : 1;
    store.set(id, { day, count: nextCount });
    return nextCount <= limit;
  }
}
