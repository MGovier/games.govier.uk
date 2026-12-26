import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../site/shared/storage.js';
import { siteStreak } from '../site/shared/streak.js';
import { LAUNCH_DATE, addDays, longDate } from '../site/shared/day.js';
import { PUZZLES, ONE_LINE_LAUNCH } from '../site/one-line/puzzles.js';
import { puzzleFor } from '../site/one-line/logic.js';
import { oneLineNumber, loadDay, saveDay, loadStats, dayState, homeStatus } from '../site/one-line/state.js';

function fakeBacking() {
  const data = new Map();
  return { getItem: k => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)) };
}
const store = () => createStore(fakeBacking());
const DAY1 = ONE_LINE_LAUNCH;
const DAY2 = addDays(DAY1, 1);
const part = (n, k, more = {}) => ({ path: puzzleFor(n).path.slice(0, k), ms: 1000, rewinds: 0, hints: 0, ...more });
const solved = (n, more) => part(n, 36, more);

test('the calendar is pinned to real dates', () => {
  assert.equal(ONE_LINE_LAUNCH, LAUNCH_DATE); // the same first day as the other games
  assert.equal(oneLineNumber('2026-12-14'), 1);
  assert.equal(oneLineNumber('2026-12-25'), 12);
});

test('loadDay is fresh, null with no puzzle, and survives bad records', () => {
  const s = store();
  assert.deepEqual(loadDay(s, 1).path, [puzzleFor(1).dots[0]]);
  assert.equal(loadDay(s, 0), null);
  assert.equal(loadDay(s, PUZZLES.length + 1), null);
  s.set('one-line:day:1', { path: 'junk', ms: -5, rewinds: 'x', hints: null });
  const { path, ms, rewinds, hints } = loadDay(s, 1);
  assert.deepEqual([path.length, ms, rewinds, hints], [1, 0, 0, 0]);
});

test('saveDay and loadDay round-trip', () => {
  const s = store();
  const game = part(1, 10, { ms: 4200, rewinds: 2, hints: 1 });
  saveDay(s, 1, game, DAY1);
  assert.deepEqual(loadDay(s, 1), { puzzle: puzzleFor(1), ...game });
});

test('an out-of-date page cannot undo a finished game', () => {
  const s = store();
  saveDay(s, 1, solved(1), DAY1);
  saveDay(s, 1, part(1, 5), DAY2);
  assert.equal(dayState(s, 1), 'won');
  assert.equal(s.get('one-line:day:1').finished, DAY1);
});

test('dayState covers each state', () => {
  const s = store();
  assert.equal(dayState(s, 0), 'none');
  assert.equal(dayState(s, 1), 'unplayed');
  saveDay(s, 1, part(1, 1), DAY1);
  assert.equal(dayState(s, 1), 'playing'); // cleared, but the clock has started
  saveDay(s, 1, solved(1), DAY1);
  assert.equal(dayState(s, 1), 'won');
});

test('stats count by level, and hints or later days earn less', () => {
  const s = store();
  const level = n => PUZZLES[n - 1].level - 1;
  const same = PUZZLES.findIndex((p, i) => i > 0 && p.level === PUZZLES[0].level) + 1;
  saveDay(s, 1, solved(1, { ms: 9000 }), DAY1);
  saveDay(s, same, solved(same, { ms: 2000, hints: 1 }), addDays(DAY1, same - 1));
  const stats = loadStats(s, addDays(DAY1, same - 1));
  assert.equal(stats.played, 2);
  assert.equal(stats.dist[level(1)], 2);
  assert.equal(stats.times[level(1)], 9000); // not the hinted 2000
  assert.equal(stats.times.filter(t => t === null).length, 2);

  const late = store();
  saveDay(late, 2, solved(2), DAY2);
  saveDay(late, 1, solved(1), DAY2);
  assert.equal(loadStats(late, DAY2).current, 1);
  assert.equal(siteStreak(late, DAY2), 1);
});

test('a bridge puzzle is won at its full length, and the homepage names the day', () => {
  const s = store();
  const day = '2026-12-31';
  assert.match(homeStatus(s, day).blurb, /Bridge Thursday/);
  saveDay(s, 18, part(18, 36), day);
  assert.equal(dayState(s, 18), 'playing');
  saveDay(s, 18, part(18, 99), day);
  assert.equal(dayState(s, 18), 'won');
  assert.deepEqual(loadDay(s, 18).path, puzzleFor(18).path);
});

test('homeStatus covers each state, before launch and after the end', () => {
  const s = store();
  assert.deepEqual(homeStatus(s, DAY1), { state: 'unplayed', label: 'Play today →', marks: [] });
  saveDay(s, 1, part(1, 18), DAY1);
  assert.deepEqual(homeStatus(s, DAY1), { state: 'playing', label: 'In progress', marks: [['track', 'track', '', '', '']] });
  saveDay(s, 1, solved(1, { ms: 83000 }), DAY1);
  assert.deepEqual(homeStatus(s, DAY1), { state: 'won', label: 'Solved in 1:23', marks: [Array(5).fill('correct')] });
  assert.equal(homeStatus(s, addDays(DAY1, -1)).label, `Starts ${longDate(DAY1)}`);
  assert.equal(homeStatus(s, addDays(DAY1, PUZZLES.length)).label, 'Back soon');
});
