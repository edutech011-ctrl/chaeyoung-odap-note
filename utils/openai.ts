import OpenAI from 'openai';

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export function parseJsonFromResponse<T>(content: string): T | null {
  try {
    const match = content.match(/```json\s*([\s\S]*?)\s*```/) ||
                  content.match(/(\{[\s\S]*\})/);
    if (!match) return null;
    return JSON.parse(match[1] || match[0]) as T;
  } catch {
    return null;
  }
}
