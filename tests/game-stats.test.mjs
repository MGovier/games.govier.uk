import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarise } from '../site/shared/game-stats.js';

const r = (n, won = true, onDay = true) => ({ n, won, bucket: won ? 0 : null, onDay });

test('no games is all zeros', () => {
  assert.deepEqual(summarise([], 8, 5), { played: 0, wins: 0, dist: [0, 0, 0, 0, 0], current: 0, best: 0 });
});

test('caught-up games count in totals but not streaks', () => {
  assert.deepEqual(summarise([r(1, true, false), r(2, true, false), r(3)], 3, 6),
    { played: 3, wins: 3, dist: [3, 0, 0, 0, 0, 0], current: 1, best: 1 });
});

test('a missed day caught up later does not repair the streak', () => {
  const s = summarise([r(1), r(2), r(3, true, false), r(4)], 4, 6);
  assert.equal(s.current, 1);
  assert.equal(s.best, 2);
});

test('today unplayed keeps the streak; a loss or a missed day ends it', () => {
  assert.equal(summarise([r(1), r(2)], 3, 6).current, 2);
  assert.equal(summarise([r(1), r(2)], 4, 6).current, 0);
  assert.equal(summarise([r(1), r(2), r(3, false)], 3, 6).current, 0);
});

test('each game lands in its bucket, and a null bucket is not charted', () => {
  const s = summarise([{ n: 1, won: true, bucket: 2, onDay: true }, { n: 2, won: false, bucket: null, onDay: true }], 2, 3);
  assert.deepEqual(s.dist, [0, 0, 1]);
  assert.equal(s.played, 2);
  assert.equal(s.wins, 1);
});
