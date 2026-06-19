import OpenAI from 'openai';
import { toFile } from 'openai/uploads';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const MAX_AUDIO_SIZE_BYTES = 25 * 1024 * 1024; // Whisper API limit
const ALLOWED_MIME_TYPES = new Set([
  'audio/webm',
  'audio/webm;codecs=opus',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/ogg;codecs=opus',
]);

let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }
  return openaiClient;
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

export function validateAudioFile(
  buffer: Buffer,
  mimeType: string,
): void {
  if (buffer.length === 0) {
    throw new AppError(
      'No audio was detected. Please try recording again.',
      400,
      'EMPTY_AUDIO',
    );
  }

  if (buffer.length > MAX_AUDIO_SIZE_BYTES) {
    throw new AppError(
      'Recording is too long. Please keep it under 25 MB.',
      400,
      'AUDIO_TOO_LARGE',
    );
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

export async function transcribeSpanishAudio(
  buffer: Buffer,
  mimeType: string,
): Promise<string> {
  validateAudioFile(buffer, mimeType);

  const client = getOpenAIClient();
  const ext = extensionForMime(mimeType);
  const filename = `recording.${ext}`;

  try {
    const file = await toFile(buffer, filename, { type: normalizeMimeType(mimeType) });

    const response = await client.audio.transcriptions.create({
      file,
      model: 'whisper-1',
      language: 'es',
      response_format: 'text',
    });

    const text = typeof response === 'string' ? response : String(response);
    const trimmed = text.trim();

    if (!trimmed) {
      throw new AppError(
        'We could not detect any speech. Please speak clearly and try again.',
        422,
        'NO_SPEECH_DETECTED',
      );
    }

    return trimmed;
  } catch (error) {
    if (error instanceof AppError) throw error;

    if (error instanceof OpenAI.APIError) {
      if (error.status === 401) {
        throw new AppError(
          'Speech recognition is temporarily unavailable.',
          503,
          'WHISPER_AUTH_ERROR',
        );
      }
      if (error.status === 429) {
        throw new AppError(
          'Speech recognition is busy. Please try again shortly.',
          429,
          'WHISPER_RATE_LIMIT',
        );
      }
      console.error('Whisper API error:', error.status, error.message);
      throw new AppError(
        'Could not process your recording. Please try again.',
        502,
        'WHISPER_ERROR',
      );
    }

    console.error('Unexpected Whisper error:', error);
    throw new AppError(
      'Could not process your recording. Please try again.',
      502,
      'WHISPER_ERROR',
    );
  }
}
