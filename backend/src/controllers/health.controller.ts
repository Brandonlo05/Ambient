import type { Request, Response } from 'express';
import type { HealthResponse } from '../types/api.types.js';

const APP_VERSION = '1.0.0';

export function getHealth(_req: Request, res: Response): void {
  const body: HealthResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: APP_VERSION,
  };
  res.json(body);
}
