import { env } from '../config/env.js';

export const authMiddleware = (req, res, next) => {
  const key = req.headers['x-api-key'];

  if (!key || key !== env.apiKey) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  next();
};