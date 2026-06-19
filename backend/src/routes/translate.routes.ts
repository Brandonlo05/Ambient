import { Router } from 'express';
import { translateAudio } from '../controllers/translate.controller.js';
import { audioUpload } from '../config/multer.js';
import { translateRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post(
  '/',
  translateRateLimiter,
  audioUpload.single('audio'),
  translateAudio,
);

export default router;
