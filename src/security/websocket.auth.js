import { env } from '../config/env.js';
import { URL } from 'url';

export const parseWsAuth = (req) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    const token = url.searchParams.get('token');
    const clientId = url.searchParams.get('clientId');

    if (token !== env.wsToken) return null;
    if (!clientId) return null;

    return { clientId };
  } catch {
    return null;
  }
};