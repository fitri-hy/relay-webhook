import { verifyHmac } from '../utils/crypto.js';
import { env } from '../config/env.js';

export const signatureMiddleware = (req, res, next) => {
  const signature = req.headers['x-signature'];

  if (!signature || !req.rawBody) {
    return res.status(400).send('Invalid signature');
  }

  const valid = verifyHmac(req.rawBody, signature, env.webhookSecret);

  if (!valid) {
    return res.status(401).send('Invalid signature');
  }

  next();
};