import { WebSocketServer } from 'ws';
import { addClient, removeClient, getClients } from './ws.manager.js';
import { parseWsAuth } from '../security/websocket.auth.js';
import { flushQueue } from '../queue/memory.queue.js';
import { logger } from '../utils/logger.js';

export const initWebSocket = (server) => {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws, req) => {
    const auth = parseWsAuth(req);

    if (!auth) {
      ws.close();
      return;
    }

    const { clientId } = auth;

    logger.info({ msg: 'WS client connected', clientId });

    addClient(clientId, ws);

    const queued = flushQueue();
    queued.forEach(msg => ws.send(JSON.stringify(msg)));

    ws.on('close', () => {
      logger.warn({ msg: 'WS client disconnected', clientId });
      removeClient(clientId);
    });

    ws.isAlive = true;
    ws.on('pong', () => (ws.isAlive = true));
  });

  setInterval(() => {
    const clients = getClients();

    clients.forEach((ws, clientId) => {
      if (!ws.isAlive) {
        ws.terminate();
        removeClient(clientId);
        return;
      }

      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);
};