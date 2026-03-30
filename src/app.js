import express from 'express';
import webhookRoutes from './routes/webhook.route.js';
import { errorHandler } from './middlewares/error.middleware.js';

const app = express();

app.use(express.json({
  limit: '2mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));

app.use('/api', webhookRoutes);

app.use(errorHandler);

export default app;