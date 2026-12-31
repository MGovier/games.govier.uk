import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../site/shared/storage.js';
import { siteStreak } from '../site/shared/streak.js';
import { addDays } from '../site/shared/day.js';
import { SQUIGGLE_LAUNCH, SQUIGGLE_LAST, schedule } from '../site/squiggle/schedule.js';
import { hint, submit } from '../site/squiggle/logic.js';
import { dayKey, dayState, homeStatus, loadDay, loadStats, saveDay, squiggleNumber } from '../site/squiggle/state.js';

const store = () => createStore({ data: new Map(), getItem(k) { return this.data.get(k) ?? null; }, setItem(k, v) { this.data.set(k, v); } });
const dayOf = n => addDays(SQUIGGLE_LAUNCH, n - 1);
const solve = game => game.puzzle.words.reduce((g, [, cells]) => submit(g, cells).game, game);

await schedule.load('2026-12'); // January is left out on purpose

test('a game is saved as it goes, and counts as started from the first word or hint', () => {
  const s = store();
  assert.equal(dayState(s, 1), 'unplayed');
  const start = loadDay(s, 1);
  saveDay(s, 1, start, dayOf(1));
  assert.equal(dayState(s, 1), 'unplayed');
  saveDay(s, 1, hint(start).game, dayOf(1));
  assert.equal(dayState(s, 1), 'playing');
  const one = submit(loadDay(s, 1), start.puzzle.words[2][1]).game;
  saveDay(s, 1, one, dayOf(1));
  assert.deepEqual(loadDay(s, 1), one);
  assert.equal(homeStatus(s, dayOf(1)).label, `1 of ${start.puzzle.words.length} words`);
});

test('a finished game stays finished and counts towards the streak', () => {
  const s = store();
  const fresh = loadDay(s, 1);
  saveDay(s, 1, solve(fresh), dayOf(1));
  assert.equal(dayState(s, 1), 'won');
  assert.equal(siteStreak(s, dayOf(1)), 1);
  saveDay(s, 1, fresh, dayOf(1));
  assert.equal(dayState(s, 1), 'won');
  assert.equal(homeStatus(s, dayOf(1)).label, 'All 6 words found');
});

test('statistics count hints, and only games finished on their day make a streak', () => {
  const s = store();
  let hinted = loadDay(s, 1);
  for (let i = 0; i < 2; i++) hinted = hint(hinted).game;
  saveDay(s, 1, solve(hinted), dayOf(3)); // caught up late
  saveDay(s, 2, solve(loadDay(s, 2)), dayOf(2));
  saveDay(s, 3, solve(loadDay(s, 3)), dayOf(3));
  assert.deepEqual(loadStats(s, dayOf(3)), { played: 3, dist: [2, 0, 1, 0, 0], current: 2, best: 2 });
});

test('a month that is not loaded goes by its records', () => {
  const s = store();
  const day = '2027-01-07';
  const n = squiggleNumber(day);
  assert.equal(loadDay(s, n), null);
  assert.equal(homeStatus(s, day).label, 'Play today →');
  s.set(dayKey(n), { found: [0], hinted: [0, 0, 0, 0, 0, 0] });
  assert.equal(homeStatus(s, day).label, 'In progress');
  s.set(dayKey(n), { found: [0, 1, 2, 3, 4, 5], hinted: [2, 2, 1, 0, 0, 0], finished: day });
  assert.equal(homeStatus(s, day).label, 'All words found');
  assert.deepEqual(loadStats(s, day), { played: 1, dist: [0, 0, 0, 0, 1], current: 1, best: 1 });
  for (const junk of [5, { found: 'x' }, { hinted: [0, 'a'] }]) {
    s.set(dayKey(n), junk);
    assert.equal(dayState(s, n), 'unplayed');
  }
});

test('days before the first puzzle and after the last have none', () => {
  const s = store();
  assert.equal(dayState(s, 0), 'none');
  assert.equal(homeStatus(s, addDays(SQUIGGLE_LAUNCH, -1)).label, 'Starts Monday 14 December');
  assert.equal(homeStatus(s, addDays(SQUIGGLE_LAST, 1)).label, 'Back soon');
});
