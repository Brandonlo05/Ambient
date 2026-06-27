import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import type { LangCode } from '../types/api.types.js';

/**
 * Cloud speech-to-text — no local Python worker, no child processes.
 *
 * Sends incoming .webm/.wav audio to a hosted STT API (Groq or OpenAI Whisper).
 * Groq's whisper-large-v3-turbo is the default for sub-second latency on the
 * restaurant pilot; OpenAI whisper-1 is available via STT_PROVIDER=openai.
 *
 * Public surface: transcribeSpanishAudio(buffer, mimeType)
 */

const STT_ENDPOINTS = {
  groq: 'https://api.groq.com/openai/v1/audio/transcriptions',
  openai: 'https://api.openai.com/v1/audio/transcriptions',
} as const;

const MAX_AUDIO_SIZE_BYTES = 25 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  'audio/webm',
  'audio/webm;codecs=opus',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/ogg;codecs=opus',
]);

interface TranscriptionApiResponse {
  text?: string;
  error?: { message?: string; type?: string };
}

function normalizeMimeType(mimeType: string): string {
  return mimeType.split(';')[0]?.trim().toLowerCase() ?? mimeType;
}

function extensionForMime(mimeType: string): string {
  const map: Record<string, string> = {
    'audio/webm': 'webm',
    'audio/mp4': 'mp4',
    'audio/mpeg': 'mp3',
    'audio/wav': 'wav',
    'audio/ogg': 'ogg',
  };
  return map[normalizeMimeType(mimeType)] ?? 'webm';
}

export function validateAudioFile(buffer: Buffer, mimeType: string): void {
  if (buffer.length === 0) {
    throw new AppError('No audio was detected. Please try recording again.', 400, 'EMPTY_AUDIO');
  }
  if (buffer.length > MAX_AUDIO_SIZE_BYTES) {
    throw new AppError('Recording is too long. Please keep it under 25 MB.', 400, 'AUDIO_TOO_LARGE');
  }
  const normalized = normalizeMimeType(mimeType);
  if (!ALLOWED_MIME_TYPES.has(mimeType) && !ALLOWED_MIME_TYPES.has(normalized)) {
    throw new AppError(
      'Unsupported audio format. Please try again in a supported browser.',
      400,
      'UNSUPPORTED_FORMAT',
    );
  }
}

function buildTranscriptionForm(buffer: Buffer, mimeType: string, sourceLang: LangCode): FormData {
  const form = new FormData();
  const filename = `recording.${extensionForMime(mimeType)}`;
  form.append('file', new Blob([buffer], { type: normalizeMimeType(mimeType) }), filename);
  form.append('model', env.STT_PROVIDER === 'groq' ? env.GROQ_STT_MODEL : env.OPENAI_STT_MODEL);
  // Transcribe in the turn's source language (a multilingual bridge cannot
  // assume Spanish). env.WHISPER_LANGUAGE remains the default fallback.
  form.append('language', sourceLang);
  form.append('temperature', '0');
  form.append('response_format', 'json');
  return form;
}

function mapSttHttpError(status: number): AppError {
  if (status === 401 || status === 403) {
    return new AppError('Speech recognition is temporarily unavailable.', 503, 'WHISPER_AUTH_ERROR');
  }
  if (status === 429) {
    return new AppError('Speech recognition is busy. Please try again shortly.', 429, 'WHISPER_RATE_LIMIT');
  }
  return new AppError('Could not process your recording. Please try again.', 502, 'WHISPER_ERROR');
}

async function callCloudStt(buffer: Buffer, mimeType: string, sourceLang: LangCode): Promise<string> {
  const provider = env.STT_PROVIDER;
  const apiKey = provider === 'groq' ? env.GROQ_API_KEY! : env.OPENAI_API_KEY!;
  const form = buildTranscriptionForm(buffer, mimeType, sourceLang);

  let res: Response;
  try {
    res = await fetch(STT_ENDPOINTS[provider], {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });
  } catch (err) {
    console.error(`[stt] network error reaching ${provider}:`, err);
    throw new AppError('Could not process your recording. Please try again.', 502, 'WHISPER_ERROR');
  }

  if (!res.ok) {
    let detail = '';
    try {
      detail = JSON.stringify((await res.json()) as TranscriptionApiResponse);
    } catch {
      detail = await res.text().catch(() => '');
    }
    console.error(`[stt] ${provider} API error:`, res.status, detail);
    throw mapSttHttpError(res.status);
  }

  const data = (await res.json()) as TranscriptionApiResponse;
  const text = (data.text ?? '').trim();

  if (!text) {
    throw new AppError(
      'We could not detect any speech. Please speak clearly and try again.',
      422,
      'NO_SPEECH_DETECTED',
    );
  }

  return text;
}

export async function transcribeAudio(
  buffer: Buffer,
  mimeType: string,
  sourceLang: LangCode = 'es',
): Promise<string> {
  validateAudioFile(buffer, mimeType);
  return callCloudStt(buffer, mimeType, sourceLang);
}
