import { getRoom } from '../game/rooms.js';
import { handleSubmit } from '../game/engine.js';

export function registerGameHandlers(io, socket) {
  socket.on('game:submit', ({ wordId, typed }) => {
    const room = getRoom(socket.data.roomCode);
    if (!room) {
      socket.emit('error', { message: 'Not in a room' });
      return;
    }

    const result = handleSubmit(io, room, socket.id, wordId, typed ?? '');
    if (result?.error) {
      socket.emit('error', { message: result.error });
    }
  });
}
