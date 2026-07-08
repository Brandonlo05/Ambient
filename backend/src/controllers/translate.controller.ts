import type { Request, Response, NextFunction } from 'express';
import { processAudioTranslation } from '../services/pipeline.service.js';
import { AppError } from '../utils/AppError.js';
import { LANG_NAMES, type LangCode, type TranslationResponse } from '../types/api.types.js';

const SUPPORTED: ReadonlySet<string> = new Set(Object.keys(LANG_NAMES));

/**
 * Reads an optional language code from a multipart text field, validates it
 * against the live set (en/es), and falls back to `fallback` when absent.
 * Rejects unsupported codes loudly so a bad client can't request a pair we
 * don't actually serve (the frontend gates this too via the "coming soon" toast).
 */
function parseLang(value: unknown, field: string, fallback: LangCode): LangCode {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string' || !SUPPORTED.has(value)) {
    throw new AppError(
      `Unsupported ${field}. This pilot supports English and Spanish only.`,
      400,
      'UNSUPPORTED_LANG',
    );
  }
  return value as LangCode;
}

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

    const body = (req.body ?? {}) as Record<string, unknown>;
    const sourceLang = parseLang(body.sourceLang, 'source language', 'es');
    const targetLang = parseLang(body.targetLang, 'target language', 'en');

    if (sourceLang === targetLang) {
      throw new AppError(
        'Source and target languages must be different.',
        400,
        'SAME_LANG',
      );
    }

    const result = await processAudioTranslation(
      req.file.buffer,
      req.file.mimetype,
      sourceLang,
      targetLang,
    );

    const responseBody: TranslationResponse = {
      sourceLang,
      targetLang,
      transcription: result.transcription,
      translation: result.translation,
      culturalNotes: result.culturalNotes,
      speech: result.speech,
    };

    res.json(responseBody);
  } catch (error) {
    next(error);
  }
}
