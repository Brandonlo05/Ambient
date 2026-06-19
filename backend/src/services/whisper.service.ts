import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { createInterface, type Interface } from 'node:readline';
import { randomUUID } from 'node:crypto';
import { writeFile, unlink } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/**
 * Local, offline speech-to-text using the open-source `openai-whisper` Python
 * package — no calls to any external API. We run a single persistent Python
 * worker (see python/whisper_worker.py) that loads the model once and stays
 * hot; this module is the Node side of that worker's stdio protocol.
 */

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

// Resolve paths relative to this module so it works under both tsx (src/) and
// compiled output (dist/). The venv and python/ dir live at the backend root,
// two levels up from src/services or dist/services.
const BACKEND_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PYTHON_BIN = path.join(BACKEND_ROOT, '.venv', 'bin', 'python');
const WORKER_SCRIPT = path.join(BACKEND_ROOT, 'python', 'whisper_worker.py');

// Whisper shells out to `ffmpeg` to decode audio. We install a static ffmpeg in
// ~/.local/bin (no Homebrew on this machine), so we prepend that to the child's
// PATH. FFMPEG_DIR can override the location.
const FFMPEG_DIR = env.FFMPEG_DIR || path.join(os.homedir(), '.local', 'bin');

// Generous because the very first start may load a multi-GB model from disk.
const READY_TIMEOUT_MS = 180_000;
const REQUEST_TIMEOUT_MS = 180_000;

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

interface PendingRequest {
  resolve: (text: string) => void;
  reject: (err: Error) => void;
  timer: NodeJS.Timeout;
}

/**
 * Owns the lifecycle of the persistent Python worker: lazy startup, the line
 * protocol, per-request correlation by id, timeouts, and restart-on-crash.
 */
class WhisperWorker {
  private child: ChildProcessWithoutNullStreams | null = null;
  private rl: Interface | null = null;
  private readyPromise: Promise<void> | null = null;
  private readonly pending = new Map<string, PendingRequest>();

  /** Starts the worker if needed and resolves once the model is loaded. */
  private ensureStarted(): Promise<void> {
    if (this.readyPromise) return this.readyPromise;

    this.readyPromise = new Promise<void>((resolve, reject) => {
      let settled = false;
      const readyTimer = setTimeout(() => {
        if (settled) return;
        settled = true;
        this.teardown(new AppError('Speech recognition is starting up. Please try again shortly.', 503, 'WHISPER_NOT_READY'));
        reject(new AppError('Speech recognition is starting up. Please try again shortly.', 503, 'WHISPER_NOT_READY'));
      }, READY_TIMEOUT_MS);

      const child = spawn(PYTHON_BIN, [WORKER_SCRIPT], {
        env: {
          ...process.env,
          PATH: `${FFMPEG_DIR}${path.delimiter}${process.env.PATH ?? ''}`,
          WHISPER_MODEL: env.WHISPER_MODEL,
          WHISPER_LANGUAGE: env.WHISPER_LANGUAGE,
        },
      });
      this.child = child;

      // stderr carries model-load progress and diagnostics — surface it in logs.
      child.stderr.on('data', (chunk: Buffer) => {
        process.stderr.write(`[whisper] ${chunk.toString()}`);
      });

      const rl = createInterface({ input: child.stdout });
      this.rl = rl;
      rl.on('line', (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        let msg: { ready?: boolean; error?: string; id?: string; text?: string };
        try {
          msg = JSON.parse(trimmed);
        } catch {
          return; // ignore any non-protocol noise
        }

        // Startup handshake.
        if (typeof msg.ready === 'boolean') {
          clearTimeout(readyTimer);
          if (settled) return;
          settled = true;
          if (msg.ready) {
            resolve();
          } else {
            const err = new AppError('Speech recognition is unavailable.', 503, 'WHISPER_LOAD_FAILED');
            this.teardown(err);
            reject(err);
          }
          return;
        }

        // Per-request reply, correlated by id.
        if (msg.id) {
          const entry = this.pending.get(msg.id);
          if (!entry) return;
          this.pending.delete(msg.id);
          clearTimeout(entry.timer);
          if (msg.error) {
            console.error('Whisper worker error:', msg.error);
            entry.reject(new AppError('Could not process your recording. Please try again.', 502, 'WHISPER_ERROR'));
          } else {
            entry.resolve(msg.text ?? '');
          }
        }
      });

      const onDead = (info: string) => {
        clearTimeout(readyTimer);
        const err = new AppError('Speech recognition is unavailable.', 503, 'WHISPER_UNAVAILABLE');
        console.error('Whisper worker exited:', info);
        if (!settled) {
          settled = true;
          reject(err);
        }
        this.teardown(err);
      };
      child.on('error', (e) => onDead(`spawn error: ${e.message}`));
      child.on('exit', (code, signal) => onDead(`code=${code} signal=${signal}`));
    });

    return this.readyPromise;
  }

  /** Reject everything in flight and reset so the next call respawns cleanly. */
  private teardown(err: Error): void {
    for (const [, entry] of this.pending) {
      clearTimeout(entry.timer);
      entry.reject(err);
    }
    this.pending.clear();
    this.rl?.close();
    this.rl = null;
    if (this.child) {
      this.child.removeAllListeners();
      this.child.kill();
      this.child = null;
    }
    this.readyPromise = null;
  }

  /** Optional eager warm-up so the first user request isn't slowed by load. */
  async warmUp(): Promise<void> {
    try {
      await this.ensureStarted();
    } catch (err) {
      console.error('Whisper warm-up failed (will retry on first request):', err);
    }
  }

  async transcribe(audioPath: string): Promise<string> {
    await this.ensureStarted();
    const child = this.child;
    if (!child) {
      throw new AppError('Speech recognition is unavailable.', 503, 'WHISPER_UNAVAILABLE');
    }

    const id = randomUUID();
    return new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new AppError('Transcription took too long. Please try a shorter recording.', 504, 'WHISPER_TIMEOUT'));
      }, REQUEST_TIMEOUT_MS);

      this.pending.set(id, { resolve, reject, timer });
      child.stdin.write(`${JSON.stringify({ id, path: audioPath })}\n`);
    });
  }
}

const worker = new WhisperWorker();

export function warmUpTranscription(): Promise<void> {
  return worker.warmUp();
}

export async function transcribeSpanishAudio(buffer: Buffer, mimeType: string): Promise<string> {
  validateAudioFile(buffer, mimeType);

  // Whisper reads from a file (via ffmpeg), so write the upload to a temp file.
  const tmpPath = path.join(os.tmpdir(), `voz-${randomUUID()}.${extensionForMime(mimeType)}`);
  await writeFile(tmpPath, buffer);

  try {
    const text = (await worker.transcribe(tmpPath)).trim();
    if (!text) {
      throw new AppError(
        'We could not detect any speech. Please speak clearly and try again.',
        422,
        'NO_SPEECH_DETECTED',
      );
    }
    return text;
  } finally {
    await unlink(tmpPath).catch(() => {});
  }
}
