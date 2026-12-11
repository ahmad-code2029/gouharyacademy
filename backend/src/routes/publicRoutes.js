import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../middleware/errorHandler.js';
import { getHealth } from '../controllers/healthController.js';
import { getAcademy } from '../controllers/academyController.js';
import { listPrograms, getProgram } from '../controllers/programController.js';
import { createInquiry } from '../controllers/inquiryController.js';
import { listArticles, getArticle } from '../controllers/articleController.js';
import { listTeachers, listAchievements } from '../controllers/teamController.js';
import { login } from '../controllers/authController.js';
import { serveMedia } from '../controllers/mediaController.js';

const router = Router();

// Limit public form submissions to reduce spam (10 per 15 min per IP)
const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many submissions. Please try again in a few minutes.' },
});

// Staff sign-in: 10 attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' },
});

router.get('/health', asyncHandler(getHealth));
router.post('/auth/login', loginLimiter, asyncHandler(login));
router.get('/teachers', asyncHandler(listTeachers));
router.get('/media/:id', asyncHandler(serveMedia));
router.get('/achievements', asyncHandler(listAchievements));
router.get('/academy', asyncHandler(getAcademy));
router.get('/programs', asyncHandler(listPrograms));
router.get('/programs/:slug', asyncHandler(getProgram));
router.get('/articles', asyncHandler(listArticles));
router.get('/articles/:slug', asyncHandler(getArticle));
router.post('/inquiries', inquiryLimiter, asyncHandler(createInquiry));

export default router;
