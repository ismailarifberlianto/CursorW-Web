import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { registerRoomHandlers } from './handlers/roomHandlers.js';
import { registerGameHandlers } from './handlers/gameHandlers.js';

export function createApp(options = {}) {
  const clientUrl = options.clientUrl ?? process.env.CLIENT_URL ?? '*';

  const app = express();
  app.use(cors({ origin: clientUrl }));
  app.get('/health', (_, res) => res.json({ ok: true }));

  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: clientUrl },
  });

  io.on('connection', (socket) => {
    socket.emit('connected', { id: socket.id });
    registerRoomHandlers(io, socket);
    registerGameHandlers(io, socket);
  });

  return { app, httpServer, io };
}
