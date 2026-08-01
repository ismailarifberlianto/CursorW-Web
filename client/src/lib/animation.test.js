import { describe, it, expect } from 'vitest';
import { getWordX } from './animation.js';

describe('getWordX (US-4 lane animation)', () => {
  const config = { hitLineRatio: 0.15, speed: 120 };
  const laneWidth = 1000;

  it('starts word at right edge at spawn time', () => {
    const word = { spawnAt: 1000, speed: 120 };
    expect(getWordX(word, 1000, laneWidth, config)).toBe(1000);
  });

  it('moves word left over time', () => {
    const word = { spawnAt: 0, speed: 120 };
    const x1 = getWordX(word, 1000, laneWidth, config);
    const x2 = getWordX(word, 2000, laneWidth, config);
    expect(x2).toBeLessThan(x1);
  });

  it('clamps word near hit line', () => {
    const word = { spawnAt: 0, speed: 120 };
    const x = getWordX(word, 999999, laneWidth, config);
    expect(x).toBeGreaterThanOrEqual(100);
  });
});
