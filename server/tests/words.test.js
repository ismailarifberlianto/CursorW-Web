import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { pickWords, getDifficultyConfig, WORD_POOLS, DIFFICULTY_CONFIG } from '../game/words.js';

describe('words', () => {
  it('pickWords returns count within difficulty range', () => {
    for (const difficulty of ['easy', 'medium', 'hard']) {
      for (let i = 0; i < 50; i++) {
        const words = pickWords(difficulty);
        const { minWords, maxWords } = DIFFICULTY_CONFIG[difficulty];
        assert.ok(words.length >= minWords && words.length <= maxWords);
      }
    }
  });

  it('pickWords has no duplicates in a round', () => {
    for (let i = 0; i < 50; i++) {
      const words = pickWords('hard');
      assert.equal(new Set(words).size, words.length);
    }
  });

  it('pickWords only uses words from the pool', () => {
    for (const difficulty of ['easy', 'medium', 'hard']) {
      const pool = new Set(WORD_POOLS[difficulty]);
      for (let i = 0; i < 20; i++) {
        pickWords(difficulty).forEach((w) => assert.ok(pool.has(w)));
      }
    }
  });

  it('getDifficultyConfig includes lane settings from PRD', () => {
    const config = getDifficultyConfig('easy');
    assert.equal(config.speed, 80);
    assert.equal(config.spawnInterval, 3500);
    assert.equal(config.graceMs, 300);
    assert.equal(config.laneWidth, 1000);
    assert.equal(config.hitLineRatio, 0.15);
  });
});
