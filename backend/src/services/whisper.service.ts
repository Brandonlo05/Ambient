import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/**
 * Cloud speech-to-text via Groq's audio transcription API (OpenAI-compatible).
 * Groq runs whisper-large-v3-turbo fast enough for a near-real-time pipeline,
 * which is why this replaced the local Python Whisper worker for deployment:
 * a 1.5GB model + Python child process can't run on serverless / managed hosts.
 *
 * Same public surface as before — transcribeSpanishAudio(buffer, mimeType) —
 * so the pipeline, /api/transcribe, and /api/translate are unchanged.
 */

const GROQ_TRANSCRIPTION_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';
const MAX_AUDIO_SIZE_BYTES = 25 * 1024 * 1024; // Groq's per-file limit

const ALLOWED_MIME_TYPES = new Set([
  'audio/webm',
  'audio/webm;codecs=opus',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/ogg;codecs=opus',
]);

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

interface GroqTranscriptionResponse {
  text?: string;
  error?: { message?: string; type?: string };
}

/**
 * No-op kept so server startup (index.ts) doesn't need to know whether STT is
 * local or cloud. Cloud STT has no model to warm up.
 */
export async function warmUpTranscription(): Promise<void> {
  /* nothing to warm up for cloud STT */
}

export async function transcribeSpanishAudio(buffer: Buffer, mimeType: string): Promise<string> {
  validateAudioFile(buffer, mimeType);

  // Build multipart/form-data with the audio + Groq params. Node 18+ provides
  // global fetch/FormData/Blob; the API is OpenAI-compatible.
  const form = new FormData();
  const filename = `recording.${extensionForMime(mimeType)}`;
  form.append('file', new Blob([buffer], { type: normalizeMimeType(mimeType) }), filename);
  form.append('model', env.GROQ_STT_MODEL);
  form.append('language', env.WHISPER_LANGUAGE); // Spanish — input is always es
  form.append('temperature', '0');
  form.append('response_format', 'json');

  let res: Response;
  try {
    res = await fetch(GROQ_TRANSCRIPTION_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.GROQ_API_KEY}` },
      body: form,
    });
  } catch (err) {
    // Network-level failure (DNS, connection reset, offline).
    console.error('[stt] network error reaching Groq:', err);
    throw new AppError('Could not process your recording. Please try again.', 502, 'WHISPER_ERROR');
  }

  if (!res.ok) {
    // Read the body for diagnostics; never leak it to the user.
    let detail = '';
    try {
      detail = JSON.stringify((await res.json()) as GroqTranscriptionResponse);
    } catch {
      detail = await res.text().catch(() => '');
    }
    console.error('[stt] Groq API error:', res.status, detail);

    if (res.status === 401 || res.status === 403) {
      throw new AppError('Speech recognition is temporarily unavailable.', 503, 'WHISPER_AUTH_ERROR');
    }
    if (res.status === 429) {
      throw new AppError('Speech recognition is busy. Please try again shortly.', 429, 'WHISPER_RATE_LIMIT');
    }
    throw new AppError('Could not process your recording. Please try again.', 502, 'WHISPER_ERROR');
  }

  const data = (await res.json()) as GroqTranscriptionResponse;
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
