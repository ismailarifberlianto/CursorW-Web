import {
  createRoom,
  getRoom,
  joinRoom,
  leaveRoom,
  setDifficulty,
  setReady,
  sanitizeRoom,
  findRoomByPlayer,
} from '../game/rooms.js';
import { startCountdown, handleRematch } from '../game/engine.js';

export function registerRoomHandlers(io, socket) {
  socket.on('room:create', ({ playerName }) => {
    if (!playerName?.trim()) {
      socket.emit('error', { message: 'Name is required' });
      return;
    }

    const room = createRoom(socket.id, playerName.trim());
    socket.join(room.code);
    socket.data.roomCode = room.code;
    socket.data.playerName = playerName.trim();

    socket.emit('room:updated', { room: sanitizeRoom(room) });
  });

  socket.on('room:join', ({ code, playerName }) => {
    if (!code || !playerName?.trim()) {
      socket.emit('error', { message: 'Code and name are required' });
      return;
    }

    const result = joinRoom(code, socket.id, playerName.trim());
    if (result.error) {
      socket.emit('error', { message: result.error });
      return;
    }

    socket.join(result.room.code);
    socket.data.roomCode = result.room.code;
    socket.data.playerName = playerName.trim();

    io.to(result.room.code).emit('room:updated', { room: sanitizeRoom(result.room) });
  });

  socket.on('room:setDifficulty', ({ difficulty }) => {
    const room = getRoom(socket.data.roomCode);
    if (!room) {
      socket.emit('error', { message: 'Not in a room' });
      return;
    }

    const result = setDifficulty(room.code, socket.id, difficulty);
    if (result.error) {
      socket.emit('error', { message: result.error });
      return;
    }

    io.to(room.code).emit('room:updated', { room: sanitizeRoom(result.room) });
  });

  socket.on('room:ready', ({ ready }) => {
    const room = getRoom(socket.data.roomCode);
    if (!room) {
      socket.emit('error', { message: 'Not in a room' });
      return;
    }

    const result = setReady(room.code, socket.id, !!ready);
    if (result.error) {
      socket.emit('error', { message: result.error });
      return;
    }

    io.to(room.code).emit('room:updated', { room: sanitizeRoom(result.room) });
  });

  socket.on('room:start', () => {
    const room = getRoom(socket.data.roomCode);
    if (!room) {
      socket.emit('error', { message: 'Not in a room' });
      return;
    }
    if (room.hostId !== socket.id) {
      socket.emit('error', { message: 'Only host can start' });
      return;
    }
    if (room.players.length < 2) {
      socket.emit('error', { message: 'Need 2 players' });
      return;
    }
    if (!room.players.every((p) => p.ready)) {
      socket.emit('error', { message: 'All players must be ready' });
      return;
    }

    startCountdown(io, room);
  });

  socket.on('room:rematch', () => {
    const room = getRoom(socket.data.roomCode);
    if (!room) {
      socket.emit('error', { message: 'Not in a room' });
      return;
    }
    handleRematch(io, room);
  });

  socket.on('room:leave', () => {
    const room = getRoom(socket.data.roomCode);
    if (!room) return;

    const updated = leaveRoom(room.code, socket.id);
    socket.leave(room.code);
    socket.data.roomCode = null;

    if (updated) {
      io.to(updated.code).emit('room:updated', { room: sanitizeRoom(updated) });
    }
  });

  socket.on('disconnect', () => {
    const room = findRoomByPlayer(socket.id);
    if (!room) return;

    const updated = leaveRoom(room.code, socket.id);
    if (updated) {
      io.to(updated.code).emit('room:updated', { room: sanitizeRoom(updated) });
    }
  });
}
