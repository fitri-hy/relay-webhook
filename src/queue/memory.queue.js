import { env } from '../config/env.js';

const queue = [];

export const enqueue = (data) => {
  if (!env.queueEnabled) return;

  if (queue.length >= env.maxQueue) {
    queue.shift();
  }

  queue.push(data);
};

export const flushQueue = () => {
  if (!env.queueEnabled) return [];

  const data = [...queue];
  queue.length = 0;
  return data;
};

export const size = () => {
  if (!env.queueEnabled) return 0;
  return queue.length;
};