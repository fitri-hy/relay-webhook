# Relay (Webhook)

A relay server to forward webhooks from the internet to your local environment in real-time using WebSocket.

<img src="./ss.png" alt="flow" />
---

## Features

* Real-time relay (WebSocket)
* Multi-client support (broadcast, single target, multiple targets)
* Secure (API Key + HMAC Signature)
* Queue (prevents data loss when clients are offline)
* Retry mechanism for failed messages
* Auto-reconnect for clients

---

## Setup

#### Install dependencies

```bash
npm install
```

#### Setup `.env`

```env
PORT=3000
API_KEY=supersecret
WEBHOOK_SECRET=supersecret
WS_TOKEN=supersecret

# Queue
QUEUE_ENABLED=true
MAX_QUEUE=100

# Rate limit
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=100
RATE_LIMIT_MESSAGE=Too many requests

# Retry
MAX_RETRY=5
RETRY_DELAY_MS=3000
```

#### Start the server

```bash
npm run start
```

---

## Client

#### Create `client.js`

```js
import WebSocket from 'ws';

const clientId = 'client-1';
const token = 'supersecret';
const wsUrl = `ws://localhost:3000?token=${token}&clientId=${clientId}`;

function connect() {
  const ws = new WebSocket(wsUrl);

  ws.on('open', () => {
    console.log('Connected as', clientId);
  });

  ws.on('message', (msg) => {
    try {
      const data = JSON.parse(msg.toString());
      console.log(data);
    } catch {
      console.log(msg.toString());
    }
  });

  ws.on('close', () => {
    console.log('Disconnected, reconnecting...');
    setTimeout(connect, 2000);
  });

  ws.on('error', (err) => {
    console.log('Error:', err.message);
  });
}

connect();
```

#### Run the client

```bash
node client.js
```

Expected output:

```bash
Connected as client
```

---

## Sending Webhooks (Postman)

#### Endpoint

```
POST http://localhost:3000/api/webhook
```

#### Headers

```
x-api-key: supersecret
Content-Type: application/json
```

#### Generate Signature (HMAC)

Example in Postman (Pre-request script):

```js
const crypto = require('crypto-js');

const body = pm.request.body.raw;
const signature = crypto.HmacSHA256(body, "supersecret").toString();

pm.request.headers.upsert({
  key: "x-signature",
  value: signature
});
```

---

## Request Body

#### Broadcast to all clients

```json
{
  "event": "deploy",
  "message": "Hello all clients"
}
```

#### Send to a single client

```json
{
  "data": {
    "target": "client-1",
    "event": "deploy",
    "message": "only for client-1"
  }
}
```

#### Send to multiple clients

```json
{
  "data": {
    "targets": ["client-1","client-2"],
    "event": "deploy",
    "message": "only for client-1 & client-2"
  }
}
```

---

## Response

Responses are now informative:

#### Single target online

```json
{
  "success": true,
  "sentTo": ["client-1"]
}
```

#### Single target offline

```json
{
  "success": false,
  "message": "Client client-2 offline",
  "queued": true,
  "clients": ["client-2"]
}
```

#### Multiple targets

```json
{
  "success": true,
  "sentTo": ["client-1", "client-2"]
}
```

#### Broadcast

```json
{
  "success": true,
  "sentTo": ["client-1", "client-2", "client-3"]
}
```

---

## How It Works

```
Webhook → Relay Server → WebSocket → Client(s)
```

1. Webhook is received by the server
2. Server processes the target (single/multiple/broadcast)
3. If client is offline, the message is queued
4. Clients receive payload in real-time when connected

---

## Notes

* Clients must be online for real-time delivery
* Queue stores messages when clients are offline
* Automatic retry for failed messages
* Signature & API key must be valid

---

## Folder Structure

```
relay-server/
│
├── src/
│   ├── config/
│   │   └── env.js
│   │
│   ├── controllers/
│   │   └── webhook.controller.js
│   │
│   ├── services/
│   │   └── relay.service.js
│   │
│   ├── websocket/
│   │   ├── ws.server.js
│   │   └── ws.manager.js
│   │
│   ├── routes/
│   │   └── webhook.route.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── signature.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   └── error.middleware.js
│   │
│   ├── utils/
│   │   ├── logger.js
│   │   └── crypto.js 
│   │
│   ├── queue/
│   │   └── memory.queue.js
│   │
│   ├── security/
│   │   └── websocket.auth.js
│   │
│   └── app.js
│
├── .env
├── server.js
├── package.json
└── README.md
```