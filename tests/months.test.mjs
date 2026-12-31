// Puzzles kept in a file for each month: loading them, and what the calendar,
// stats and homepage make of the months that aren't loaded.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { addDays } from '../site/shared/day.js';
import { createSchedule } from '../site/shared/schedule.js';
import { createStore } from '../site/shared/storage.js';
import { schedule as sorted } from '../site/sorted/schedule.js';
import { newGame, startOrder } from '../site/sorted/logic.js';
import * as sortedState from '../site/sorted/state.js';
import { schedule as crossword } from '../site/mini-crossword/schedule.js';
import * as crosswordState from '../site/mini-crossword/state.js';
import { crosswords, readPuzzles, sortedPuzzles } from '../tools/puzzles/lists.mjs';

const read = p => readFileSync(new URL(`../site/${p}`, import.meta.url), 'utf8');
const store = () => createStore({ data: new Map(), getItem(k) { return this.data.get(k) ?? null; }, setItem(k, v) { this.data.set(k, v); } });

// ---- the schedule ----

const days = (first, count) => Array.from({ length: count }, (_, i) => addDays(first, i));

test('a schedule finds each puzzle in its month, and only once that is loaded', async () => {
  const asked = [];
  const s = createSchedule({
    launch: '2026-12-14', last: '2027-02-03',
    load: async month => {
      asked.push(month);
      return { PUZZLES: { '2026-12': days('2026-12-14', 18), '2027-01': days('2027-01-01', 31), '2027-02': days('2027-02-01', 3) }[month] };
    },
  });
  assert.equal(s.count, 52);
  assert.equal(s.get(1), null);
  assert.ok(s.has(1) && s.has(52) && !s.has(0) && !s.has(53) && !s.has(1.5));
  await Promise.all([s.load('2026-12'), s.load('2026-12')]);
  assert.equal(s.get(1), '2026-12-14');
  assert.equal(s.get(18), '2026-12-31');
  assert.equal(s.get(19), null);
  await s.load('2027-01');
  await s.load('2027-02');
  for (let n = 1; n <= 52; n++) assert.equal(s.get(n), addDays('2026-12-14', n - 1));
  assert.equal(s.get(53), null);
  await s.load('2026-11');
  await s.load('2027-03');
  assert.deepEqual(asked, ['2026-12', '2027-01', '2027-02']);
});

test('a month that fails to load can be tried again', async () => {
  let online = false;
  const s = createSchedule({
    launch: '2027-01-01', last: '2027-01-31',
    load: async () => { if (!online) throw new Error('offline'); return { PUZZLES: ['a'] }; },
  });
  await assert.rejects(s.load('2027-01'), /offline/);
  online = true;
  await s.load('2027-01');
  assert.equal(s.get(1), 'a');
});

// ---- the files ----

test('a missing, spare or short month is an error', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'months-'));
  try {
    const copy = name => {
      cpSync(fileURLToPath(new URL('../site', import.meta.url)), join(dir, name), { recursive: true });
      return join(dir, name, 'sorted');
    };
    const missing = copy('missing');
    rmSync(join(missing, 'puzzles/2027-01.js'));
    await assert.rejects(readPuzzles(missing, 'SORTED_LAUNCH'), /2027-01\.js is missing/);
    const spare = copy('spare');
    writeFileSync(join(spare, 'puzzles/2027-04.js'), 'export const PUZZLES = [];');
    await assert.rejects(readPuzzles(spare, 'SORTED_LAUNCH'), /2027-04\.js is not a month/);
    const short = copy('short');
    writeFileSync(join(short, 'puzzles/2027-02.js'), 'export const PUZZLES = [];');
    await assert.rejects(readPuzzles(short, 'SORTED_LAUNCH'), /has 0 puzzles, not 28/);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

// ---- months that aren't loaded ----
// The tests from here on load January only when they say so.

const SORTED = await sortedPuzzles();
const JAN = 25; // 2027-01-07
const JAN_DAY = '2027-01-07';
const groups = SORTED[JAN - 1].groups.map(g => g.tiles);
const wrong = [[0, 1], [0, 2], [1, 2], [2, 3]].map(([a, b]) => [...groups[a].slice(0, 2), ...groups[b].slice(0, 2)]);
const record = (guesses, more) => ({ guesses, order: startOrder(SORTED[JAN - 1], JAN), ...more });

test('Sorted goes by the record when the month is not loaded', () => {
  const s = store();
  assert.equal(sorted.get(JAN), null);
  assert.equal(sortedState.dayState(s, JAN), 'unplayed');
  assert.equal(sortedState.homeStatus(s, JAN_DAY).label, 'Play today →');
  s.set(sortedState.dayKey(JAN), record([groups[0]], { status: 'playing', mistakes: 0 }));
  assert.equal(sortedState.dayState(s, JAN), 'playing');
  assert.equal(sortedState.homeStatus(s, JAN_DAY).label, 'In progress');
  s.set(sortedState.dayKey(JAN), record([wrong[0], ...groups], { status: 'won', mistakes: 1, finished: JAN_DAY }));
  assert.equal(sortedState.dayState(s, JAN), 'won');
  assert.deepEqual(sortedState.homeStatus(s, JAN_DAY), { state: 'won', label: 'Sorted', marks: [] });
  assert.deepEqual(sortedState.loadStats(s, JAN_DAY), { played: 1, wins: 1, dist: [0, 1, 0, 0, 0], current: 1, best: 1 });
  s.set(sortedState.dayKey(JAN), record(wrong, { status: 'lost', mistakes: 99 }));
  assert.equal(sortedState.dayState(s, JAN), 'playing', 'a bad record is no result');
});

test('the crossword goes by the finish date when the month is not loaded', async () => {
  const s = store();
  const n = crosswordState.crosswordNumber(JAN_DAY);
  const letters = [...(await crosswords())[n - 1].grid.join('')].map(ch => (ch === '#' ? '' : ch));
  const saved = { letters, revealed: [], checks: 0, ms: 60000 };
  assert.equal(crossword.get(n), null);
  assert.equal(crosswordState.dayState(s, n), 'unplayed');
  s.set(crosswordState.dayKey(n), { letters: 5, revealed: 'x', checks: -1, ms: 'y' });
  assert.equal(crosswordState.dayState(s, n), 'unplayed');
  s.set(crosswordState.dayKey(n), saved);
  assert.equal(crosswordState.dayState(s, n), 'playing');
  s.set(crosswordState.dayKey(n), { ...saved, finished: JAN_DAY });
  assert.equal(crosswordState.homeStatus(s, JAN_DAY).label, 'Solved');
  const stats = crosswordState.loadStats(s, JAN_DAY);
  assert.deepEqual(stats, { played: 1, current: 1, best: 1, quickest: 60000, average: 60000 });
  await crossword.load('2027-01');
  assert.deepEqual(crosswordState.loadStats(s, JAN_DAY), stats, 'the same once loaded');
});

test('Sorted records from before they held a result are filled in once', async () => {
  const s = store();
  s.set(sortedState.dayKey(JAN), record([wrong[0], ...groups], { finished: JAN_DAY }));
  s.set(sortedState.dayKey(JAN + 1), { guesses: 'junk' });
  assert.equal(sortedState.loadStats(s, JAN_DAY).played, 0);
  await sortedState.fillInOutcomes(s, addDays(JAN_DAY, 1));
  assert.deepEqual(s.get(sortedState.dayKey(JAN)), record([wrong[0], ...groups], { finished: JAN_DAY, status: 'won', mistakes: 1 }));
  assert.equal(sortedState.loadStats(s, JAN_DAY).played, 1);
  await sortedState.fillInOutcomes({ get: s.get, set: () => assert.fail('nothing is left to fill in') }, JAN_DAY);
});

test('Sorted saves how each game stands', () => {
  const s = store();
  sortedState.saveDay(s, JAN, newGame(SORTED[JAN - 1], wrong), startOrder(SORTED[JAN - 1], JAN), JAN_DAY);
  const { status, mistakes, finished } = s.get(sortedState.dayKey(JAN));
  assert.deepEqual([status, mistakes, finished], ['lost', 4, JAN_DAY]);
});

// ---- the head start ----

function preloads(games, search, now) {
  const links = [];
  class FakeDate extends Date { constructor() { super(now); } }
  vm.runInNewContext(read('shared/preload-month.js'), {
    Date: FakeDate, Intl, URLSearchParams, location: { search },
    document: { currentScript: { dataset: { games } }, createElement: () => ({}), head: { append: l => links.push(`${l.rel} ${l.href}`) } },
  });
  return links;
}

test("the head start is on the puzzle's month, by the UK date", () => {
  assert.deepEqual(preloads('sorted mini-crossword', '', '2027-01-07T12:00:00Z'),
    ['modulepreload /sorted/puzzles/2027-01.js', 'modulepreload /mini-crossword/puzzles/2027-01.js']);
  const one = (...args) => preloads('sorted', ...args)[0].slice(-10, -3);
  assert.equal(one('?day=2026-12-20', '2027-01-07T12:00:00Z'), '2026-12');
  assert.equal(one('?day=2027-03-01', '2027-01-07T12:00:00Z'), '2027-01', 'not a day to come');
  assert.equal(one('?day=../x', '2027-01-07T12:00:00Z'), '2027-01');
  assert.equal(one('', '2027-06-30T23:30:00Z'), '2027-07', 'already July in the UK');
});

test('each page that needs a month has the head start, and the cache rule covers it', () => {
  const headers = read('_headers');
  for (const game of ['sorted', 'mini-crossword', 'squiggle']) {
    assert.match(read(`${game}/index.html`), new RegExp(`<script async src="/shared/preload-month.js" data-games="${game}"></script>`));
    assert.match(headers, new RegExp(`^/${game}/puzzles/\\*\\n  Cache-Control: public, max-age=3600$`, 'm'));
  }
  assert.match(read('index.html'), /data-games="sorted mini-crossword squiggle"/);
});

test("the homepage doesn't load Five Letters' list of guesses", () => {
  const seen = new Set();
  const visit = path => {
    if (seen.has(path)) return;
    seen.add(path);
    for (const [, to] of read(path).matchAll(/^(?:import|\}) .*from '(.+)';$/gm)) visit(new URL(to, `http://x/${path}`).pathname.slice(1));
  };
  visit('home.js');
  assert.ok(seen.has('five-letters/words/answers.js'));
  assert.ok(![...seen].some(p => /guesses|puzzles\/\d/.test(p)), [...seen].join(' '));
});
