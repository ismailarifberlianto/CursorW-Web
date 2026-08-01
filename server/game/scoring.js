const LANE_WIDTH = 1000;
const HIT_LINE_RATIO = 0.15;

export function getWordPosition(word, now, config) {
  const laneWidth = config.laneWidth ?? LANE_WIDTH;
  const spawnX = laneWidth;
  const elapsed = now - word.spawnAt;
  return spawnX - (word.speed * elapsed) / 1000;
}

export function resolveSubmission(word, typed, now, config) {
  const laneWidth = config.laneWidth ?? LANE_WIDTH;
  const hitLineRatio = config.hitLineRatio ?? HIT_LINE_RATIO;
  const graceMs = config.graceMs ?? 300;

  const hitLineX = laneWidth * hitLineRatio;
  const graceDistance = (word.speed * graceMs) / 1000;

  if (typed.toLowerCase() !== word.text.toLowerCase()) {
    return { valid: false };
  }

  const currentX = getWordPosition(word, now, config);

  let result;
  if (currentX >= hitLineX) {
    result = 'perfect';
  } else if (currentX >= hitLineX - graceDistance) {
    result = 'good';
  } else {
    result = 'miss';
  }

  const distanceRemaining = Math.max(0, currentX - hitLineX);
  const totalTravel = laneWidth * (1 - hitLineRatio);
  const points = calculatePoints(result, distanceRemaining, totalTravel);

  return { valid: true, result, points, distanceRemaining };
}

export function calculatePoints(result, distanceRemaining, totalTravel) {
  if (result === 'miss') return 0;

  if (result === 'perfect') {
    const speedBonus = Math.floor((distanceRemaining / totalTravel) * 100);
    return 100 + speedBonus;
  }

  if (result === 'good') {
    const speedBonus = Math.floor((distanceRemaining / totalTravel) * 25);
    return 50 + speedBonus;
  }

  return 0;
}

export function applyCombo(points, combo, result) {
  if (result !== 'perfect') {
    return { points, combo: 0 };
  }
  const newCombo = combo + 1;
  const comboBonus = Math.min((newCombo - 1) * 5, 50);
  return { points: points + comboBonus, combo: newCombo };
}

export function calculateWpm(stats, totalChars) {
  if (!stats.elapsedMs || stats.elapsedMs <= 0) return 0;
  const minutes = stats.elapsedMs / 60000;
  return Math.round((totalChars / 5) / minutes);
}

export function determineWinner(players, stats) {
  const sorted = [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const aMiss = stats[a.id]?.miss ?? 0;
    const bMiss = stats[b.id]?.miss ?? 0;
    if (aMiss !== bMiss) return aMiss - bMiss;
    const aWpm = stats[a.id]?.wpm ?? 0;
    const bWpm = stats[b.id]?.wpm ?? 0;
    return bWpm - aWpm;
  });
  return sorted[0]?.id ?? null;
}
