import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../site/shared/storage.js';
import { markCompleted, siteStreak } from '../site/shared/streak.js';
import { loadDay, saveDay, loadStats, dayState, homeStatus } from '../site/five-letters/state.js';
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

test('store sees what another tab saved since', () => {
  const backing = fakeBacking();
  const [a, b] = [createStore(backing), createStore(backing)];
  a.set('k', 1);
  b.set('k', 2);
  assert.equal(a.get('k', 0), 2);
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
  saveDay(store, 4, newGame(answer, ['crane', answer]), '2026-12-17');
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
  saveDay(store, 3, newGame(answerFor(3), ['crane']), '2026-12-16');
  assert.deepEqual(loadDay(store, 4).guesses, []);
});

// ---- finished days and stats ----

const TODAY = '2026-12-21'; // puzzle 8
const solve = n => newGame(answerFor(n), [answerFor(n)]);
const lose = n => newGame(answerFor(n), ['crane', 'moist', 'blond', 'fudge', 'witch', 'lucky', 'pithy'].filter(w => w !== answerFor(n)).slice(0, 6));

test('finishing on the day counts everywhere', () => {
  const store = createStore(fakeBacking());
  saveDay(store, 7, solve(7), '2026-12-20');
  saveDay(store, 8, solve(8), TODAY);
  assert.deepEqual(loadStats(store, TODAY), { played: 2, wins: 2, dist: [2, 0, 0, 0, 0, 0], current: 2, best: 2 });
  assert.equal(siteStreak(store, TODAY), 2);
});

test('a day caught up later leaves the homepage streak alone', () => {
  const store = createStore(fakeBacking());
  saveDay(store, 8, solve(8), TODAY);
  saveDay(store, 7, solve(7), TODAY);
  assert.equal(siteStreak(store, TODAY), 1);
  const stats = loadStats(store, TODAY);
  assert.equal(stats.played, 2);
  assert.equal(stats.current, 1);
  // Reopening and saving it again changes nothing.
  saveDay(store, 7, loadDay(store, 7), '2026-12-22');
  assert.equal(store.get('five-letters:day:7').finished, TODAY);
  assert.deepEqual(loadStats(store, TODAY), stats);
});

test('an out-of-date page cannot undo a finished game', () => {
  const backing = fakeBacking();
  const [stale, fresh] = [createStore(backing), createStore(backing)];
  saveDay(stale, 8, newGame(answerFor(8), ['crane']), TODAY);
  saveDay(fresh, 8, solve(8), TODAY);
  const stats = loadStats(fresh, TODAY);
  saveDay(stale, 8, newGame(answerFor(8), ['crane', 'moist']), TODAY);
  saveDay(stale, 8, lose(8), TODAY);
  const reopened = createStore(backing);
  assert.equal(dayState(reopened, 8), 'won');
  assert.deepEqual(loadStats(reopened, TODAY), stats);
});

test('an unfinished game has no finish date and is not counted', () => {
  const store = createStore(fakeBacking());
  saveDay(store, 8, newGame(answerFor(8), ['crane']), TODAY);
  assert.equal('finished' in store.get('five-letters:day:8'), false);
  assert.equal(loadStats(store, TODAY).played, 0);
  assert.equal(siteStreak(store, TODAY), 0);
});

test('a loss is played but not charted, and ends the win streak', () => {
  const store = createStore(fakeBacking());
  saveDay(store, 7, solve(7), '2026-12-20');
  saveDay(store, 8, lose(8), TODAY);
  assert.deepEqual(loadStats(store, TODAY), { played: 2, wins: 1, dist: [1, 0, 0, 0, 0, 0], current: 0, best: 1 });
  assert.equal(siteStreak(store, TODAY), 2);
});

test('a missing or corrupt finish date counts as caught up', () => {
  for (const finished of [undefined, 7, 'yesterday']) {
    const store = createStore(fakeBacking());
    store.set('five-letters:day:8', { guesses: [answerFor(8)], finished });
    const s = loadStats(store, TODAY);
    assert.equal(s.played, 1);
    assert.equal(s.current, 0);
  }
});

test('dayState covers each state, bad records and blocked storage', () => {
  const store = createStore(fakeBacking());
  assert.equal(dayState(store, 0), 'none');
  assert.equal(dayState(store, 1), 'unplayed');
  saveDay(store, 1, newGame(answerFor(1), ['crane']), TODAY);
  assert.equal(dayState(store, 1), 'playing');
  saveDay(store, 2, solve(2), TODAY);
  assert.equal(dayState(store, 2), 'won');
  saveDay(store, 3, lose(3), TODAY);
  assert.equal(dayState(store, 3), 'lost');
  store.set('five-letters:day:4', 'junk');
  assert.equal(dayState(store, 4), 'unplayed');
  assert.equal(dayState(createStore(throwing), 1), 'unplayed');
  assert.equal(loadStats(createStore(throwing), TODAY).played, 0);
});

// ---- homepage status ----

test('homeStatus covers the four states', () => {
  const answer = answerFor(1);
  const store = createStore(fakeBacking());
  assert.equal(homeStatus(store, LAUNCH_DATE).state, 'unplayed');
  assert.equal(homeStatus(store, LAUNCH_DATE).label, 'Play today →');

  saveDay(store, 1, newGame(answer, ['crane']), LAUNCH_DATE);
  assert.equal(homeStatus(store, LAUNCH_DATE).label, 'In progress');

  saveDay(store, 1, newGame(answer, ['crane', 'moist', answer]), LAUNCH_DATE);
  const solved = homeStatus(store, LAUNCH_DATE);
  assert.equal(solved.state, 'won');
  assert.equal(solved.label, 'Solved in 3');
  assert.equal(solved.marks.length, 3);
  assert.deepEqual(solved.marks[2], Array(5).fill('correct'));

  const other = createStore(fakeBacking());
  saveDay(other, 1, lose(1), LAUNCH_DATE);
  const missed = homeStatus(other, LAUNCH_DATE);
  assert.equal(missed.state, 'lost');
  assert.equal(missed.label, `Missed: the word was ${answer.toUpperCase()}`);
});

test('the registry lists the games in order', () => {
  assert.deepEqual(
    GAMES.map(g => ({ id: g.id, name: g.name, path: g.path })),
    [
      { id: 'five-letters', name: 'Five Letters', path: '/five-letters/' },
      { id: 'sorted', name: 'Sorted', path: '/sorted/' },
      { id: 'one-line', name: 'One Line', path: '/one-line/' },
      { id: 'mini-crossword', name: 'Mini Crossword', path: '/mini-crossword/' },
      { id: 'squiggle', name: 'Squiggle', path: '/squiggle/' },
      { id: 'ten-stories', name: 'Ten Stories', path: '/ten-stories/' },
    ],
  );
  assert.equal(GAMES[0].status, homeStatus);
  assert.equal(GAMES[1].status, sortedHomeStatus);
  for (const g of GAMES) assert.ok(Array.isArray(g.sample) && g.sample.length > 0, g.id);
});

// ---- review fixes ----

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
