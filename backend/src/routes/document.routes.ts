import { Router } from 'express';
import { analyzeDocumentImage } from '../controllers/document.controller.js';
import { imageUpload } from '../config/multer.js';
import { translateRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Same rate limiter as translation; single image upload.
router.post('/', translateRateLimiter, imageUpload.single('image'), analyzeDocumentImage);

export default router;
