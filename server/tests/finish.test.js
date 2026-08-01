import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRoom, joinRoom, clearAllRooms, clearRoomTimers } from '../game/rooms.js';
import { startGame, handleSubmit } from '../game/engine.js';

function mockIo() {
  const events = [];
  return {
    events,
    to: () => ({
      emit: (event, payload) => events.push({ event, payload }),
    }),
  };
}

describe('US-7 finish game', () => {
  beforeEach(() => clearAllRooms());

  it('emits game:finished with winner when all words resolved', () => {
    const room = createRoom('p1', 'Alice');
    joinRoom(room.code, 'p2', 'Bob');
    room.difficulty = 'easy';
    const io = mockIo();
    startGame(io, room);

    clearRoomTimers(room);
    room.game.totalWords = 2;
    room.game.config.spawnInterval = 0;

    const w1 = room.game.playerQueues.p1.activeWord;
    const w2 = room.game.playerQueues.p2.activeWord;
    assert.ok(w1);
    assert.ok(w2);

    handleSubmit(io, room, 'p1', w1.id, w1.text);
    handleSubmit(io, room, 'p2', w2.id, w2.text);

    const finished = io.events.find((e) => e.event === 'game:finished');
    assert.ok(finished, 'game:finished should be emitted');
    assert.ok(finished.payload.winnerId);
    assert.ok(finished.payload.scores);
    assert.ok(finished.payload.stats);
    assert.equal(room.status, 'finished');
  });
});
