import { Router } from 'express';
import { transcribeAudio } from '../controllers/transcribe.controller.js';
import { audioUpload } from '../config/multer.js';
import { translateRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Shares the same rate limiter and audio upload validation as /api/translate.
router.post('/', translateRateLimiter, audioUpload.single('audio'), transcribeAudio);

export default router;
