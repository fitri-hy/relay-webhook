import express from 'express';
import { handleWebhook } from '../controllers/webhook.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { signatureMiddleware } from '../middlewares/signature.middleware.js';
import { rateLimiter } from '../middlewares/rateLimit.middleware.js';

const router = express.Router();

router.post(
  '/webhook',
  rateLimiter,
  authMiddleware,
  signatureMiddleware,
  handleWebhook
);

export default router;