import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveSubmission,
  calculatePoints,
  applyCombo,
  determineWinner,
  getWordPosition,
} from '../game/scoring.js';

const config = { laneWidth: 1000, hitLineRatio: 0.15, graceMs: 300 };

describe('scoring', () => {
  it('rejects incorrect word (US-5)', () => {
    const word = { text: 'love', spawnAt: 1000, speed: 80 };
    const result = resolveSubmission(word, 'hate', 1100, config);
    assert.equal(result.valid, false);
  });

  it('accepts case-insensitive match (PRD §3.4)', () => {
    const word = { text: 'Love', spawnAt: 1000, speed: 80 };
    const result = resolveSubmission(word, 'LOVE', 1100, config);
    assert.equal(result.valid, true);
    assert.equal(result.result, 'perfect');
  });

  it('perfect hit when word has not crossed hit line', () => {
    const word = { text: 'love', spawnAt: 1000, speed: 80 };
    const now = 1000;
    assert.ok(getWordPosition(word, now, config) >= 150);
    const result = resolveSubmission(word, 'love', now, config);
    assert.equal(result.result, 'perfect');
    assert.ok(result.points >= 100);
  });

  it('good hit within grace after hit line', () => {
    const word = { text: 'love', spawnAt: 0, speed: 120 };
    const hitLineX = 150;
    const graceDistance = (120 * 300) / 1000;
    const now = ((1000 - hitLineX + graceDistance / 2) / 120) * 1000;
    const result = resolveSubmission(word, 'love', now, config);
    assert.equal(result.valid, true);
    assert.equal(result.result, 'good');
    assert.ok(result.points >= 50);
  });

  it('miss awards zero points', () => {
    assert.equal(calculatePoints('miss', 0, 850), 0);
  });

  it('combo bonus stacks on consecutive perfect hits', () => {
    const first = applyCombo(150, 0, 'perfect');
    assert.equal(first.combo, 1);
    assert.equal(first.points, 150);

    const third = applyCombo(150, 2, 'perfect');
    assert.equal(third.combo, 3);
    assert.equal(third.points, 150 + 10);

    const capped = applyCombo(150, 11, 'perfect');
    assert.equal(capped.points, 150 + 50);
  });

  it('combo resets on non-perfect', () => {
    const result = applyCombo(50, 3, 'good');
    assert.equal(result.combo, 0);
    assert.equal(result.points, 50);
  });

  it('determineWinner uses score then misses then wpm (PRD §3.5)', () => {
    const players = [
      { id: 'a', score: 500 },
      { id: 'b', score: 500 },
    ];
    const stats = {
      a: { miss: 1, wpm: 40 },
      b: { miss: 0, wpm: 30 },
    };
    assert.equal(determineWinner(players, stats), 'b');
  });
});
