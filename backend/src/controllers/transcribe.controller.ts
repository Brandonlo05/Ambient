import type { Request, Response, NextFunction } from 'express';
// Aliased to avoid colliding with this controller's own `transcribeAudio` export.
import { transcribeAudio as runTranscription } from '../services/whisper.service.js';
import { AppError } from '../utils/AppError.js';
import type { LangCode, TranscriptionResponse } from '../types/api.types.js';

/**
 * Standalone transcription endpoint. Accepts an audio upload and returns the
 * raw Whisper transcription only — no translation. Useful for testing the
 * speech-to-text layer in isolation and for clients that only need the text.
 */
export async function transcribeAudio(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.file) {
      throw new AppError(
        'No audio file was provided. Please record and try again.',
        400,
        'MISSING_AUDIO',
      );
    }

    const reqBody = (req.body ?? {}) as Record<string, unknown>;
    const sourceLang: LangCode = reqBody.sourceLang === 'en' ? 'en' : 'es';

    const transcription = await runTranscription(
      req.file.buffer,
      req.file.mimetype,
      sourceLang,
    );

    const body: TranscriptionResponse = { transcription };
    res.json(body);
  } catch (error) {
    next(error);
  }
}
