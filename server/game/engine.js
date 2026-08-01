import { pickWords, getDifficultyConfig } from './words.js';
import {
  resolveSubmission,
  applyCombo,
  calculateWpm,
  determineWinner,
} from './scoring.js';
import {
  clearRoomTimers,
  addTimer,
  sanitizeRoom,
  resetForRematch,
} from './rooms.js';

let wordCounter = 0;

function nextWordId() {
  wordCounter += 1;
  return `w${wordCounter}`;
}

function initPlayerStats(playerId) {
  return {
    perfect: 0,
    good: 0,
    miss: 0,
    wpm: 0,
    totalChars: 0,
    elapsedMs: 0,
  };
}

function timeToCrossLane(config) {
  const hitLineX = config.laneWidth * config.hitLineRatio;
  return ((config.laneWidth - hitLineX) / config.speed) * 1000;
}

export function startCountdown(io, room) {
  room.status = 'countdown';
  io.to(room.code).emit('room:updated', { room: sanitizeRoom(room) });
  let seconds = 3;

  const tick = () => {
    io.to(room.code).emit('game:countdown', { seconds });
    if (seconds === 0) {
      startGame(io, room);
      return;
    }
    seconds -= 1;
    const id = setTimeout(tick, 1000);
    addTimer(room, id);
  };

  tick();
}

export function startGame(io, room) {
  clearRoomTimers(room);
  const config = getDifficultyConfig(room.difficulty);
  const startTime = Date.now();

  room.status = 'playing';
  room.players.forEach((p) => {
    p.score = 0;
    p.combo = 0;
  });

  const playerQueues = {};
  const stats = {};

  room.players.forEach((player) => {
    const words = pickWords(room.difficulty);
    playerQueues[player.id] = {
      words: words.map((text) => ({ text, id: nextWordId() })),
      index: 0,
      activeWord: null,
    };
    stats[player.id] = initPlayerStats(player.id);
  });

  room.game = {
    startTime,
    config,
    playerQueues,
    stats,
    resolvedCount: 0,
    totalWords: room.players.reduce((sum, p) => sum + playerQueues[p.id].words.length, 0),
  };

  io.to(room.code).emit('game:started', {
    startTime,
    config: {
      speed: config.speed,
      hitLineRatio: config.hitLineRatio,
      graceMs: config.graceMs,
      laneWidth: config.laneWidth,
    },
  });

  io.to(room.code).emit('room:updated', { room: sanitizeRoom(room) });

  room.players.forEach((player) => {
    spawnNextWord(io, room, player.id);
  });
}

function spawnNextWord(io, room, playerId) {
  const queue = room.game.playerQueues[playerId];
  if (!queue || queue.index >= queue.words.length) return;

  const entry = queue.words[queue.index];
  queue.index += 1;

  const word = {
    id: entry.id,
    text: entry.text,
    playerId,
    spawnAt: Date.now(),
    speed: room.game.config.speed,
    status: 'active',
  };

  queue.activeWord = word;

  io.to(room.code).emit('game:wordSpawn', { playerId, word });

  const crossTime = timeToCrossLane(room.game.config);
  const missAt = crossTime + room.game.config.graceMs;

  const missTimer = setTimeout(() => {
    resolveWord(io, room, playerId, word.id, 'miss', 0);
  }, missAt);

  addTimer(room, missTimer);
  word.missTimer = missTimer;
}

function resolveWord(io, room, playerId, wordId, result, points) {
  if (!room.game || room.status !== 'playing') return;

  const queue = room.game.playerQueues[playerId];
  if (!queue?.activeWord || queue.activeWord.id !== wordId) return;
  if (queue.activeWord.status !== 'active') return;

  const word = queue.activeWord;
  word.status = result === 'miss' ? 'miss' : 'hit';

  if (word.missTimer) {
    clearTimeout(word.missTimer);
  }

  const player = room.players.find((p) => p.id === playerId);
  const stats = room.game.stats[playerId];

  if (result === 'perfect') stats.perfect += 1;
  else if (result === 'good') stats.good += 1;
  else stats.miss += 1;

  if (result !== 'miss') {
    stats.totalChars += word.text.length;
    stats.elapsedMs = Date.now() - room.game.startTime;
  }

  if (player && result !== 'miss') {
    const comboResult = applyCombo(points, player.combo, result);
    player.score += comboResult.points;
    player.combo = comboResult.combo;
  } else if (player) {
    player.combo = 0;
  }

  queue.activeWord = null;
  room.game.resolvedCount += 1;

  io.to(room.code).emit('game:wordResolved', {
    playerId,
    wordId,
    result,
    points: result === 'miss' ? 0 : points,
  });

  io.to(room.code).emit('game:scoreUpdate', {
    playerId,
    score: player?.score ?? 0,
    combo: player?.combo ?? 0,
  });

  if (queue.index < queue.words.length) {
    const spawnDelay = setTimeout(() => {
      spawnNextWord(io, room, playerId);
    }, room.game.config.spawnInterval);
    addTimer(room, spawnDelay);
  }

  if (room.game.resolvedCount >= room.game.totalWords) {
    finishGame(io, room);
  }
}

export function handleSubmit(io, room, playerId, wordId, typed) {
  if (!room.game || room.status !== 'playing') return { error: 'Game not active' };

  const queue = room.game.playerQueues[playerId];
  if (!queue?.activeWord || queue.activeWord.id !== wordId) {
    return { error: 'Word not active' };
  }

  const word = queue.activeWord;
  const now = Date.now();
  const resolution = resolveSubmission(word, typed, now, room.game.config);

  if (!resolution.valid) {
    return { error: 'Incorrect word' };
  }

  resolveWord(io, room, playerId, wordId, resolution.result, resolution.points);
  return { ok: true };
}

function finishGame(io, room) {
  room.status = 'finished';
  clearRoomTimers(room);

  const stats = {};
  const scores = {};

  room.players.forEach((player) => {
    const ps = room.game.stats[player.id];
    ps.wpm = calculateWpm(ps, ps.totalChars);
    stats[player.id] = {
      perfect: ps.perfect,
      good: ps.good,
      miss: ps.miss,
      wpm: ps.wpm,
    };
    scores[player.id] = player.score;
  });

  const winnerId = determineWinner(room.players, stats);

  io.to(room.code).emit('game:finished', { scores, stats, winnerId });
  io.to(room.code).emit('room:updated', { room: sanitizeRoom(room) });
}

export function handleRematch(io, room) {
  resetForRematch(room);
  io.to(room.code).emit('room:updated', { room: sanitizeRoom(room) });
}
