# TypeBeat

Guitar Hero-style typing game for two players. Words scroll toward a hit line — type fast and accurately to score.

## Local Development

### Prerequisites

- Node.js 18+

### Server

```bash
cd server
npm install
npm run dev
```

Runs on `http://localhost:3001`

### Client

```bash
cd client
npm install
npm run dev
```

Runs on `http://localhost:5173`

Create a `.env` in `client/` (optional for local):

```
VITE_SERVER_URL=http://localhost:3001
```

### Play locally

1. Start server and client in separate terminals
2. Open two browser tabs at `http://localhost:5173`
3. Tab A: Create Room → share code
4. Tab B: Join Room with code
5. Both ready → Host starts

## Deploy

### Railway (Server)

1. New project → Deploy from repo → root directory `server`
2. Variables:
   - `PORT=3001`
   - `CLIENT_URL=https://your-app.vercel.app`
3. Start command: `node index.js`
4. Copy the public Railway URL

### Vercel (Client)

1. Import repo → root directory `client`
2. Build command: `npm run build`
3. Output directory: `dist`
4. Environment variable:
   - `VITE_SERVER_URL=https://your-app.up.railway.app`
5. Redeploy after server URL is set

### CORS

Set `CLIENT_URL` on the server to your exact Vercel URL (no trailing slash).

## Docs

- [PRD.md](./PRD.md) — Product requirements
- [RFC-001-event-driven.md](./RFC-001-event-driven.md) — Technical design
- [VERIFICATION.md](./VERIFICATION.md) — User story & test coverage matrix

## Testing

```bash
cd server && npm test   # 31 unit + integration tests
cd client && npm test   # client unit tests
cd client && npm run lint
```

## Stack

- **Client:** React 19, Vite, Tailwind v4, Socket.IO client, React Router
- **Server:** Express 5, Socket.IO, in-memory rooms
