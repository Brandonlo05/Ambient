import type { Request, Response, NextFunction } from 'express';
import { analyzeDocument } from '../services/claude.service.js';
import { AppError } from '../utils/AppError.js';
import type { DocumentResponse, LangCode } from '../types/api.types.js';

type ImageMediaType = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';

/**
 * POST /api/document — Document Advocate. Accepts a single document image
 * (multipart field `image`) + optional `targetLang`, sends it to Claude vision,
 * and returns a plain-language translation + an empowering action plan.
 */
export async function analyzeDocumentImage(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.file) {
      throw new AppError('No document image was provided. Please upload a photo.', 400, 'NO_DOCUMENT');
    }

    const mediaType = req.file.mimetype as ImageMediaType;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const targetLang: LangCode = body.targetLang === 'en' ? 'en' : 'es';

    const base64 = req.file.buffer.toString('base64');
    const result: DocumentResponse = await analyzeDocument(base64, mediaType, targetLang);

    res.json(result);
  } catch (error) {
    next(error);
  }
}
