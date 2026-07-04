import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../middleware/auth.middleware.js';
import * as auth from '../controllers/auth.controller.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  skip: () => process.env.NODE_ENV === 'test',
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many requests, please try again in a minute' } },
});

router.post('/register', authLimiter, auth.register);
router.post('/login',    authLimiter, auth.login);
router.post('/refresh',              auth.refresh);
router.post('/logout',  authenticate, auth.logout);
router.get('/me',       authenticate, auth.me);

export default router;
