import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import multer from 'multer';
import { AppError, isAppError } from '../utils/AppError.js';
import type { ApiErrorResponse } from '../types/api.types.js';

export function notFoundHandler(_req: Request, res: Response): void {
  const body: ApiErrorResponse = {
    error: 'The requested resource was not found.',
    code: 'NOT_FOUND',
  };
  res.status(404).json(body);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Recording is too long. Please keep it shorter.'
        : 'Could not upload your recording. Please try again.';
    const body: ApiErrorResponse = {
      error: message,
      code: err.code,
    };
    res.status(400).json(body);
    return;
  }

  if (err instanceof Error && err.message.includes('not allowed by CORS')) {
    const body: ApiErrorResponse = {
      error: 'This origin is not permitted to access the API.',
      code: 'CORS_FORBIDDEN',
    };
    res.status(403).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const body: ApiErrorResponse = {
      error: err.errors.map((e) => e.message).join('. '),
      code: 'VALIDATION_ERROR',
    };
    res.status(400).json(body);
    return;
  }

  if (isAppError(err) && err.isOperational) {
    const body: ApiErrorResponse = {
      error: err.message,
      code: err.code,
    };
    res.status(err.statusCode).json(body);
    return;
  }

  console.error('Unhandled error:', err);

  const body: ApiErrorResponse = {
    error: 'Something went wrong. Please try again in a moment.',
    code: 'INTERNAL_ERROR',
  };
  res.status(500).json(body);
}
