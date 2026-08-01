const rooms = new Map();
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateCode() {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  if (rooms.has(code)) return generateCode();
  return code;
}

function createPlayer(id, name) {
  return { id, name, ready: false, score: 0, combo: 0 };
}

export function sanitizeRoom(room) {
  if (!room) return null;
  return {
    code: room.code,
    hostId: room.hostId,
    difficulty: room.difficulty,
    status: room.status,
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      ready: p.ready,
      score: p.score,
      combo: p.combo,
    })),
  };
}

export function createRoom(hostId, hostName) {
  const code = generateCode();
  const room = {
    code,
    hostId,
    difficulty: 'medium',
    status: 'waiting',
    players: [createPlayer(hostId, hostName)],
    timers: [],
    game: null,
  };
  rooms.set(code, room);
  return room;
}

export function getRoom(code) {
  return rooms.get(code?.toUpperCase()) ?? null;
}

export function joinRoom(code, playerId, playerName) {
  const room = getRoom(code);
  if (!room) return { error: 'Room not found' };
  if (room.players.length >= 2) return { error: 'Room is full' };
  if (room.status !== 'waiting' && room.status !== 'finished') {
    return { error: 'Game already in progress' };
  }
  room.players.push(createPlayer(playerId, playerName));
  return { room };
}

export function leaveRoom(code, playerId) {
  const room = getRoom(code);
  if (!room) return null;

  clearRoomTimers(room);
  room.players = room.players.filter((p) => p.id !== playerId);

  if (room.players.length === 0) {
    rooms.delete(room.code);
    return null;
  }

  if (room.hostId === playerId) {
    room.hostId = room.players[0].id;
  }

  room.status = 'waiting';
  room.game = null;
  room.players.forEach((p) => {
    p.ready = false;
    p.score = 0;
    p.combo = 0;
  });

  return room;
}

export function setDifficulty(code, hostId, difficulty) {
  const room = getRoom(code);
  if (!room) return { error: 'Room not found' };
  if (room.hostId !== hostId) return { error: 'Only host can set difficulty' };
  if (!['easy', 'medium', 'hard'].includes(difficulty)) return { error: 'Invalid difficulty' };
  room.difficulty = difficulty;
  return { room };
}

export function setReady(code, playerId, ready) {
  const room = getRoom(code);
  if (!room) return { error: 'Room not found' };
  const player = room.players.find((p) => p.id === playerId);
  if (!player) return { error: 'Player not in room' };
  player.ready = ready;
  return { room };
}

export function resetForRematch(room) {
  clearRoomTimers(room);
  room.status = 'waiting';
  room.game = null;
  room.players.forEach((p) => {
    p.ready = false;
    p.score = 0;
    p.combo = 0;
  });
  return room;
}

export function clearRoomTimers(room) {
  if (!room?.timers) return;
  room.timers.forEach(clearTimeout);
  room.timers = [];
}

export function addTimer(room, timerId) {
  room.timers.push(timerId);
}

export function findRoomByPlayer(playerId) {
  for (const room of rooms.values()) {
    if (room.players.some((p) => p.id === playerId)) return room;
  }
  return null;
}

/** @internal test helper */
export function clearAllRooms() {
  for (const room of rooms.values()) {
    clearRoomTimers(room);
  }
  rooms.clear();
}
