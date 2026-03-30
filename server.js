import http from 'http';
import app from './src/app.js';
import { initWebSocket } from './src/websocket/ws.server.js';
import { env } from './src/config/env.js';
import { logger } from './src/utils/logger.js';

const server = http.createServer(app);

initWebSocket(server);

server.listen(env.port, () => {
  logger.info(`Server running on port ${env.port}`);
});

process.on('SIGINT', () => {
  logger.info('Shutting down...');
  process.exit();
});