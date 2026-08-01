/** Client-side word lane position (visual only). */
export function getWordX(word, now, laneWidth, config) {
  if (!word || !config) return laneWidth;
  const elapsed = now - word.spawnAt;
  const hitLineX = laneWidth * config.hitLineRatio;
  const x = laneWidth - (word.speed * elapsed) / 1000;
  return Math.max(hitLineX - 50, x);
}
