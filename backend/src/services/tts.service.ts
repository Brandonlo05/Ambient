import { env } from '../config/env.js';
import type { LangCode, TranslationSpeech } from '../types/api.types.js';

/**
 * Cloud text-to-speech. Turns a translated string into spoken audio via a real
 * provider (Groq PlayAI or OpenAI). Both use the OpenAI-compatible
 * `/audio/speech` shape.
 *
 * Design rule: speech is an ENHANCEMENT, never a gate. Any failure (provider
 * off, bad key, unsupported voice, network) logs and returns `undefined` so the
 * translation still ships as text. When `TTS_PROVIDER=none` the frontend falls
 * back to native on-device speechSynthesis.
 */

const TTS_ENDPOINTS = {
  groq: 'https://api.groq.com/openai/v1/audio/speech',
  openai: 'https://api.openai.com/v1/audio/speech',
} as const;

async function toBase64(res: Response): Promise<string> {
  const buf = Buffer.from(await res.arrayBuffer());
  return buf.toString('base64');
}

export async function synthesizeSpeech(
  text: string,
  targetLang: LangCode,
): Promise<TranslationSpeech | undefined> {
  const provider = env.TTS_PROVIDER;
  if (provider === 'none' || !text.trim()) return undefined;

  const isGroq = provider === 'groq';
  const apiKey = isGroq ? env.GROQ_API_KEY : env.OPENAI_API_KEY;
  if (!apiKey) return undefined;

  const format: TranslationSpeech['format'] = isGroq ? 'wav' : 'mp3';
  const body = isGroq
    ? {
        model: env.GROQ_TTS_MODEL,
        voice: env.GROQ_TTS_VOICE,
        input: text,
        response_format: 'wav',
      }
    : {
        model: env.OPENAI_TTS_MODEL,
        voice: env.OPENAI_TTS_VOICE,
        input: text,
        response_format: 'mp3',
      };

  try {
    const res = await fetch(TTS_ENDPOINTS[provider], {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[tts] ${provider} ${targetLang} failed:`, res.status, detail.slice(0, 300));
      return undefined;
    }

    const base64 = await toBase64(res);
    if (!base64) return undefined;
    return { format, base64 };
  } catch (err) {
    console.error(`[tts] ${provider} network error:`, err);
    return undefined;
  }
}
