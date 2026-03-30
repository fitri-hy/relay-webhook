const clients = new Map();

export const addClient = (clientId, ws) => {
  clients.set(clientId, ws);
};

export const removeClient = (clientId) => {
  clients.delete(clientId);
};

export const getClient = (clientId) => {
  return clients.get(clientId);
};

export const getClients = () => clients;