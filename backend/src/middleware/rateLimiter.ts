import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export const translateRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please wait a moment before trying again.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
});
