import express from 'express';
import cors, { type CorsOptions } from 'cors';
import { corsOrigins, env } from './config/env.js';
import healthRoutes from './routes/health.routes.js';
import transcribeRoutes from './routes/transcribe.routes.js';
import translateRoutes from './routes/translate.routes.js';
import documentRoutes from './routes/document.routes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

// Matches Vercel preview/prod deploy URLs, e.g. https://ambient-abc123.vercel.app
// and custom domains on vercel.app subdomains.
const VERCEL_ORIGIN = /^https:\/\/[a-z0-9][a-z0-9-]*\.vercel\.app$/i;

/**
 * Allow requests with no Origin header (curl, health checks, same-origin),
 * any explicitly-listed origin (CORS_ORIGIN), and — if enabled — Vercel
 * preview/prod subdomains. Everything else is rejected.
 */
const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (corsOrigins.includes(origin)) return callback(null, true);
    if (env.CORS_ALLOW_VERCEL_PREVIEWS && VERCEL_ORIGIN.test(origin)) return callback(null, true);
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
};

export function createApp(): express.Application {
  const app = express();

  app.use(cors(corsOptions));

  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', healthRoutes);
  app.use('/api/transcribe', transcribeRoutes);
  app.use('/api/translate', translateRoutes);
  app.use('/api/document', documentRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
