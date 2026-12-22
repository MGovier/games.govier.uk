import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/index.js';
import { GAMES, deviceOf } from '../worker/count.js';
import { GAMES as SITE_GAMES } from '../site/games.js';
import { createStore } from '../site/shared/storage.js';
import { saveGame } from '../site/shared/game-stats.js';
import { ukDate } from '../site/shared/day.js';
import * as crossword from '../site/mini-crossword/state.js';
import { puzzleFor } from '../site/mini-crossword/logic.js';
import { schedule } from '../site/mini-crossword/schedule.js';
import { loadAll } from '../tools/puzzles/lists.mjs';
import * as fiveLetters from '../site/five-letters/state.js';
import { answerFor } from '../site/five-letters/logic.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1';
const COMPUTER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36';

/** The Worker with a real SQLite table standing in for D1. */
function setUp({ allowed = true } = {}) {
  const db = new DatabaseSync(':memory:');
  db.exec(read('worker/schema.sql'));
  const env = {
    DB: { prepare: sql => ({ bind: (...values) => ({ run: async () => db.prepare(sql).run(...values) }) }) },
    LIMIT: { limit: async () => ({ success: allowed }) },
  };
  const send = async (path, { method = 'POST', origin = 'https://games.govier.uk', userAgent = PHONE, country = 'GB' } = {}) => {
    const headers = { 'User-Agent': userAgent, 'CF-Connecting-IP': '192.0.2.1' };
    if (origin) headers.Origin = origin;
    const request = new Request(`https://games.govier.uk${path}`, { method, headers });
    Object.defineProperty(request, 'cf', { value: { country } });
    return (await worker.fetch(request, env)).status;
  };
  const rows = () => db.prepare('SELECT * FROM tally ORDER BY game, event, device, country').all().map(r => ({ ...r }));
  return { send, rows };
}

test('the Worker counts every game on the site', () => {
  assert.deepEqual(GAMES, Object.fromEntries(SITE_GAMES.map(g => [g.path.replaceAll('/', ''), g.name])));
});

test('counts add up by day, game, event, device and country, and nothing else is kept', async () => {
  const { send, rows } = setUp();
  assert.equal(await send('/count/sorted/started'), 204);
  await send('/count/sorted/started');
  await send('/count/sorted/started', { userAgent: COMPUTER, country: 'FR' });
  await send('/count/sorted/completed', { country: undefined });
  await send('/count/sorted/completed', { country: 'T1' }); // Tor
  const day = ukDate(new Date());
  assert.deepEqual(rows(), [
    { day, game: 'sorted', event: 'completed', device: 'mobile', country: 'GB', total: 1 },
    { day, game: 'sorted', event: 'completed', device: 'mobile', country: 'XX', total: 1 },
    { day, game: 'sorted', event: 'started', device: 'desktop', country: 'FR', total: 1 },
    { day, game: 'sorted', event: 'started', device: 'mobile', country: 'GB', total: 2 },
  ]);
});

test('anything else is turned away', async () => {
  const { send, rows } = setUp();
  for (const path of ['/count/', '/count/chess/started', '/count/sorted/won', '/count/sorted/started/1', '/other/sorted/started']) {
    assert.equal(await send(path), 404, path);
  }
  assert.equal(await send('/count/sorted/started', { method: 'GET' }), 405);
  assert.equal(await send('/count/sorted/started', { origin: 'https://example.com' }), 403);
  assert.equal(await send('/count/sorted/started', { origin: null }), 403);
  await send('/count/sorted/started', { userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1)' });
  await send('/count/sorted/started', { userAgent: '' });
  assert.deepEqual(rows(), []);
  const limited = setUp({ allowed: false });
  assert.equal(await limited.send('/count/sorted/started'), 429);
  assert.deepEqual(limited.rows(), []);
});

test('phones and tablets are mobile, computers are desktop', () => {
  assert.equal(deviceOf(PHONE), 'mobile');
  assert.equal(deviceOf('Mozilla/5.0 (Linux; Android 16; SM-X710) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36'), 'mobile');
  assert.equal(deviceOf(COMPUTER), 'desktop');
});

test('wrangler.jsonc names the real database', () => {
  // Without it every deployment fails, the nightly quiz included.
  assert.match(read('wrangler.jsonc'), /"database_id": "[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}"/,
    'Create the database and put its ID in wrangler.jsonc: see "Daily totals" in docs/setup.md');
});

// ---------- what the games send ----------

/** What `play(store)` sends. */
function sent(play) {
  const urls = [];
  navigator.sendBeacon = url => urls.push(url);
  const data = new Map();
  try {
    play(createStore({ getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }));
  } finally {
    delete navigator.sendBeacon;
  }
  return urls;
}

test('a game is counted once when started and once when finished', () => {
  const save = (s, guesses) => fiveLetters.saveDay(s, 1, { ...fiveLetters.loadDay(s, 1), guesses, status: guesses.at(-1) === answerFor(1) ? 'won' : 'playing' }, '2026-12-22');
  const other = answerFor(2);
  assert.deepEqual(sent(s => {
    save(s, [other]);
    save(s, [other, other]);
    save(s, [other, other, answerFor(1)]);
    save(s, [other, other, answerFor(1)]);
  }), ['/count/five-letters/started', '/count/five-letters/completed']);
  assert.deepEqual(sent(s => save(s, [answerFor(1)])), ['/count/five-letters/started', '/count/five-letters/completed']);
});

test('looking at a crossword without filling anything in is not a start', async () => {
  await loadAll(schedule);
  const save = (s, change) => crossword.saveDay(s, 1, { ...crossword.loadDay(s, 1), ...change }, '2026-12-22');
  const { solution } = puzzleFor(1);
  const first = solution.map((l, i) => (i === solution.findIndex(Boolean) ? l : ''));
  assert.deepEqual(sent(s => save(s, { ms: 5000 })), []);
  assert.deepEqual(sent(s => { save(s, { ms: 5000 }); save(s, { letters: first }); save(s, { letters: first, ms: 9000 }); }),
    ['/count/mini-crossword/started']);
});

test('a browser that refuses to send does not stop the game being saved', () => {
  navigator.sendBeacon = () => { throw new Error('blocked'); };
  try {
    const s = createStore({ getItem: () => null, setItem: () => {} });
    let calls = 0;
    saveGame(s, 'sorted:day:1', {}, { over: true, ownDay: '', today: '2026-12-22', stateNow: () => (calls++ ? 'won' : 'unplayed') });
  } finally {
    delete navigator.sendBeacon;
  }
});
