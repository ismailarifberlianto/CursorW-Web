import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRoom, joinRoom, clearAllRooms, getRoom } from '../game/rooms.js';
import { handleSubmit, startGame } from '../game/engine.js';

function mockIo(roomCode) {
  const events = [];
  return {
    events,
    to: () => ({
      emit: (event, payload) => events.push({ event, payload, roomCode }),
    }),
  };
}

describe('engine', () => {
  beforeEach(() => clearAllRooms());

  it('handleSubmit scores a perfect hit (US-5, US-6)', () => {
    const room = createRoom('p1', 'Alice');
    joinRoom(room.code, 'p2', 'Bob');
    room.difficulty = 'easy';
    const io = mockIo(room.code);

    startGame(io, room);

    const queue = room.game.playerQueues['p1'];
    const word = queue.activeWord;
    assert.ok(word);

    const result = handleSubmit(io, room, 'p1', word.id, word.text);
    assert.equal(result.ok, true);

    const player = room.players.find((p) => p.id === 'p1');
    assert.ok(player.score > 0);

    const scoreEvent = io.events.find((e) => e.event === 'game:scoreUpdate');
    assert.ok(scoreEvent);
    assert.equal(scoreEvent.payload.playerId, 'p1');
  });

  it('handleSubmit rejects wrong word', () => {
    const room = createRoom('p1', 'Alice');
    joinRoom(room.code, 'p2', 'Bob');
    const io = mockIo(room.code);
    startGame(io, room);

    const word = room.game.playerQueues['p1'].activeWord;
    const result = handleSubmit(io, room, 'p1', word.id, 'wrongword');
    assert.equal(result.error, 'Incorrect word');
  });

  it('handleSubmit rejects inactive word id', () => {
    const room = createRoom('p1', 'Alice');
    joinRoom(room.code, 'p2', 'Bob');
    const io = mockIo(room.code);
    startGame(io, room);

    const result = handleSubmit(io, room, 'p1', 'fake-id', 'love');
    assert.equal(result.error, 'Word not active');
  });

  it('startGame assigns words per difficulty range', () => {
    const room = createRoom('p1', 'Alice');
    joinRoom(room.code, 'p2', 'Bob');
    room.difficulty = 'easy';
    startGame(mockIo(room.code), room);

    const p1Count = room.game.playerQueues['p1'].words.length;
    const p2Count = room.game.playerQueues['p2'].words.length;
    assert.ok(p1Count >= 3 && p1Count <= 5);
    assert.ok(p2Count >= 3 && p2Count <= 5);
    assert.equal(room.status, 'playing');
  });
});
