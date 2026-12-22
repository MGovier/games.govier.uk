import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../site/shared/storage.js';
import { siteStreak } from '../site/shared/streak.js';
import { addDays, longDate } from '../site/shared/day.js';
import { SORTED_LAUNCH, schedule } from '../site/sorted/schedule.js';
import { loadAll, sortedPuzzles } from '../tools/puzzles/lists.mjs';
import { newGame, startOrder, submit } from '../site/sorted/logic.js';
import {
  sortedNumber, loadDay, saveDay, loadStats, dayState, homeStatus,
} from '../site/sorted/state.js';

const PUZZLES = await sortedPuzzles();
await loadAll(schedule);

function fakeBacking() {
  const data = new Map();
  return {
    data,
    getItem: k => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  };
}

const P = PUZZLES[0];
const [G1, G2, G3, G4] = P.groups.map(g => g.tiles);
const mixed = (a, b) => [a[0], a[1], b[0], b[1]]; // two and two: wrong
const WRONGS = [mixed(G1, G2), mixed(G1, G3), mixed(G2, G3), mixed(G3, G4)];

function play(guesses) {
  let game = newGame(P);
  for (const g of guesses) game = submit(game, g).game;
  return game;
}

const store = () => createStore(fakeBacking());
const raw = (s, n, value) => s.set(`sorted:day:${n}`, value);

test('sortedNumber counts from the launch date', () => {
  assert.equal(sortedNumber(SORTED_LAUNCH), 1);
  assert.equal(sortedNumber(addDays(SORTED_LAUNCH, 9)), 10);
});

test('loadDay gives a fresh game with the starting order', () => {
  const day = loadDay(store(), 1);
  assert.equal(day.game.guesses.length, 0);
  assert.deepEqual(day.order, startOrder(P, 1));
});

test('loadDay is null when there is no puzzle', () => {
  assert.equal(loadDay(store(), 0), null);
  assert.equal(loadDay(store(), PUZZLES.length + 1), null);
});

test('saveDay and loadDay round-trip', () => {
  const s = store();
  const game = play([G2, WRONGS[1]]);
  const order = [...startOrder(P, 1)].reverse();
  saveDay(s, 1, game, order, SORTED_LAUNCH);
  const back = loadDay(s, 1);
  assert.deepEqual(back.game.guesses, game.guesses);
  assert.equal(back.game.mistakes, 1);
  assert.deepEqual(back.game.solved, [1]);
  assert.deepEqual(back.order, order);
});

test('loadDay keeps only the valid start of saved guesses', () => {
  const s = store();
  raw(s, 1, { guesses: [G1, ['NOPE', 'OVAL', 'BANK', 'TANK'], G2], order: startOrder(P, 1) });
  assert.deepEqual(loadDay(s, 1).game.guesses, [G1]);
  raw(s, 1, { guesses: 'junk', order: 7 });
  assert.equal(loadDay(s, 1).game.guesses.length, 0);
});

test('loadDay drops guesses after the game ended', () => {
  const s = store();
  raw(s, 1, { guesses: [...WRONGS, G1], order: startOrder(P, 1) });
  const lost = loadDay(s, 1).game;
  assert.equal(lost.status, 'lost');
  assert.equal(lost.guesses.length, 4);
  raw(s, 1, { guesses: [G1, G2, G3, G4, WRONGS[0]], order: startOrder(P, 1) });
  assert.equal(loadDay(s, 1).game.guesses.length, 4);
});

test('loadDay ignores a saved order that is not the puzzle tiles', () => {
  const s = store();
  const order = startOrder(P, 1);
  for (const bad of [order.slice(1), [...order.slice(1), order[1]], [...order.slice(1), 'NOPE'], null]) {
    raw(s, 1, { guesses: [], order: bad });
    assert.deepEqual(loadDay(s, 1).order, order);
  }
});

test('loadDay survives corrupt storage', () => {
  const backing = fakeBacking();
  backing.setItem('gg:v1:sorted:day:1', '{not json');
  assert.equal(loadDay(createStore(backing), 1).game.guesses.length, 0);
});

const DAY2 = addDays(SORTED_LAUNCH, 1);
const WIN = [G1, G2, G3, G4];
const winOf = n => PUZZLES[n - 1].groups.reduce((g, { tiles }) => submit(g, tiles).game, newGame(PUZZLES[n - 1]));
const save = (s, n, game, today) => saveDay(s, n, game, startOrder(PUZZLES[n - 1], n), today);

test('stats count wins by mistakes and losses last', () => {
  const s = store();
  save(s, 1, play([WRONGS[0], WRONGS[1], ...WIN]), SORTED_LAUNCH);
  assert.deepEqual(loadStats(s, SORTED_LAUNCH), { played: 1, wins: 1, dist: [0, 0, 1, 0, 0], current: 1, best: 1 });
  const l = store();
  save(l, 1, play(WRONGS), SORTED_LAUNCH);
  assert.deepEqual(loadStats(l, SORTED_LAUNCH), { played: 1, wins: 0, dist: [0, 0, 0, 0, 1], current: 0, best: 0 });
  assert.equal(siteStreak(l, SORTED_LAUNCH), 1);
});

test('a day caught up later counts in the totals but in no streak', () => {
  const s = store();
  save(s, 2, winOf(2), DAY2);
  save(s, 1, play(WIN), DAY2);
  const stats = loadStats(s, DAY2);
  assert.equal(stats.played, 2);
  assert.equal(stats.current, 1);
  assert.equal(siteStreak(s, DAY2), 1);
  save(s, 1, loadDay(s, 1).game, addDays(DAY2, 1));
  assert.equal(s.get('sorted:day:1').finished, DAY2);
  assert.deepEqual(loadStats(s, DAY2), stats);
});

test('an out-of-date page cannot undo a finished game', () => {
  const backing = fakeBacking();
  const [stale, fresh] = [createStore(backing), createStore(backing)];
  save(stale, 1, play([G1]), SORTED_LAUNCH);
  save(fresh, 1, play(WIN), SORTED_LAUNCH);
  save(stale, 1, play([]), SORTED_LAUNCH); // what Shuffle saves
  const reopened = createStore(backing);
  assert.equal(dayState(reopened, 1), 'won');
  assert.equal(loadStats(reopened, SORTED_LAUNCH).current, 1);
});

test('stats stop at the end of the schedule', () => {
  assert.equal(loadStats(store(), addDays(SORTED_LAUNCH, PUZZLES.length + 5)).played, 0);
});

test('dayState covers each state, bad records and days with no puzzle', () => {
  const s = store();
  assert.equal(dayState(s, 0), 'none');
  assert.equal(dayState(s, PUZZLES.length + 1), 'none');
  assert.equal(dayState(s, 1), 'unplayed');
  save(s, 1, play([G1]), SORTED_LAUNCH);
  assert.equal(dayState(s, 1), 'playing');
  save(s, 1, play(WIN), SORTED_LAUNCH);
  assert.equal(dayState(s, 1), 'won');
  const lost = store();
  save(lost, 1, play(WRONGS), SORTED_LAUNCH);
  assert.equal(dayState(lost, 1), 'lost');
  raw(s, 1, { guesses: 'junk', order: 7 });
  assert.equal(dayState(s, 1), 'unplayed');
});

test('homeStatus covers each state', () => {
  let s = store();
  const day = SORTED_LAUNCH;
  assert.deepEqual(homeStatus(s, day), { state: 'unplayed', label: 'Play today →', marks: [] });

  saveDay(s, 1, play([G3]), startOrder(P, 1), SORTED_LAUNCH);
  assert.deepEqual(homeStatus(s, day), { state: 'playing', label: 'In progress', marks: [['heat-3', '', '', '']] });

  s = store();
  saveDay(s, 1, play([G1, G2, G3, G4]), startOrder(P, 1), SORTED_LAUNCH);
  assert.equal(homeStatus(s, day).label, 'Sorted with no mistakes');
  assert.equal(homeStatus(s, day).state, 'won');
  assert.deepEqual(homeStatus(s, day).marks, [['heat-1', 'heat-2', 'heat-3', 'heat-4']]);

  s = store();
  saveDay(s, 1, play([WRONGS[0], G4, G1, G2, G3]), startOrder(P, 1), SORTED_LAUNCH);
  assert.equal(homeStatus(s, day).label, 'Sorted with 1 mistake');
  assert.deepEqual(homeStatus(s, day).marks, [['heat-4', 'heat-1', 'heat-2', 'heat-3']]);

  s = store();
  saveDay(s, 1, play([WRONGS[0], WRONGS[1], WRONGS[2], G1, G2, G3, G4]), startOrder(P, 1), SORTED_LAUNCH);
  assert.equal(homeStatus(s, day).label, 'Sorted with 3 mistakes');

  s = store();
  saveDay(s, 1, play([G1, G4, mixed(G2, G3), [G2[0], G2[2], G3[0], G3[2]], [G2[0], G2[3], G3[0], G3[3]], [G2[1], G2[2], G3[1], G3[2]]]), startOrder(P, 1), SORTED_LAUNCH);
  assert.deepEqual(homeStatus(s, day), { state: 'lost', label: 'Stumped: 2 of 4 found', marks: [['heat-1', 'heat-4', '', '']] });
});

test('homeStatus before launch and after the schedule ends', () => {
  const s = store();
  assert.deepEqual(homeStatus(s, addDays(SORTED_LAUNCH, -2)),
    { state: 'unplayed', label: `Starts ${longDate(SORTED_LAUNCH)}`, marks: [] });
  assert.deepEqual(homeStatus(s, addDays(SORTED_LAUNCH, PUZZLES.length)),
    { state: 'unplayed', label: 'Back soon', marks: [] });
});

test('the first batch keeps its calendar', () => {
  // Pinned to real dates, so a change to how days are numbered fails here
  // even though the guard only compares the puzzle data.
  assert.equal(sortedNumber('2026-12-14'), 1);
  assert.equal(sortedNumber('2026-12-21'), 8);
  assert.equal(sortedNumber('2026-12-25'), 12);
  assert.equal(sortedNumber('2027-03-20'), 97);
  assert.equal(PUZZLES[7].groups[0].theme, 'Tube stations');
  assert.ok(PUZZLES[11].groups.some(g => g.theme === 'Christmas greenery'));
});
