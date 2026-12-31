import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/index.js';
import { add, axisTop, everyDay, topCountries } from '../site/stats/logic.js';
import { addDays, ukDate } from '../site/shared/day.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const TODAY = ukDate(new Date());

/** Stands in for Cloudflare's cache, which this empties. */
function emptyCache() {
  const kept = new Map();
  globalThis.caches = { default: { match: async key => kept.get(key)?.clone(), put: async (key, response) => void kept.set(key, response) } };
  return kept;
}

/** The Worker with a SQLite table of `rows`, [day, game, event, device, country, total], in place of D1. */
function setUp(rows = [], { allowed = true } = {}) {
  const kept = emptyCache();
  const db = new DatabaseSync(':memory:');
  db.exec(read('worker/schema.sql'));
  for (const r of rows) db.prepare('INSERT INTO tally VALUES (?, ?, ?, ?, ?, ?)').run(...r);
  const reads = { count: 0 };
  const env = {
    LIMIT: { limit: async () => ({ success: allowed }) },
    DB: { prepare: sql => ({ bind: (...values) => ({ all: async () => { reads.count++; return { results: db.prepare(sql).all(...values) }; } }) }) },
  };
  const get = async (path = '/stats/data', method = 'GET') => {
    const waiting = [];
    const response = await worker.fetch(new Request(`https://games.govier.uk${path}`, { method }), env, { waitUntil: p => waiting.push(p) });
    await Promise.all(waiting);
    return { status: response.status, headers: response.headers, body: await response.text() };
  };
  return { get, reads, kept };
}
const ask = (rows, { path, method, allowed } = {}) => setUp(rows, { allowed }).get(path, method);
const row = (name, started, completed = 0) => ({ name, started, completed });

test('it answers only at /stats/data, and only to reasonable requests', async () => {
  const { status, headers } = await ask();
  assert.equal(status, 200);
  assert.equal(headers.get('Content-Type'), 'application/json');
  assert.equal(headers.get('Cache-Control'), 'no-store');
  assert.equal((await ask([], { path: '/stats/data/more' })).status, 404);
  assert.equal((await ask([], { method: 'POST' })).status, 405);
  assert.equal((await ask([], { allowed: false })).status, 429);
});

test('nothing on the site gives the page away, and search engines leave it out', () => {
  assert.match(read('site/stats/index.html'), /<meta name="robots" content="noindex">/);
  for (const p of ['site/index.html', 'site/home.js', 'site/games.js', 'site/robots.txt']) assert.doesNotMatch(read(p), /\/stats\b/, p);
});

test('the totals are added up by day, game, device and country', async () => {
  const yesterday = addDays(TODAY, -1);
  const rows = [
    [TODAY, 'sorted', 'started', 'mobile', 'GB', 1200],
    [TODAY, 'sorted', 'completed', 'mobile', 'GB', 800],
    [TODAY, 'one-line', 'started', 'desktop', 'FR', 34],
    [yesterday, 'sorted', 'started', 'desktop', 'XX', 6],
    [addDays(TODAY, -60), 'sorted', 'started', 'mobile', 'GB', 9000], // out of range
  ];
  assert.deepEqual(JSON.parse((await ask(rows)).body), {
    range: 30,
    today: TODAY,
    days: [row(TODAY, 1234, 800), row(yesterday, 6)],
    games: [row('Sorted', 1206, 800), row('One Line', 34), row('Five Letters', 0), row('Mini Crossword', 0), row('Squiggle', 0), row('Ten Stories', 0)],
    devices: [row('mobile', 1200, 800), row('desktop', 40)],
    countries: [row('GB', 1200, 800), row('FR', 34), row('XX', 6)],
  });
  const longer = JSON.parse((await ask(rows, { path: '/stats/data?days=90' })).body);
  assert.equal(longer.range, 90);
  assert.equal(add(longer.days).started, 10240);
});

test('the totals are read once for each range, whatever else is in the address', async () => {
  const { get, reads, kept } = setUp([[TODAY, 'sorted', 'started', 'mobile', 'GB', 7]]);
  const fresh = await get();
  for (const query of ['', '?days=30', '?days=31', '?x=1', '?days=30&x=2']) {
    const again = await get(`/stats/data${query}`);
    assert.equal(again.body, fresh.body, query);
    assert.deepEqual([...again.headers], [...fresh.headers], query);
  }
  assert.equal(reads.count, 1);
  assert.notEqual((await get('/stats/data?days=7')).body, fresh.body);
  await get('/stats/data?days=90');
  assert.equal(reads.count, 3);
  for (const response of kept.values()) assert.equal(response.headers.get('Cache-Control'), 'max-age=600');
});

// ---------- the page ----------

test('the chart runs from the first day with a count to today, with the gaps filled', () => {
  assert.deepEqual(everyDay([row('2026-12-31', 5, 2), row('2026-12-29', 3)], '2027-01-01'),
    [row('2026-12-29', 3), row('2026-12-30', 0), row('2026-12-31', 5, 2), row('2027-01-01', 0)]);
  assert.deepEqual(everyDay([], '2027-01-01'), []);
});

test('countries have names, and the smaller ones are put together', () => {
  assert.deepEqual(topCountries([row('GB', 3, 1), row('XX', 1)]), [row('United Kingdom', 3, 1), row('Not known', 1)]);
  const codes = ['GB', 'FR', 'DE', 'ES', 'IT', 'IE', 'US', 'CA', 'AU', 'NZ', 'JP', 'IN'];
  const shown = topCountries(codes.map((c, i) => row(c, 20 - i, 1)));
  assert.equal(shown.length, 11);
  assert.deepEqual(shown.slice(-2), [row('New Zealand', 11, 1), row('2 more', 19, 2)]);
});

test('the scale stops at a round number with a whole half', () => {
  assert.deepEqual([0, 1, 3, 5, 9, 11, 41, 999].map(axisTop), [2, 2, 4, 6, 10, 20, 60, 1000]);
});
