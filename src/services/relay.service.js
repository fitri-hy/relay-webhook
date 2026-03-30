import { getClients, getClient } from '../websocket/ws.manager.js';
import { enqueue } from '../queue/memory.queue.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';
import crypto from 'crypto';

export const relay = (payload) => {
  const inner = payload.data || {};
  const target = inner.target;
  const targets = inner.targets;

  const { target: _t, targets: _ts, ...cleanInner } = inner;

  const message = {
    id: generateId(),
    timestamp: new Date().toISOString(),
    retry: 0,
    data: {
      ...payload,
      data: cleanInner,
    },
  };

  if (target) return sendToClient(target, message);
  if (targets && Array.isArray(targets)) return sendToMultiple(targets, message);
  return broadcast(message);
};

function broadcast(message) {
  const clients = getClients();
  if (!clients || clients.size === 0)
    return handleQueue(message, 'No clients connected', []);

  const sentClients = [];
  clients.forEach((client, clientId) => {
    if (client.readyState !== 1) return;
    sendWithRetry(client, message);
    sentClients.push(clientId);
  });

  if (sentClients.length === 0) return handleQueue(message, 'All clients offline', []);

  logger.info({ msg: 'Broadcast sent', messageId: message.id, clients: sentClients });
  return { success: true, sentTo: sentClients };
}

function sendToClient(clientId, message) {
  const client = getClient(clientId);
  if (!client || client.readyState !== 1)
    return handleQueue(message, `Client ${clientId} offline`, [clientId]);

  sendWithRetry(client, message);
  logger.info({ msg: 'Sent to client', clientId, messageId: message.id });
  return { success: true, sentTo: [clientId] };
}

function sendToMultiple(targets, message) {
  const sentClients = [];
  targets.forEach((clientId) => {
    const client = getClient(clientId);
    if (!client || client.readyState !== 1) return;
    sendWithRetry(client, message);
    sentClients.push(clientId);
  });

  if (sentClients.length === 0) return handleQueue(message, 'All target clients offline', targets);

  logger.info({ msg: 'Sent to multiple clients', targets: sentClients, messageId: message.id });
  return { success: true, sentTo: sentClients };
}

function sendWithRetry(client, message) {
  try {
    client.send(JSON.stringify(message), (err) => {
      if (err) retrySend(client, message, err);
    });
  } catch (err) {
    retrySend(client, message, err);
  }
}

function retrySend(client, message, error) {
  if (message.retry >= env.maxRetry)
    return handleQueue(message, 'Max retry reached', [], error);

  message.retry++;
  logger.warn({ msg: 'Retry send', retry: message.retry, messageId: message.id });

  setTimeout(() => {
    if (client.readyState !== 1)
      return handleQueue(message, 'Client lost during retry', [], error);

    sendWithRetry(client, message);
  }, env.retryDelayMs * message.retry);
}

function handleQueue(message, reason, clients = [], error = null) {
  if (env.queueEnabled) enqueue(message);

  if (error) logger.error({ msg: 'Relay error', error: error.message, messageId: message.id });

  logger.warn({ msg: 'Relay info', reason, queued: env.queueEnabled, clients });

  return {
    success: false,
    message: reason,
    queued: env.queueEnabled,
    clients,
  };
}

function generateId() {
  return crypto.randomUUID();
}