import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  createRoom,
  joinRoom,
  leaveRoom,
  setDifficulty,
  setReady,
  getRoom,
  sanitizeRoom,
  resetForRematch,
  clearAllRooms,
} from '../game/rooms.js';

describe('rooms', () => {
  beforeEach(() => clearAllRooms());

  it('US-1: host creates room with 4-char code', () => {
    const room = createRoom('host1', 'Alice');
    assert.match(room.code, /^[A-Z0-9]{4}$/);
    assert.equal(room.hostId, 'host1');
    assert.equal(room.players.length, 1);
    assert.equal(room.status, 'waiting');
  });

  it('US-2: guest joins with code and name', () => {
    const room = createRoom('host1', 'Alice');
    const result = joinRoom(room.code, 'guest1', 'Bob');
    assert.ok(result.room);
    assert.equal(result.room.players.length, 2);
    assert.equal(result.room.players[1].name, 'Bob');
  });

  it('rejects join when room not found', () => {
    const result = joinRoom('FAKE', 'p1', 'Bob');
    assert.equal(result.error, 'Room not found');
  });

  it('rejects join when room is full', () => {
    const room = createRoom('host1', 'Alice');
    joinRoom(room.code, 'guest1', 'Bob');
    const result = joinRoom(room.code, 'guest2', 'Carol');
    assert.equal(result.error, 'Room is full');
  });

  it('US-3: host can set difficulty', () => {
    const room = createRoom('host1', 'Alice');
    const result = setDifficulty(room.code, 'host1', 'hard');
    assert.equal(result.room.difficulty, 'hard');
  });

  it('non-host cannot set difficulty', () => {
    const room = createRoom('host1', 'Alice');
    joinRoom(room.code, 'guest1', 'Bob');
    const result = setDifficulty(room.code, 'guest1', 'easy');
    assert.equal(result.error, 'Only host can set difficulty');
  });

  it('US-8: ready state toggles per player', () => {
    const room = createRoom('host1', 'Alice');
    joinRoom(room.code, 'guest1', 'Bob');
    setReady(room.code, 'host1', true);
    setReady(room.code, 'guest1', true);
    const updated = getRoom(room.code);
    assert.ok(updated.players.every((p) => p.ready));
  });

  it('sanitizeRoom hides internal state', () => {
    const room = createRoom('host1', 'Alice');
    room.timers = [setTimeout(() => {}, 9999)];
    room.game = { secret: true };
    const safe = sanitizeRoom(room);
    assert.ok(!('timers' in safe));
    assert.ok(!('game' in safe));
    clearTimeout(room.timers[0]);
  });

  it('leaveRoom transfers host and resets state', () => {
    const room = createRoom('host1', 'Alice');
    joinRoom(room.code, 'guest1', 'Bob');
    const updated = leaveRoom(room.code, 'host1');
    assert.equal(updated.hostId, 'guest1');
    assert.equal(updated.status, 'waiting');
  });

  it('rematch resets scores and ready flags', () => {
    const room = createRoom('host1', 'Alice');
    joinRoom(room.code, 'guest1', 'Bob');
    room.players[0].score = 999;
    room.players[0].ready = true;
    room.status = 'finished';
    resetForRematch(room);
    assert.equal(room.status, 'waiting');
    assert.ok(room.players.every((p) => p.score === 0 && !p.ready));
  });
});
