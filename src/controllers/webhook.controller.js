import { relay } from '../services/relay.service.js';

export const handleWebhook = (req, res) => {
  const payload = {
    meta: { receivedAt: new Date().toISOString() },
    data: req.body,
  };

  const result = relay(payload);

  res.status(200).json(result);
};