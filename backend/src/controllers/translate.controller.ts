import type { Request, Response, NextFunction } from 'express';
import { processAudioTranslation } from '../services/pipeline.service.js';
import { AppError } from '../utils/AppError.js';
import type { TranslationResponse } from '../types/api.types.js';

export async function translateAudio(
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

    const result = await processAudioTranslation(
      req.file.buffer,
      req.file.mimetype,
    );

    const body: TranslationResponse = {
      transcription: result.transcription,
      translation: result.translation,
      culturalNotes: result.culturalNotes,
    };

    res.json(body);
  } catch (error) {
    next(error);
  }
}
