import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { io as ioc } from 'socket.io-client';
import { createApp } from '../app.js';
import { clearAllRooms } from '../game/rooms.js';

function waitForEvent(socket, event, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${event}`)), timeoutMs);
    socket.once(event, (payload) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

function connectClient(port) {
  return ioc(`http://localhost:${port}`, {
    transports: ['websocket'],
    forceNew: true,
  });
}

describe('socket integration', () => {
  let httpServer;
  let port;

  before(async () => {
    const app = createApp();
    httpServer = app.httpServer;
    await new Promise((resolve) => {
      httpServer.listen(0, resolve);
    });
    port = httpServer.address().port;
  });

  after(async () => {
    await new Promise((resolve) => httpServer.close(resolve));
  });

  beforeEach(() => clearAllRooms());

  it('US-1 + US-2: create and join room flow', async () => {
    const host = connectClient(port);
    const guest = connectClient(port);

    await waitForEvent(host, 'connected');

    host.emit('room:create', { playerName: 'Alice' });
    const hostRoom = await waitForEvent(host, 'room:updated');
    assert.match(hostRoom.room.code, /^[A-Z0-9]{4}$/);

    guest.emit('room:join', { code: hostRoom.room.code, playerName: 'Bob' });
    const guestRoom = await waitForEvent(guest, 'room:updated');
    assert.equal(guestRoom.room.players.length, 2);

    host.disconnect();
    guest.disconnect();
  });

  it('non-host cannot start without ready (edge case)', async () => {
    const host = connectClient(port);
    const guest = connectClient(port);

    await waitForEvent(host, 'connected');
    await waitForEvent(guest, 'connected');

    host.emit('room:create', { playerName: 'Alice' });
    const { room } = await waitForEvent(host, 'room:updated');

    guest.emit('room:join', { code: room.code, playerName: 'Bob' });
    await waitForEvent(guest, 'room:updated');

    guest.emit('room:start', {});
    const err = await waitForEvent(guest, 'error');
    assert.equal(err.message, 'Only host can start');

    host.disconnect();
    guest.disconnect();
  });

  it('US-8: host starts when both ready emits countdown', async () => {
    const host = connectClient(port);
    const guest = connectClient(port);

    await waitForEvent(host, 'connected');
    await waitForEvent(guest, 'connected');

    host.emit('room:create', { playerName: 'Alice' });
    const { room } = await waitForEvent(host, 'room:updated');

    guest.emit('room:join', { code: room.code, playerName: 'Bob' });
    await waitForEvent(guest, 'room:updated');

    host.emit('room:setDifficulty', { difficulty: 'easy' });
    await waitForEvent(host, 'room:updated');

    host.emit('room:ready', { ready: true });
    guest.emit('room:ready', { ready: true });
    await waitForEvent(host, 'room:updated');

    host.emit('room:start', {});
    const countdown = await waitForEvent(host, 'game:countdown');
    assert.equal(countdown.seconds, 3);

    host.disconnect();
    guest.disconnect();
  });

  it('GET /health returns ok', async () => {
    const res = await fetch(`http://localhost:${port}/health`);
    const body = await res.json();
    assert.equal(body.ok, true);
  });
});
