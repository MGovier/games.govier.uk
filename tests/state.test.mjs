import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../site/shared/storage.js';
import { markCompleted, siteStreak } from '../site/shared/streak.js';
import { loadDay, saveDay, recordFinish, finish, homeStatus } from '../site/five-letters/state.js';
import { newGame, answerFor } from '../site/five-letters/logic.js';
import { LAUNCH_DATE, addDays } from '../site/shared/day.js';
import { GAMES } from '../site/games.js';
import { homeStatus as sortedHomeStatus } from '../site/sorted/state.js';

function fakeBacking() {
  const data = new Map();
  return {
    data,
    getItem: k => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: k => data.delete(k),
  };
}

const throwing = {
  getItem() { throw new Error('denied'); },
  setItem() { throw new Error('quota'); },
};

// ---- storage ----

test('store round-trips JSON under the gg:v1: prefix', () => {
  const backing = fakeBacking();
  const store = createStore(backing);
  store.set('x', { a: [1, 2] });
  assert.deepEqual(store.get('x', null), { a: [1, 2] });
  assert.ok(backing.data.has('gg:v1:x'));
});

test('store returns the fallback for missing keys and corrupt JSON', () => {
  const backing = fakeBacking();
  backing.setItem('gg:v1:bad', '{not json');
  const store = createStore(backing);
  assert.equal(store.get('missing', 7), 7);
  assert.equal(store.get('bad', 'fb'), 'fb');
});

test('store keeps working in memory when storage throws', () => {
  const store = createStore(throwing);
  store.set('k', 5);
  assert.equal(store.get('k', 0), 5);
});

test('store works with no storage at all', () => {
  const store = createStore(null);
  store.set('k', 'v');
  assert.equal(store.get('k', null), 'v');
});

// ---- site streak ----

test('siteStreak counts consecutive days ending today or yesterday', () => {
  const store = createStore(fakeBacking());
  for (const d of ['2026-12-19', '2026-12-20', '2026-12-21']) markCompleted(store, d);
  assert.equal(siteStreak(store, '2026-12-21'), 3);
  assert.equal(siteStreak(store, '2026-12-22'), 3);
  assert.equal(siteStreak(store, '2026-12-23'), 0);
});

test('siteStreak breaks at a missed day', () => {
  const store = createStore(fakeBacking());
  for (const d of ['2026-12-19', '2026-12-21']) markCompleted(store, d);
  assert.equal(siteStreak(store, '2026-12-21'), 1);
});

test('siteStreak is 0 with no completions or corrupt data', () => {
  assert.equal(siteStreak(createStore(fakeBacking()), '2026-12-21'), 0);
  const backing = fakeBacking();
  backing.setItem('gg:v1:completions', '"oops"');
  assert.equal(siteStreak(createStore(backing), '2026-12-21'), 0);
});

test('markCompleted counts a day once however often it is marked', () => {
  const store = createStore(fakeBacking());
  markCompleted(store, '2026-12-21');
  markCompleted(store, '2026-12-21');
  assert.equal(siteStreak(store, '2026-12-21'), 1);
  markCompleted(store, '2026-12-22');
  markCompleted(store, '2026-12-21');
  assert.equal(siteStreak(store, '2026-12-22'), 2);
});

// ---- per-day record ----

test('loadDay restores a saved game', () => {
  const store = createStore(fakeBacking());
  const answer = answerFor(4);
  saveDay(store, 4, newGame(answer, ['crane', answer]));
  const g = loadDay(store, 4);
  assert.equal(g.answer, answer);
  assert.deepEqual(g.guesses, ['crane', answer]);
  assert.equal(g.status, 'won');
});

test('loadDay gives a fresh game for bad records', () => {
  for (const bad of [{ guesses: 'nope' }, { guesses: ['toolong'] }, { guesses: Array(7).fill('crane') }, 'x', null]) {
    const store = createStore(fakeBacking());
    store.set('five-letters:day:4', bad);
    const g = loadDay(store, 4);
    assert.deepEqual(g.guesses, [], JSON.stringify(bad));
    assert.equal(g.answer, answerFor(4));
  }
});

test('loadDay ignores other days', () => {
  const store = createStore(fakeBacking());
  saveDay(store, 3, newGame(answerFor(3), ['crane']));
  assert.deepEqual(loadDay(store, 4).guesses, []);
});

// ---- stats ----

const empty = { played: 0, wins: 0, dist: [0, 0, 0, 0, 0, 0], current: 0, best: 0, lastPuzzle: 0 };
const won = (n, count) => newGame('spark', [...Array(count - 1).fill('crane'), 'spark']);
const lost = () => newGame('spark', Array(6).fill('crane'));

test('consecutive wins build a streak', () => {
  let s = recordFinish(empty, 1, won(1, 3));
  s = recordFinish(s, 2, won(2, 2));
  assert.equal(s.current, 2);
  assert.equal(s.best, 2);
  assert.equal(s.played, 2);
  assert.equal(s.wins, 2);
  assert.deepEqual(s.dist, [0, 1, 1, 0, 0, 0]);
});

test('a skipped day restarts the streak', () => {
  let s = recordFinish(empty, 3, won(3, 1));
  s = recordFinish(s, 5, won(5, 1));
  assert.equal(s.current, 1);
});

test('a loss ends the streak but keeps the best', () => {
  let s = recordFinish(empty, 1, won(1, 1));
  s = recordFinish(s, 2, won(2, 1));
  s = recordFinish(s, 3, lost());
  assert.equal(s.current, 0);
  assert.equal(s.best, 2);
  assert.equal(s.played, 3);
  assert.equal(s.wins, 2);
  assert.deepEqual(s.dist, [2, 0, 0, 0, 0, 0]);
});

test('recording the same puzzle twice changes nothing', () => {
  const s = recordFinish(empty, 1, won(1, 2));
  assert.deepEqual(recordFinish(s, 1, won(1, 2)), s);
});

test('finish saves stats and marks the day complete', () => {
  const store = createStore(fakeBacking());
  const s = finish(store, 1, won(1, 4), '2026-12-21');
  assert.equal(s.wins, 1);
  assert.deepEqual(store.get('five-letters:stats', null), s);
  assert.equal(siteStreak(store, '2026-12-21'), 1);
});

// ---- homepage status ----

test('homeStatus covers the four states', () => {
  const answer = answerFor(1);
  const store = createStore(fakeBacking());
  assert.equal(homeStatus(store, LAUNCH_DATE).state, 'unplayed');
  assert.equal(homeStatus(store, LAUNCH_DATE).label, 'Play today →');

  saveDay(store, 1, newGame(answer, ['crane']));
  assert.equal(homeStatus(store, LAUNCH_DATE).label, 'In progress');

  saveDay(store, 1, newGame(answer, ['crane', 'moist', answer]));
  const solved = homeStatus(store, LAUNCH_DATE);
  assert.equal(solved.state, 'won');
  assert.equal(solved.label, 'Solved in 3');
  assert.equal(solved.marks.length, 3);
  assert.deepEqual(solved.marks[2], Array(5).fill('correct'));

  const wrong = ['crane', 'moist', 'blond', 'fudge', 'witch', 'lucky'].filter(w => w !== answer).slice(0, 6);
  while (wrong.length < 6) wrong.push('pithy');
  saveDay(store, 1, newGame(answer, wrong));
  const missed = homeStatus(store, LAUNCH_DATE);
  assert.equal(missed.state, 'lost');
  assert.equal(missed.label, `Missed: the word was ${answer.toUpperCase()}`);
});

test('the registry lists Five Letters then Sorted', () => {
  assert.deepEqual(
    GAMES.map(g => ({ id: g.id, name: g.name, path: g.path })),
    [
      { id: 'five-letters', name: 'Five Letters', path: '/five-letters/' },
      { id: 'sorted', name: 'Sorted', path: '/sorted/' },
    ],
  );
  assert.equal(GAMES[0].status, homeStatus);
  assert.equal(GAMES[1].status, sortedHomeStatus);
  for (const g of GAMES) assert.ok(Array.isArray(g.sample) && g.sample.length > 0, g.id);
});

// ---- review fixes ----

import { settle, currentStreak, loadStats } from '../site/five-letters/state.js';

test('settle records a finished game whose stats were never saved', () => {
  const store = createStore(fakeBacking());
  const answer = answerFor(7);
  saveDay(store, 7, newGame(answer, ['crane', answer])); // page left during the reveal
  const g = settle(store, 7, '2026-12-27');
  assert.equal(g.status, 'won');
  assert.equal(store.get('five-letters:stats', null).lastPuzzle, 7);
  assert.equal(siteStreak(store, '2026-12-27'), 1);
  settle(store, 7, '2026-12-27');
  assert.equal(store.get('five-letters:stats', null).played, 1);
});

test('settle leaves a game in progress alone', () => {
  const store = createStore(fakeBacking());
  saveDay(store, 7, newGame(answerFor(7), ['crane']));
  assert.equal(settle(store, 7, '2026-12-27').status, 'playing');
  assert.equal(store.get('five-letters:stats', null), null);
});

test('currentStreak is 0 once a day has been missed', () => {
  const stats = { ...empty, current: 5, best: 5, lastPuzzle: 5 };
  assert.equal(currentStreak(stats, 5), 5);
  assert.equal(currentStreak(stats, 6), 5);
  assert.equal(currentStreak(stats, 9), 0);
});

test('loadStats rejects non-numeric distribution entries', () => {
  const store = createStore(fakeBacking());
  store.set('five-letters:stats', { played: 1, wins: 1, dist: ['x', 0, 0, 0, 0, 0], current: 1, best: 1, lastPuzzle: 1 });
  assert.deepEqual(loadStats(store).dist, [0, 0, 0, 0, 0, 0]);
});

test('siteStreak keeps counting past 400 days', () => {
  const store = createStore(fakeBacking());
  let day = '2026-12-21';
  for (let i = 0; i < 450; i++) { markCompleted(store, day); day = addDays(day, 1); }
  const last = addDays(day, -1);
  assert.equal(siteStreak(store, last), 450);
  assert.equal(siteStreak(store, day), 450); // today not done yet
  assert.equal(siteStreak(store, addDays(day, 1)), 0); // a day missed
});

test('siteStreak carries on from the old completions list', () => {
  const backing = fakeBacking();
  backing.setItem('gg:v1:completions', JSON.stringify(['2026-12-18', '2026-12-20', '2026-12-21']));
  const store = createStore(backing);
  assert.equal(siteStreak(store, '2026-12-21'), 2);
  markCompleted(store, '2026-12-22');
  assert.equal(siteStreak(store, '2026-12-22'), 3);
});

test('siteStreak ignores a corrupt streak record', () => {
  const backing = fakeBacking();
  backing.setItem('gg:v1:streak', JSON.stringify({ start: 7, end: 'x' }));
  assert.equal(siteStreak(createStore(backing), '2026-12-21'), 0);
  backing.setItem('gg:v1:streak', JSON.stringify({ start: '2026-12-22', end: '2026-12-21' }));
  assert.equal(siteStreak(createStore(backing), '2026-12-21'), 0);
});
