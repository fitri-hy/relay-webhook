import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: parseInt(process.env.PORT || '3000'),

  apiKey: process.env.API_KEY,
  webhookSecret: process.env.WEBHOOK_SECRET,
  wsToken: process.env.WS_TOKEN,

  queueEnabled: process.env.QUEUE_ENABLED === 'true',
  maxQueue: parseInt(process.env.MAX_QUEUE || '100'),

  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100'),
  rateLimitMessage: process.env.RATE_LIMIT_MESSAGE || 'Too many requests',

  maxRetry: parseInt(process.env.RELAY_MAX_RETRY || '3'),
  retryDelayMs: parseInt(process.env.RELAY_RETRY_DELAY_MS || '500'),
};