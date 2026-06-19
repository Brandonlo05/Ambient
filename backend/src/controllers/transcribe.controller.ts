import type { Request, Response, NextFunction } from 'express';
import { transcribeSpanishAudio } from '../services/whisper.service.js';
import { AppError } from '../utils/AppError.js';
import type { TranscriptionResponse } from '../types/api.types.js';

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

    const transcription = await transcribeSpanishAudio(
      req.file.buffer,
      req.file.mimetype,
    );

    const body: TranscriptionResponse = { transcription };
    res.json(body);
  } catch (error) {
    next(error);
  }
}
