import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../site/shared/storage.js';
import { siteStreak } from '../site/shared/streak.js';
import { addDays, longDate } from '../site/shared/day.js';
import { PUZZLES, SORTED_LAUNCH } from '../site/sorted/puzzles.js';
import { newGame, startOrder, submit } from '../site/sorted/logic.js';
import {
  sortedNumber, loadDay, saveDay, loadStats, recordFinish, finish, settle, currentStreak, homeStatus,
} from '../site/sorted/state.js';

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
  saveDay(s, 1, game, order);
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

const EMPTY = loadStats(store());

test('recordFinish counts wins by mistakes and losses last', () => {
  const s = recordFinish(EMPTY, 1, play([WRONGS[0], WRONGS[1], G1, G2, G3, G4]));
  assert.deepEqual(s.dist, [0, 0, 1, 0, 0]);
  assert.equal(s.wins, 1);
  assert.equal(s.current, 1);
  const l = recordFinish(s, 2, play(WRONGS));
  assert.deepEqual(l.dist, [0, 0, 1, 0, 1]);
  assert.equal(l.current, 0);
  assert.equal(l.best, 1);
  assert.equal(l.played, 2);
});

test('recordFinish is idempotent and streaks need the previous day', () => {
  const win = play([G1, G2, G3, G4]);
  const s = recordFinish(EMPTY, 1, win);
  assert.deepEqual(recordFinish(s, 1, win), s);
  assert.equal(recordFinish(s, 2, win).current, 2);
  assert.equal(recordFinish(s, 3, win).current, 1);
});

test('finish saves stats and marks the day complete', () => {
  const s = store();
  const stats = finish(s, 1, play([G1, G2, G3, G4]), SORTED_LAUNCH);
  assert.deepEqual(s.get('sorted:stats', null), stats);
  assert.equal(siteStreak(s, SORTED_LAUNCH), 1);
});

test('settle records a finished game that was never recorded', () => {
  const s = store();
  saveDay(s, 1, play([G1, G2, G3, G4]), startOrder(P, 1));
  settle(s, 1, SORTED_LAUNCH);
  assert.equal(loadStats(s).played, 1);
  settle(s, 1, SORTED_LAUNCH);
  assert.equal(loadStats(s).played, 1);
});

test('currentStreak is 0 once a day is missed', () => {
  const stats = { ...EMPTY, current: 3, best: 3, lastPuzzle: 5 };
  assert.equal(currentStreak(stats, 6), 3);
  assert.equal(currentStreak(stats, 7), 0);
});

test('loadStats rejects corrupt stats', () => {
  const s = store();
  s.set('sorted:stats', { played: 'x' });
  assert.deepEqual(loadStats(s), EMPTY);
  s.set('sorted:stats', { ...EMPTY, dist: [0, 0, 0, 0, 0, 0] });
  assert.deepEqual(loadStats(s), EMPTY);
});

test('homeStatus covers each state', () => {
  const s = store();
  const day = SORTED_LAUNCH;
  assert.deepEqual(homeStatus(s, day), { state: 'unplayed', label: 'Play today →', marks: [] });

  saveDay(s, 1, play([G3]), startOrder(P, 1));
  assert.deepEqual(homeStatus(s, day), { state: 'playing', label: 'In progress', marks: [['heat-3', '', '', '']] });

  saveDay(s, 1, play([G1, G2, G3, G4]), startOrder(P, 1));
  assert.equal(homeStatus(s, day).label, 'Sorted with no mistakes');
  assert.equal(homeStatus(s, day).state, 'won');
  assert.deepEqual(homeStatus(s, day).marks, [['heat-1', 'heat-2', 'heat-3', 'heat-4']]);

  saveDay(s, 1, play([WRONGS[0], G4, G1, G2, G3]), startOrder(P, 1));
  assert.equal(homeStatus(s, day).label, 'Sorted with 1 mistake');
  assert.deepEqual(homeStatus(s, day).marks, [['heat-4', 'heat-1', 'heat-2', 'heat-3']]);

  saveDay(s, 1, play([WRONGS[0], WRONGS[1], WRONGS[2], G1, G2, G3, G4]), startOrder(P, 1));
  assert.equal(homeStatus(s, day).label, 'Sorted with 3 mistakes');

  saveDay(s, 1, play([G1, G4, mixed(G2, G3), [G2[0], G2[2], G3[0], G3[2]], [G2[0], G2[3], G3[0], G3[3]], [G2[1], G2[2], G3[1], G3[2]]]), startOrder(P, 1));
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
  assert.equal(sortedNumber('2026-12-21'), 1);
  assert.equal(sortedNumber('2026-12-25'), 5);
  assert.equal(sortedNumber('2027-03-20'), 90);
});
