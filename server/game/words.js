const WORD_POOLS = {
  easy: [
    'love', 'kiss', 'heart', 'smile', 'dance', 'moon', 'star', 'happy', 'sweet', 'hug',
    'dream', 'bliss', 'charm', 'cupid', 'petal', 'spark', 'warm', 'joy', 'cute', 'dear',
    'hope', 'peace', 'grace', 'light', 'song', 'gift', 'rose', 'bond', 'trust', 'care',
  ],
  medium: [
    'together', 'rhythm', 'sparkle', 'melody', 'partner', 'typing', 'challenge', 'victory',
    'sunset', 'forever', 'guitar', 'concert', 'passion', 'harmony', 'whisper', 'adventure',
    'champion', 'keyboard', 'romance', 'freestyle', 'encore', 'duet', 'crescendo', 'tempo',
    'serenade', 'twilight', 'firework', 'soulmate', 'playful', 'magnetic', 'electric',
  ],
  hard: [
    'synchronize', 'extraordinary', 'rhythmically', 'accomplishment', 'simultaneously',
    'wholeheartedly', 'mischievous', 'pronunciation', 'unquestionably', 'affectionately',
    'quintessential', 'conscientious', 'infrastructure', 'philosophical', 'revolutionary',
    'characteristically', 'entrepreneurship', 'uncharacteristically', 'international',
    'psychological', 'bureaucracy', 'acknowledgment', 'compatibility', 'responsibility',
    'sophisticated', 'transformation', 'unbelievable', 'communication', 'determination',
  ],
};

const DIFFICULTY_CONFIG = {
  easy: { minWords: 3, maxWords: 5, speed: 80, spawnInterval: 3500, graceMs: 300 },
  medium: { minWords: 5, maxWords: 7, speed: 120, spawnInterval: 2800, graceMs: 300 },
  hard: { minWords: 8, maxWords: 10, speed: 180, spawnInterval: 2000, graceMs: 300 },
};

const LANE_WIDTH = 1000;
const HIT_LINE_RATIO = 0.15;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickWords(difficulty) {
  const config = DIFFICULTY_CONFIG[difficulty];
  const count = randomInt(config.minWords, config.maxWords);
  const pool = shuffle(WORD_POOLS[difficulty]);
  return pool.slice(0, count);
}

export function getDifficultyConfig(difficulty) {
  return {
    ...DIFFICULTY_CONFIG[difficulty],
    laneWidth: LANE_WIDTH,
    hitLineRatio: HIT_LINE_RATIO,
  };
}

export function getGameConfig() {
  return { laneWidth: LANE_WIDTH, hitLineRatio: HIT_LINE_RATIO };
}

export { WORD_POOLS, DIFFICULTY_CONFIG };
