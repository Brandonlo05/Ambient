import express from 'express';
import cors from 'cors';
import { corsOrigins } from './config/env.js';
import healthRoutes from './routes/health.routes.js';
import transcribeRoutes from './routes/transcribe.routes.js';
import translateRoutes from './routes/translate.routes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

export function createApp(): express.Application {
  const app = express();

  app.use(
    cors({
      origin: corsOrigins,
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
    }),
  );

  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', healthRoutes);
  app.use('/api/transcribe', transcribeRoutes);
  app.use('/api/translate', translateRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
