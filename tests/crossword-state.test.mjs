import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../site/shared/storage.js';
import { siteStreak } from '../site/shared/streak.js';
import { LAUNCH_DATE, addDays, longDate } from '../site/shared/day.js';
import { CROSSWORD_LAUNCH, schedule } from '../site/mini-crossword/schedule.js';
import { crosswords, loadAll } from '../tools/puzzles/lists.mjs';
import { puzzleFor, newLetters } from '../site/mini-crossword/logic.js';
import { crosswordNumber, loadDay, saveDay, loadStats, dayState, homeStatus } from '../site/mini-crossword/state.js';

const PUZZLES = await crosswords();
await loadAll(schedule);

function fakeBacking() {
  const data = new Map();
  return { getItem: k => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)) };
}
const store = () => createStore(fakeBacking());
const DAY1 = CROSSWORD_LAUNCH;
const DAY2 = addDays(DAY1, 1);
const solved = (n, more) => ({ letters: puzzleFor(n).solution.map(s => s ?? ''), revealed: [], checks: 0, ms: 60000, ...more });
const started = (n, k, more) => {
  let left = k;
  return solved(n, { letters: puzzleFor(n).solution.map(s => (s && left-- > 0 ? s : '')), ...more });
};

test('the calendar is pinned to real dates, and the seasonal puzzles fall on them', () => {
  assert.equal(CROSSWORD_LAUNCH, LAUNCH_DATE); // the same first day as the other games
  const has = (day, answer) => assert.ok(puzzleFor(crosswordNumber(day)).entries.some(e => e.answer === answer), `${day}: ${answer}`);
  has('2026-12-21', 'SUN'); // shortest day
  has('2026-12-24', 'PIE'); // left out for Father Christmas
  has('2026-12-25', 'CAROL');
  has('2026-12-31', 'DANCE');
  has('2027-01-25', 'TARTAN'); // Burns Night
  has('2027-02-09', 'CREPES'); // Pancake Day
  has('2027-02-14', 'ROSES');
  has('2027-03-01', 'WALES');
  has('2027-03-07', 'FLOWER'); // Mother's Day
  has('2027-03-14', 'APPLE'); // Pi Day
  has('2027-03-17', 'EIRE'); // St Patrick's Day
});

test('loadDay is fresh, null with no puzzle, and survives bad records', () => {
  const s = store();
  assert.deepEqual(loadDay(s, 1).letters, newLetters(puzzleFor(1)));
  assert.equal(loadDay(s, 0), null);
  assert.equal(loadDay(s, PUZZLES.length + 1), null);
  s.set('mini-crossword:day:1', { letters: 5, revealed: 'x', checks: -1, ms: 'y' });
  const { letters, revealed, checks, ms } = loadDay(s, 1);
  assert.deepEqual([letters, revealed, checks, ms], [newLetters(puzzleFor(1)), [], 0, 0]);
});

test('saveDay and loadDay round-trip', () => {
  const s = store();
  const game = started(1, 4, { checks: 2, ms: 4200, revealed: [2] });
  saveDay(s, 1, game, DAY1);
  assert.deepEqual(loadDay(s, 1), { puzzle: puzzleFor(1), ...game });
});

test('an out-of-date page cannot undo a finished game', () => {
  const s = store();
  saveDay(s, 1, solved(1), DAY1);
  saveDay(s, 1, started(1, 3), DAY2);
  assert.equal(dayState(s, 1), 'won');
  assert.equal(s.get('mini-crossword:day:1').finished, DAY1);
});

test('dayState covers each state, and only opening a puzzle is not a start', () => {
  const s = store();
  assert.equal(dayState(s, 0), 'none');
  saveDay(s, 1, started(1, 0), DAY1);
  assert.equal(dayState(s, 1), 'unplayed');
  saveDay(s, 1, started(1, 1), DAY1);
  assert.equal(dayState(s, 1), 'playing');
  saveDay(s, 1, solved(1), DAY1);
  assert.equal(dayState(s, 1), 'won');
});

test('help keeps a time out of the best times, and later days out of streaks', () => {
  const s = store();
  saveDay(s, 1, solved(1, { ms: 90000 }), DAY1);
  saveDay(s, 2, solved(2, { ms: 5000, checks: 1 }), DAY2);
  assert.deepEqual(loadStats(s, DAY2), { played: 2, current: 2, best: 2, quickest: 90000, average: 90000 });

  const late = store();
  assert.equal(loadStats(late, DAY2).quickest, null);
  saveDay(late, 2, solved(2), DAY2);
  saveDay(late, 1, solved(1), DAY2);
  assert.equal(loadStats(late, DAY2).current, 1);
  assert.equal(siteStreak(late, DAY2), 1);
});

test('homeStatus covers each state, before launch and after the end', () => {
  const s = store();
  assert.deepEqual(homeStatus(s, DAY1), { state: 'unplayed', label: 'Play today →', marks: [] });
  saveDay(s, 1, started(1, 10), DAY1);
  assert.deepEqual(homeStatus(s, DAY1), { state: 'playing', label: 'In progress', marks: [['track', 'track', '', '', '']] });
  saveDay(s, 1, solved(1, { ms: 83000 }), DAY1);
  assert.deepEqual(homeStatus(s, DAY1), { state: 'won', label: 'Solved in 1:23', marks: [Array(5).fill('correct')] });
  assert.equal(homeStatus(s, addDays(DAY1, -1)).label, `Starts ${longDate(DAY1)}`);
  assert.equal(homeStatus(s, addDays(DAY1, PUZZLES.length)).label, 'Back soon');
});
